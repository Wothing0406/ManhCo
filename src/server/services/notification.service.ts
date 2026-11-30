import { prisma } from "@/server/lib/prisma";

interface SmtpRuntimeConfig {
  enabled: boolean;
  smtpHost: string;
  smtpPort: number;
  smtpUser: string;
  smtpPass: string;
  adminNotifyEmail: string;
}

async function resolveSmtpConfig(): Promise<SmtpRuntimeConfig> {
  const row = await prisma.systemSetting.findUnique({ where: { key: "gmail_notify" } }).catch(() => null);
  const cfg =
    row?.valueJson && typeof row.valueJson === "object" && !Array.isArray(row.valueJson)
      ? (row.valueJson as Record<string, unknown>)
      : {};

  const smtpUser = String(cfg.smtpUser || process.env.SMTP_USER || "").trim();
  const smtpPass = String(cfg.smtpPass || process.env.SMTP_PASS || "").trim();
  const adminNotifyEmail = String(
    cfg.adminNotifyEmail || process.env.ADMIN_NOTIFY_EMAIL || process.env.ADMIN_EMAIL || smtpUser || ""
  ).trim();
  const enabled =
    cfg.enabled !== undefined
      ? Boolean(cfg.enabled)
      : process.env.EMAIL_DRIVER === "smtp" && Boolean(smtpUser && smtpPass);

  return {
    enabled,
    smtpHost: String(cfg.smtpHost || process.env.SMTP_HOST || "smtp.gmail.com").trim(),
    smtpPort: Number(cfg.smtpPort || process.env.SMTP_PORT || 587),
    smtpUser,
    smtpPass,
    adminNotifyEmail,
  };
}

async function dispatchViaPythonSmtp(params: {
  to: string;
  subject: string;
  textBody: string;
  cfg: SmtpRuntimeConfig;
}): Promise<{ ok: boolean; error?: string }> {
  if (!params.cfg.enabled || !params.cfg.smtpUser || !params.cfg.smtpPass) {
    return { ok: false, error: "OUTBOX_ONLY" };
  }
  const pyUrl = (process.env.PYTHON_BACKEND_URL || "http://127.0.0.1:8010").replace(/\/$/, "");
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    const res = await fetch(`${pyUrl}/api/notifications/send-email`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Internal-Key": process.env.INTERNAL_API_KEY || "",
      },
      signal: controller.signal,
      body: JSON.stringify({
        to: params.to,
        subject: params.subject,
        textBody: params.textBody,
        smtpHost: params.cfg.smtpHost,
        smtpPort: params.cfg.smtpPort,
        smtpUser: params.cfg.smtpUser,
        smtpPass: params.cfg.smtpPass,
      }),
    });
    clearTimeout(timer);
    const json = (await res.json()) as { success?: boolean; error?: { message?: string } };
    if (res.ok && json.success) return { ok: true };
    return { ok: false, error: json.error?.message || `HTTP_${res.status}` };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "PYTHON_SMTP_UNREACHABLE",
    };
  }
}

export class NotificationService {
  static buildAdminOrderSummaryText(params: {
    orderCode: string;
    customerName: string;
    customerPhone: string;
    fulfillmentType: string;
    itemsCount: number;
    estimatedCraftPrice: number;
    addressSummary?: string;
    workshopName?: string | null;
    appUrl: string;
  }) {
    return [
      `[MÀNH CỌ ĐỒNG THỊNH] ĐƠN MỚI #${params.orderCode}`,
      `Khách: ${params.customerName} | SĐT/Zalo: ${params.customerPhone}`,
      `Số mẫu: ${params.itemsCount} | Hình thức: ${params.fulfillmentType}`,
      params.workshopName ? `Xưởng khách chọn: ${params.workshopName}` : null,
      params.addressSummary ? `Địa điểm: ${params.addressSummary}` : null,
      `Giá mẫu tham khảo: ${new Intl.NumberFormat("vi-VN").format(params.estimatedCraftPrice)}đ (chờ xưởng xác nhận)`,
      `Xử lý ngay: ${params.appUrl}${process.env.ADMIN_PORTAL_PATH || "/quan-ly-noi-bo"}/don-hang`,
    ]
      .filter(Boolean)
      .join("\n");
  }

  static async sendAndLogEmail(params: {
    orderId: string;
    channel: "EMAIL_ADMIN" | "EMAIL_WORKSHOP" | "EMAIL_CUSTOMER";
    recipient: string;
    subject: string;
    textBody: string;
    extraPayload?: Record<string, unknown>;
  }) {
    const cfg = await resolveSmtpConfig();
    const sent = await dispatchViaPythonSmtp({
      to: params.recipient,
      subject: params.subject,
      textBody: params.textBody,
      cfg,
    });

    const isOutboxOnly = sent.error === "OUTBOX_ONLY";
    const status = sent.ok ? "SENT" : isOutboxOnly ? "PENDING" : "FAILED";
    return prisma.notificationLog.create({
      data: {
        orderId: params.orderId,
        channel: params.channel,
        recipient: params.recipient,
        payloadJson: {
          subject: params.subject,
          textSummary: params.textBody,
          driver: isOutboxOnly ? "outbox_only" : "gmail_smtp",
          ...(params.extraPayload || {}),
        },
        status,
        attempts: 1,
        lastError: isOutboxOnly ? null : sent.error || null,
        sentAt: status === "SENT" ? new Date() : null,
      },
    });
  }

  static async logOrderNotification(params: {
    orderId: string;
    orderCode: string;
    customerName: string;
    customerPhone: string;
    customerEmail?: string | null;
    fulfillmentType: string;
    itemsCount: number;
    estimatedCraftPrice: number;
    addressSummary?: string;
    preferredWorkshopName?: string | null;
    preferredWorkshopEmail?: string | null;
  }) {
    const cfg = await resolveSmtpConfig();
    const recipient = cfg.adminNotifyEmail || "internal-admin-outbox";
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

    const adminText = this.buildAdminOrderSummaryText({
      ...params,
      workshopName: params.preferredWorkshopName,
      appUrl,
    });

    const adminLog = await this.sendAndLogEmail({
      orderId: params.orderId,
      channel: "EMAIL_ADMIN",
      recipient,
      subject: `[Đơn Mới #${params.orderCode}] Mành Cọ Đồng Thịnh — ${params.customerName}`,
      textBody: adminText,
      extraPayload: { orderCode: params.orderCode },
    });

    // Optional alert to chosen workshop if workshop Gmail is set
    if (params.preferredWorkshopEmail) {
      const wsText = [
        `Kính gửi ${params.preferredWorkshopName || "Xưởng Nghệ Nhân"},`,
        `Khách hàng ${params.customerName} (${params.customerPhone}) vừa gửi yêu cầu báo giá chọn xưởng của cô chú cho đơn #${params.orderCode}.`,
        `Giá tham khảo theo bảng giá xưởng: ${new Intl.NumberFormat("vi-VN").format(params.estimatedCraftPrice)}đ.`,
        `Ban quản lý Đồng Thịnh sẽ điều phối Phiếu Lệnh & Magic Link xác nhận trong ít phút.`,
      ].join("\n");
      await this.sendAndLogEmail({
        orderId: params.orderId,
        channel: "EMAIL_WORKSHOP",
        recipient: params.preferredWorkshopEmail,
        subject: `[Khách chọn xưởng] Đơn #${params.orderCode} — ${params.customerName}`,
        textBody: wsText,
        extraPayload: { orderCode: params.orderCode },
      });
    }

    // Confirmation email to customer if provided
    if (params.customerEmail && params.customerEmail.includes("@")) {
      const custText = [
        `Chào ${params.customerName},`,
        `Hợp tác xã Mành Cọ Đồng Thịnh đã nhận yêu cầu thiết kế #${params.orderCode} (${params.itemsCount} mẫu).`,
        `Giá mẫu tham khảo: ${new Intl.NumberFormat("vi-VN").format(params.estimatedCraftPrice)}đ (chờ nghệ nhân kiểm tra bản rập và báo giá chốt).`,
        `Theo dõi tiến độ đơn hàng bất kỳ lúc nào tại: ${appUrl}/track`,
      ].join("\n");
      await this.sendAndLogEmail({
        orderId: params.orderId,
        channel: "EMAIL_CUSTOMER",
        recipient: params.customerEmail,
        subject: `Xác nhận yêu cầu báo giá #${params.orderCode} — Mành Cọ Đồng Thịnh`,
        textBody: custText,
        extraPayload: { orderCode: params.orderCode },
      });
    }

    return adminLog;
  }
}

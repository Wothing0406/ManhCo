import nodemailer from "nodemailer";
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

function escapeHtml(input: string): string {
  return input
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function buildOrderInvoiceHtml(params: {
  orderCode: string;
  customerName: string;
  customerPhone: string;
  itemsCount: number;
  fulfillmentLabel: string;
  addressSummary?: string;
  workshopName?: string | null;
  estimatedCraftPrice: number;
  priceNote?: string;
  trackUrl: string;
  createdAtText?: string;
}): string {
  const formattedPrice = new Intl.NumberFormat("vi-VN").format(params.estimatedCraftPrice) + " đ";
  const dateText =
    params.createdAtText ||
    new Intl.DateTimeFormat("vi-VN", { dateStyle: "medium", timeStyle: "short" }).format(new Date());

  return `<!DOCTYPE html>
<html lang="vi">
<head><meta charset="utf-8" /></head>
<body style="margin:0;padding:24px 12px;background:#F5F1E8;font-family:'Segoe UI',Arial,sans-serif;color:#2E241C;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;margin:0 auto;background:#FFFFFF;border:1px solid #E2D9C8;border-radius:12px;overflow:hidden;">
    <tr>
      <td style="padding:20px 24px;background:#241A13;color:#FBF9F5;">
        <div style="font-size:11px;letter-spacing:1.2px;text-transform:uppercase;color:#D6C38B;">Hợp tác xã Làng Nghề</div>
        <div style="margin-top:4px;font-size:18px;font-weight:700;">Mành Cọ Phygital Đồng Thịnh</div>
        <div style="margin-top:2px;font-size:12px;color:#E7DFD1;">Làng Bầng, Định Hóa, Thái Nguyên</div>
      </td>
    </tr>
    <tr>
      <td style="padding:22px 24px;">
        <div style="display:flex;justify-content:space-between;align-items:baseline;border-bottom:1px solid #EFE8DA;padding-bottom:12px;">
          <div>
            <div style="font-size:12px;color:#6E5F52;">PHIẾU XÁC NHẬN ĐƠN HÀNG</div>
            <div style="font-size:20px;font-weight:700;color:#9B3528;margin-top:2px;">#${escapeHtml(params.orderCode)}</div>
          </div>
          <div style="font-size:12px;color:#6E5F52;text-align:right;">${escapeHtml(dateText)}</div>
        </div>

        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top:16px;font-size:13px;line-height:1.6;">
          <tr>
            <td style="padding:4px 0;color:#6E5F52;width:130px;">Khách hàng</td>
            <td style="padding:4px 0;font-weight:600;">${escapeHtml(params.customerName)}</td>
          </tr>
          <tr>
            <td style="padding:4px 0;color:#6E5F52;">SĐT / Zalo</td>
            <td style="padding:4px 0;">${escapeHtml(params.customerPhone)}</td>
          </tr>
          <tr>
            <td style="padding:4px 0;color:#6E5F52;">Hình thức nhận</td>
            <td style="padding:4px 0;">${escapeHtml(params.fulfillmentLabel)}</td>
          </tr>
          ${
            params.addressSummary
              ? `<tr><td style="padding:4px 0;color:#6E5F52;">Địa điểm</td><td style="padding:4px 0;">${escapeHtml(params.addressSummary)}</td></tr>`
              : ""
          }
          ${
            params.workshopName
              ? `<tr><td style="padding:4px 0;color:#6E5F52;">Xưởng phụ trách</td><td style="padding:4px 0;font-weight:600;">${escapeHtml(params.workshopName)}</td></tr>`
              : ""
          }
        </table>

        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top:18px;border:1px solid #EFE8DA;border-radius:8px;border-collapse:separate;overflow:hidden;font-size:13px;">
          <tr style="background:#FBF9F5;">
            <th align="left" style="padding:10px 12px;border-bottom:1px solid #EFE8DA;color:#6E5F52;font-weight:600;">Hạng mục</th>
            <th align="center" style="padding:10px 12px;border-bottom:1px solid #EFE8DA;color:#6E5F52;font-weight:600;">Số lượng</th>
            <th align="right" style="padding:10px 12px;border-bottom:1px solid #EFE8DA;color:#6E5F52;font-weight:600;">Tạm tính</th>
          </tr>
          <tr>
            <td style="padding:12px;">Mành cọ thủ công thiết kế theo yêu cầu</td>
            <td align="center" style="padding:12px;">${params.itemsCount} mẫu</td>
            <td align="right" style="padding:12px;font-weight:700;color:#9B3528;">${formattedPrice}</td>
          </tr>
        </table>

        <div style="margin-top:14px;padding:10px 12px;background:#FBF9F5;border-left:3px solid #9B3528;font-size:12px;line-height:1.5;color:#5C5046;">
          ${escapeHtml(
            params.priceNote ||
              "Giá mẫu tham khảo. Cô chú nghệ nhân sẽ kiểm tra bản rập kích thước thực tế và báo giá công chốt đơn qua Zalo/Email."
          )}
        </div>

        <div style="margin-top:20px;text-align:center;">
          <a href="${escapeHtml(params.trackUrl)}" style="display:inline-block;padding:11px 24px;background:#9B3528;color:#FFFFFF;text-decoration:none;border-radius:999px;font-size:13px;font-weight:700;">
            Theo dõi tiến độ đơn hàng
          </a>
        </div>
      </td>
    </tr>
    <tr>
      <td style="padding:14px 24px;background:#FBF9F5;border-top:1px solid #EFE8DA;font-size:11px;color:#7A6C5F;text-align:center;">
        Cảm ơn bạn đã đồng hành cùng nghề mành cọ truyền thống Đồng Thịnh, Thái Nguyên.
      </td>
    </tr>
  </table>
</body>
</html>`;
}

async function dispatchViaSmtp(params: {
  to: string;
  subject: string;
  textBody: string;
  htmlBody?: string;
  cfg: SmtpRuntimeConfig;
  forceEnable?: boolean;
}): Promise<{ ok: boolean; error?: string }> {
  if ((!params.forceEnable && !params.cfg.enabled) || !params.cfg.smtpUser || !params.cfg.smtpPass) {
    return { ok: false, error: "OUTBOX_ONLY" };
  }
  try {
    const transporter = nodemailer.createTransport({
      host: params.cfg.smtpHost || "smtp.gmail.com",
      port: params.cfg.smtpPort || 587,
      secure: params.cfg.smtpPort === 465,
      auth: {
        user: params.cfg.smtpUser,
        pass: params.cfg.smtpPass,
      },
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000,
    });

    await transporter.sendMail({
      from: `Mành Cọ Đồng Thịnh <${params.cfg.smtpUser}>`,
      to: params.to,
      subject: params.subject,
      text: params.textBody,
      ...(params.htmlBody ? { html: params.htmlBody } : {}),
    });

    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "SMTP_SEND_FAILED",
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

  static async sendTestEmail(params: {
    to: string;
    subject: string;
    textBody: string;
    htmlBody?: string;
  }): Promise<{ ok: boolean; error?: string }> {
    const cfg = await resolveSmtpConfig();
    return dispatchViaSmtp({
      to: params.to,
      subject: params.subject,
      textBody: params.textBody,
      htmlBody: params.htmlBody,
      cfg,
      forceEnable: true,
    });
  }

  static async sendAndLogEmail(params: {
    orderId: string;
    channel: "EMAIL_ADMIN" | "EMAIL_WORKSHOP" | "EMAIL_CUSTOMER";
    recipient: string;
    subject: string;
    textBody: string;
    htmlBody?: string;
    extraPayload?: Record<string, unknown>;
  }) {
    const cfg = await resolveSmtpConfig();
    const sent = await dispatchViaSmtp({
      to: params.recipient,
      subject: params.subject,
      textBody: params.textBody,
      htmlBody: params.htmlBody,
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
      const custHtml = buildOrderInvoiceHtml({
        orderCode: params.orderCode,
        customerName: params.customerName,
        customerPhone: params.customerPhone,
        itemsCount: params.itemsCount,
        fulfillmentLabel: params.fulfillmentType,
        addressSummary: params.addressSummary,
        workshopName: params.preferredWorkshopName,
        estimatedCraftPrice: params.estimatedCraftPrice,
        trackUrl: `${appUrl}/track`,
      });
      await this.sendAndLogEmail({
        orderId: params.orderId,
        channel: "EMAIL_CUSTOMER",
        recipient: params.customerEmail,
        subject: `Hoá đơn xác nhận đơn #${params.orderCode} — Mành Cọ Đồng Thịnh`,
        textBody: custText,
        htmlBody: custHtml,
        extraPayload: { orderCode: params.orderCode },
      });
    }

    return adminLog;
  }
}

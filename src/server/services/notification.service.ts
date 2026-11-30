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

function renderEmailShell(params: {
  badge: string;
  headerBg?: string;
  bodyHtml: string;
  footerText: string;
}): string {
  return `<!DOCTYPE html>
<html lang="vi">
<head><meta charset="utf-8" /></head>
<body style="margin:0;padding:24px 12px;background:#F5F1E8;font-family:'Segoe UI',Arial,sans-serif;color:#2E241C;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;margin:0 auto;background:#FFFFFF;border:1px solid #E2D9C8;border-radius:12px;overflow:hidden;">
    <tr>
      <td style="padding:18px 24px;background:${params.headerBg || "#241A13"};color:#FBF9F5;">
        <div style="font-size:11px;letter-spacing:1.1px;text-transform:uppercase;color:#D6C38B;">${escapeHtml(params.badge)}</div>
        <div style="margin-top:4px;font-size:18px;font-weight:700;">Mành Cọ Phygital Đồng Thịnh</div>
        <div style="margin-top:2px;font-size:12px;color:#E7DFD1;">Làng Bầng, Định Hóa, Thái Nguyên</div>
      </td>
    </tr>
    <tr>
      <td style="padding:22px 24px;">
        ${params.bodyHtml}
      </td>
    </tr>
    <tr>
      <td style="padding:14px 24px;background:#FBF9F5;border-top:1px solid #EFE8DA;font-size:11px;color:#7A6C5F;text-align:center;">
        ${escapeHtml(params.footerText)}
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function formatNowVi(createdAtText?: string): string {
  return (
    createdAtText ||
    new Intl.DateTimeFormat("vi-VN", { dateStyle: "medium", timeStyle: "short" }).format(new Date())
  );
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
  shippingFee?: number;
  isFinalQuote?: boolean;
  leadDays?: number;
  priceNote?: string;
  trackUrl: string;
  createdAtText?: string;
}): string {
  const craftVnd = new Intl.NumberFormat("vi-VN").format(params.estimatedCraftPrice) + " đ";
  const shipVnd =
    params.shippingFee !== undefined
      ? new Intl.NumberFormat("vi-VN").format(params.shippingFee) + " đ"
      : null;
  const totalVnd =
    new Intl.NumberFormat("vi-VN").format(params.estimatedCraftPrice + (params.shippingFee || 0)) + " đ";

  const bodyHtml = `
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-bottom:1px solid #EFE8DA;padding-bottom:12px;">
      <tr>
        <td>
          <div style="font-size:12px;color:#6E5F52;">${params.isFinalQuote ? "BÁO GIÁ CHỐT ĐƠN HÀNG" : "PHIẾU XÁC NHẬN ĐƠN HÀNG"}</div>
          <div style="font-size:20px;font-weight:700;color:#9B3528;margin-top:2px;">#${escapeHtml(params.orderCode)}</div>
        </td>
        <td align="right" style="font-size:12px;color:#6E5F52;vertical-align:top;">${escapeHtml(formatNowVi(params.createdAtText))}</td>
      </tr>
    </table>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top:14px;font-size:13px;line-height:1.6;">
      <tr><td style="padding:3px 0;color:#6E5F52;width:130px;">Khách hàng</td><td style="padding:3px 0;font-weight:600;">${escapeHtml(params.customerName)}</td></tr>
      <tr><td style="padding:3px 0;color:#6E5F52;">SĐT / Zalo</td><td style="padding:3px 0;">${escapeHtml(params.customerPhone)}</td></tr>
      <tr><td style="padding:3px 0;color:#6E5F52;">Hình thức nhận</td><td style="padding:3px 0;">${escapeHtml(params.fulfillmentLabel)}</td></tr>
      ${params.addressSummary ? `<tr><td style="padding:3px 0;color:#6E5F52;">Địa điểm</td><td style="padding:3px 0;">${escapeHtml(params.addressSummary)}</td></tr>` : ""}
      ${params.workshopName ? `<tr><td style="padding:3px 0;color:#6E5F52;">Xưởng phụ trách</td><td style="padding:3px 0;font-weight:600;">${escapeHtml(params.workshopName)}</td></tr>` : ""}
      ${params.leadDays ? `<tr><td style="padding:3px 0;color:#6E5F52;">Thời gian làm</td><td style="padding:3px 0;">Dự kiến ${params.leadDays} ngày</td></tr>` : ""}
    </table>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top:16px;border:1px solid #EFE8DA;border-radius:8px;border-collapse:separate;overflow:hidden;font-size:13px;">
      <tr style="background:#FBF9F5;">
        <th align="left" style="padding:10px 12px;border-bottom:1px solid #EFE8DA;color:#6E5F52;">Hạng mục</th>
        <th align="center" style="padding:10px 12px;border-bottom:1px solid #EFE8DA;color:#6E5F52;">SL</th>
        <th align="right" style="padding:10px 12px;border-bottom:1px solid #EFE8DA;color:#6E5F52;">Thành tiền</th>
      </tr>
      <tr>
        <td style="padding:10px 12px;">${params.isFinalQuote ? "Giá công làm mành chốt với xưởng" : "Mành cọ thủ công theo yêu cầu"}</td>
        <td align="center" style="padding:10px 12px;">${params.itemsCount} mẫu</td>
        <td align="right" style="padding:10px 12px;font-weight:700;">${craftVnd}</td>
      </tr>
      ${shipVnd ? `<tr><td style="padding:8px 12px;border-top:1px solid #EFE8DA;color:#6E5F52;" colspan="2">Phí vận chuyển</td><td align="right" style="padding:8px 12px;border-top:1px solid #EFE8DA;">${shipVnd}</td></tr>` : ""}
      <tr style="background:#FBF9F5;">
        <td style="padding:10px 12px;border-top:1px solid #EFE8DA;font-weight:700;" colspan="2">${params.isFinalQuote ? "TỔNG THANH TOÁN" : "TẠM TÍNH THAM KHẢO"}</td>
        <td align="right" style="padding:10px 12px;border-top:1px solid #EFE8DA;font-weight:700;color:#9B3528;font-size:15px;">${totalVnd}</td>
      </tr>
    </table>
    <div style="margin-top:14px;padding:10px 12px;background:#FBF9F5;border-left:3px solid #9B3528;font-size:12px;line-height:1.5;color:#5C5046;">
      ${escapeHtml(params.priceNote || (params.isFinalQuote ? "Báo giá đã được cô chú nghệ nhân xác nhận từ bản rập thực tế." : "Giá mẫu tham khảo. Cô chú nghệ nhân sẽ kiểm tra bản rập kích thước thực tế và báo giá công chốt đơn qua Zalo/Email."))}
    </div>
    <div style="margin-top:20px;text-align:center;">
      <a href="${escapeHtml(params.trackUrl)}" style="display:inline-block;padding:11px 24px;background:#9B3528;color:#FFFFFF;text-decoration:none;border-radius:999px;font-size:13px;font-weight:700;">
        Theo dõi tiến độ đơn hàng
      </a>
    </div>`;

  return renderEmailShell({
    badge: "Hợp tác xã Làng Nghề · Khách hàng",
    bodyHtml,
    footerText: "Cảm ơn bạn đã đồng hành cùng nghề mành cọ truyền thống Đồng Thịnh, Thái Nguyên.",
  });
}

export interface EmailAttachment {
  filename: string;
  content: Buffer;
  contentType?: string;
  cid?: string;
}

export function buildAdminOrderAlertHtml(params: {
  orderCode: string;
  customerName: string;
  customerPhone: string;
  itemsCount: number;
  dimensionsText?: string;
  fulfillmentLabel: string;
  addressSummary?: string;
  workshopName?: string | null;
  estimatedCraftPrice: number;
  customerNote?: string | null;
  hasPngAttachment?: boolean;
  adminUrl: string;
}): string {
  const formattedPrice = new Intl.NumberFormat("vi-VN").format(params.estimatedCraftPrice) + " đ";
  const bodyHtml = `
    <div style="padding:10px 14px;background:#FDF2F0;border:1px solid #F2C6BF;border-radius:8px;font-size:13px;font-weight:700;color:#9B3528;">
      CẦN ĐIỀU PHỐI: ĐƠN HÀNG MỚI #${escapeHtml(params.orderCode)}
    </div>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top:14px;font-size:13px;line-height:1.65;">
      <tr><td style="padding:4px 0;color:#6E5F52;width:135px;">Khách hàng</td><td style="padding:4px 0;font-weight:700;">${escapeHtml(params.customerName)}</td></tr>
      <tr><td style="padding:4px 0;color:#6E5F52;">SĐT / Zalo khách</td><td style="padding:4px 0;"><a href="tel:${escapeHtml(params.customerPhone)}" style="color:#9B3528;font-weight:700;text-decoration:none;">${escapeHtml(params.customerPhone)}</a></td></tr>
      ${params.dimensionsText ? `<tr><td style="padding:4px 0;color:#6E5F52;">Kích thước</td><td style="padding:4px 0;font-weight:600;">${escapeHtml(params.dimensionsText)} (${params.itemsCount} mẫu)</td></tr>` : `<tr><td style="padding:4px 0;color:#6E5F52;">Số lượng mẫu</td><td style="padding:4px 0;">${params.itemsCount} mẫu</td></tr>`}
      <tr><td style="padding:4px 0;color:#6E5F52;">Hình thức nhận</td><td style="padding:4px 0;">${escapeHtml(params.fulfillmentLabel)}</td></tr>
      ${params.addressSummary ? `<tr><td style="padding:4px 0;color:#6E5F52;">Địa điểm giao</td><td style="padding:4px 0;">${escapeHtml(params.addressSummary)}</td></tr>` : ""}
      <tr><td style="padding:4px 0;color:#6E5F52;">Xưởng khách chọn</td><td style="padding:4px 0;font-weight:600;">${escapeHtml(params.workshopName || "Chưa chọn (Admin điều phối)")}</td></tr>
      <tr><td style="padding:4px 0;color:#6E5F52;">Giá mẫu tham khảo</td><td style="padding:4px 0;font-weight:700;color:#9B3528;">${formattedPrice}</td></tr>
      ${params.customerNote ? `<tr><td style="padding:4px 0;color:#6E5F52;">Ghi chú khách</td><td style="padding:4px 0;">${escapeHtml(params.customerNote)}</td></tr>` : ""}
    </table>
    ${
      params.hasPngAttachment
        ? `<div style="margin-top:14px;padding:10px 12px;background:#FBF9F5;border:1px solid #E2D9C8;border-radius:8px;font-size:12px;color:#4B3E33;">
             <strong>File ảnh Phiếu Lệnh PNG đã đính kèm trong email này</strong> — Admin có thể tải về gửi Zalo ngay cho cô chú nghệ nhân.
             <div style="margin-top:10px;text-align:center;">
               <img src="cid:order_sheet_png" alt="Phiếu lệnh PNG #${escapeHtml(params.orderCode)}" style="max-width:100%;max-height:360px;border-radius:8px;border:1px solid #E2D9C8;" />
             </div>
           </div>`
        : ""
    }
    <div style="margin-top:20px;text-align:center;">
      <a href="${escapeHtml(params.adminUrl)}" style="display:inline-block;padding:12px 24px;background:#241A13;color:#FBF9F5;text-decoration:none;border-radius:999px;font-size:13px;font-weight:700;">
        Mở Cổng Điều Phối & Giao Xưởng
      </a>
    </div>`;

  return renderEmailShell({
    badge: "Cổng Điều Phối Nội Bộ (Admin)",
    headerBg: "#1F1711",
    bodyHtml,
    footerText: "Thư thông báo nội bộ tự động dành cho Quản trị viên HTX Mành Cọ Đồng Thịnh.",
  });
}

export function buildWorkshopOrderHtml(params: {
  orderCode: string;
  workshopName: string;
  artisanName?: string;
  customerName?: string;
  customerPhone?: string;
  dimensionsText?: string;
  slatCount?: number;
  techniqueText?: string;
  estimatedCraftPrice: number;
  magicUrl?: string;
  productionSheetUrl?: string;
  customerNote?: string;
  hasPngAttachment?: boolean;
  isPreAlert?: boolean;
}): string {
  const formattedPrice = new Intl.NumberFormat("vi-VN").format(params.estimatedCraftPrice) + " đ";
  const greeting = params.artisanName ? `Kính gửi ${params.artisanName} (${params.workshopName}),` : `Kính gửi ${params.workshopName},`;
  const bodyHtml = `
    <div style="font-size:17px;font-weight:700;color:#2E241C;">${escapeHtml(greeting)}</div>
    <p style="margin:8px 0 14px;font-size:15px;line-height:1.6;color:#4B3E33;">
      ${
        params.isPreAlert
          ? `Có khách vừa đặt đơn <strong>#${escapeHtml(params.orderCode)}</strong> và chọn xưởng của cô chú. Ban quản lý sẽ sớm gửi Link nhận đơn chính thức.`
          : `Ban quản lý gửi cô chú <strong>ĐƠN ĐẶT LÀM MÀNH CỌ #${escapeHtml(params.orderCode)}</strong> với thông số dễ xem dưới đây:`
      }
    </p>

    <div style="margin:14px 0;padding:12px 14px;background:#FDF2F0;border:2px solid #9B3528;border-radius:10px;font-size:14px;line-height:1.55;color:#7D2218;">
      <div style="font-weight:800;font-size:15px;">LƯU Ý QUAN TRỌNG — NHỚ GỌI XÁC MINH TRƯỚC KHI LÀM:</div>
      <div style="margin-top:4px;">
        Cô chú vui lòng <strong>gọi điện xác nhận lại với khách hàng${params.customerPhone ? ` (<a href="tel:${escapeHtml(params.customerPhone)}" style="color:#9B3528;font-weight:800;">${escapeHtml(params.customerPhone)}</a>)` : ""}</strong> hoặc hỏi lại Ban quản lý về <strong>kích thước, hình vẽ và tiền công</strong> trước khi bắt đầu chẻ nan / làm mành!
      </div>
    </div>

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#FBF9F5;border:1px solid #E2D9C8;border-radius:10px;padding:14px;font-size:15px;line-height:1.75;">
      ${params.customerName ? `<tr><td style="padding:3px 10px;color:#6E5F52;width:140px;">Tên khách đặt</td><td style="padding:3px 10px;font-weight:700;">${escapeHtml(params.customerName)}</td></tr>` : ""}
      ${params.dimensionsText ? `<tr><td style="padding:3px 10px;color:#6E5F52;">Làm kích thước</td><td style="padding:3px 10px;font-weight:800;color:#9B3528;font-size:16px;">${escapeHtml(params.dimensionsText)}</td></tr>` : ""}
      ${params.slatCount ? `<tr><td style="padding:3px 10px;color:#6E5F52;">Số nan ước tính</td><td style="padding:3px 10px;font-weight:700;">Khoảng ${params.slatCount} nan</td></tr>` : ""}
      ${params.techniqueText ? `<tr><td style="padding:3px 10px;color:#6E5F52;">Kiểu làm</td><td style="padding:3px 10px;font-weight:600;">${escapeHtml(params.techniqueText)}</td></tr>` : ""}
      <tr><td style="padding:3px 10px;color:#6E5F52;">Tiền công tạm tính</td><td style="padding:3px 10px;font-weight:700;color:#9B3528;">${formattedPrice} (cô chú báo lại giá chốt)</td></tr>
      ${params.customerNote ? `<tr><td style="padding:3px 10px;color:#6E5F52;">Dặn thêm từ khách</td><td style="padding:3px 10px;">${escapeHtml(params.customerNote)}</td></tr>` : ""}
    </table>
    ${
      params.hasPngAttachment
        ? `<div style="margin-top:14px;text-align:center;">
             <div style="font-size:13px;font-weight:700;color:#2E241C;margin-bottom:6px;">Ảnh Phiếu Lệnh để cô chú xem mẫu (đã đính kèm):</div>
             <img src="cid:order_sheet_png" alt="Phiếu lệnh #${escapeHtml(params.orderCode)}" style="max-width:100%;max-height:360px;border-radius:8px;border:1px solid #E2D9C8;" />
           </div>`
        : ""
    }
    ${
      params.magicUrl
        ? `<div style="margin-top:20px;text-align:center;">
             <a href="${escapeHtml(params.magicUrl)}" style="display:inline-block;padding:14px 28px;background:#9B3528;color:#FFFFFF;text-decoration:none;border-radius:999px;font-size:16px;font-weight:800;">
               Bấm 1 Chạm Xem Bản Rập & Báo Giá
             </a>
           </div>`
        : ""
    }
    ${
      params.productionSheetUrl
        ? `<div style="margin-top:12px;text-align:center;font-size:14px;">
             <a href="${escapeHtml(params.productionSheetUrl)}" style="color:#2E241C;font-weight:600;">Mở ảnh Phiếu Lệnh rõ nét (PNG)</a>
           </div>`
        : ""
    }`;

  return renderEmailShell({
    badge: "Phiếu Lệnh Xưởng Nghệ Nhân",
    headerBg: "#2B3A2A",
    bodyHtml,
    footerText: "Cô chú bấm nút đỏ để xem ảnh rập to và nhập tiền công nhận làm, không cần đăng nhập mật khẩu.",
  });
}

async function dispatchViaSmtp(params: {
  to: string;
  subject: string;
  textBody: string;
  htmlBody?: string;
  attachments?: EmailAttachment[];
  cfg: SmtpRuntimeConfig;
  forceEnable?: boolean;
}): Promise<{ ok: boolean; error?: string }> {
  if (process.env.VITEST || (!params.forceEnable && !params.cfg.enabled) || !params.cfg.smtpUser || !params.cfg.smtpPass) {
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
      ...(params.attachments?.length
        ? {
            attachments: params.attachments.map((att) => ({
              filename: att.filename,
              content: att.content,
              contentType: att.contentType || "image/png",
              ...(att.cid ? { cid: att.cid } : {}),
            })),
          }
        : {}),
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
    attachments?: EmailAttachment[];
  }): Promise<{ ok: boolean; error?: string }> {
    const cfg = await resolveSmtpConfig();
    return dispatchViaSmtp({
      to: params.to,
      subject: params.subject,
      textBody: params.textBody,
      htmlBody: params.htmlBody,
      attachments: params.attachments,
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
    attachments?: EmailAttachment[];
    extraPayload?: Record<string, unknown>;
  }) {
    const cfg = await resolveSmtpConfig();
    const sent = await dispatchViaSmtp({
      to: params.recipient,
      subject: params.subject,
      textBody: params.textBody,
      htmlBody: params.htmlBody,
      attachments: params.attachments,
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
    dimensionsText?: string;
    slatCount?: number;
    techniqueText?: string;
    estimatedCraftPrice: number;
    addressSummary?: string;
    customerNote?: string | null;
    preferredWorkshopName?: string | null;
    preferredWorkshopEmail?: string | null;
    pngAttachment?: EmailAttachment | null;
  }) {
    const cfg = await resolveSmtpConfig();
    const recipient = cfg.adminNotifyEmail || "internal-admin-outbox";
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://manhco-dongthinh.vercel.app";
    const attachments = params.pngAttachment ? [params.pngAttachment] : undefined;

    const adminText = this.buildAdminOrderSummaryText({
      ...params,
      workshopName: params.preferredWorkshopName,
      appUrl,
    });
    const adminHtml = buildAdminOrderAlertHtml({
      orderCode: params.orderCode,
      customerName: params.customerName,
      customerPhone: params.customerPhone,
      itemsCount: params.itemsCount,
      dimensionsText: params.dimensionsText,
      fulfillmentLabel: params.fulfillmentType,
      addressSummary: params.addressSummary,
      workshopName: params.preferredWorkshopName,
      estimatedCraftPrice: params.estimatedCraftPrice,
      customerNote: params.customerNote,
      hasPngAttachment: Boolean(params.pngAttachment),
      adminUrl: `${appUrl}${process.env.ADMIN_PORTAL_PATH || "/quan-ly-noi-bo"}/don-hang`,
    });

    const adminLog = await this.sendAndLogEmail({
      orderId: params.orderId,
      channel: "EMAIL_ADMIN",
      recipient,
      subject: `[ĐIỀU PHỐI #${params.orderCode}] Đơn mới từ ${params.customerName}`,
      textBody: adminText,
      htmlBody: adminHtml,
      attachments,
      extraPayload: { orderCode: params.orderCode, hasPngAttachment: Boolean(params.pngAttachment) },
    });

    // Optional alert to chosen workshop if workshop Gmail is set
    if (params.preferredWorkshopEmail) {
      const wsText = [
        `Kính gửi ${params.preferredWorkshopName || "Xưởng Nghệ Nhân"},`,
        `LƯU Ý QUAN TRỌNG: Cô chú vui lòng GỌI ĐIỆN XÁC MINH LẠI VỚI KHÁCH (${params.customerPhone}) trước khi chẻ nan làm mành!`,
        `Khách ${params.customerName} đặt đơn #${params.orderCode}${params.dimensionsText ? ` (${params.dimensionsText})` : ""}.`,
        `Tiền công tham khảo: ${new Intl.NumberFormat("vi-VN").format(params.estimatedCraftPrice)}đ.`,
        `Ban quản lý Đồng Thịnh sẽ điều phối Magic Link xác nhận chính thức ngay sau đây.`,
      ].join("\n");
      const wsHtml = buildWorkshopOrderHtml({
        orderCode: params.orderCode,
        workshopName: params.preferredWorkshopName || "Xưởng Nghệ Nhân",
        customerName: params.customerName,
        customerPhone: params.customerPhone,
        dimensionsText: params.dimensionsText,
        slatCount: params.slatCount,
        techniqueText: params.techniqueText,
        estimatedCraftPrice: params.estimatedCraftPrice,
        customerNote: params.customerNote || undefined,
        hasPngAttachment: Boolean(params.pngAttachment),
        isPreAlert: true,
      });
      await this.sendAndLogEmail({
        orderId: params.orderId,
        channel: "EMAIL_WORKSHOP",
        recipient: params.preferredWorkshopEmail,
        subject: `[Khách chọn xưởng #${params.orderCode}] Nhớ gọi xác minh khách trước khi làm`,
        textBody: wsText,
        htmlBody: wsHtml,
        attachments,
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

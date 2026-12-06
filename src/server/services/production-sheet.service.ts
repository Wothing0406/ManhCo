import fs from "fs/promises";
import path from "path";
import sharp from "sharp";
import QRCode from "qrcode";
import { SlatRun, formatVnd } from "@/lib/domain";
import { saveBufferImage } from "@/server/lib/storage";

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

async function loadPreviewBuffer(previewUrl: string): Promise<Buffer | null> {
  if (!previewUrl) return null;
  try {
    if (previewUrl.startsWith("data:image/")) {
      const b64 = previewUrl.split(",")[1];
      return b64 ? Buffer.from(b64, "base64") : null;
    }
    if (previewUrl.startsWith("http://") || previewUrl.startsWith("https://")) {
      const res = await fetch(previewUrl, { signal: AbortSignal.timeout(6000) });
      if (!res.ok) return null;
      return Buffer.from(await res.arrayBuffer());
    }
    if (previewUrl.startsWith("/uploads/") || previewUrl.startsWith("/api/uploads/")) {
      const rel = previewUrl.replace(/^\/api\//, "/").replace(/^\/+/, "");
      const previewPath = path.join(process.cwd(), "public", rel);
      return await fs.readFile(previewPath);
    }
    if (previewUrl.startsWith("/images/")) {
      const rel = previewUrl.replace(/^\/+/, "");
      return await fs.readFile(path.join(process.cwd(), "public", rel));
    }
  } catch {
    return null;
  }
  return null;
}

export class ProductionSheetService {
  static summarizeDesignKit(canvasState: unknown): {
    assemblyMode: string;
    charmListSummary: string;
    attachmentsText: string;
    customTextSummary: string;
  } {
    const cs = (canvasState && typeof canvasState === "object" ? canvasState : {}) as {
      attachments?: string[];
      textLayers?: Array<{ text?: string }>;
      motifs?: Array<{ label?: string; name?: string; code?: string; physicalWidthCm?: number; physicalHeightCm?: number }>;
      stencilMotif?: string;
      assemblyMode?: string;
    };
    const assemblyMode = cs.assemblyMode === "PRE_ASSEMBLED" ? "PRE_ASSEMBLED" : "DIY_KIT";
    const motifNames = Array.isArray(cs.motifs)
      ? cs.motifs
          .map((m) => {
            const label = m.label || m.name || m.code || "Charm gỗ";
            return m.physicalWidthCm && m.physicalHeightCm
              ? `${label} (${m.physicalWidthCm}x${m.physicalHeightCm}cm)`
              : label;
          })
          .filter(Boolean)
      : [];
    if (motifNames.length === 0 && cs.stencilMotif) {
      motifNames.push(cs.stencilMotif);
    }
    const textParts = Array.isArray(cs.textLayers)
      ? cs.textLayers.map((t) => (t.text ? `Chữ gỗ "${t.text}"` : "")).filter(Boolean)
      : [];
    const allCharms = [...motifNames, ...textParts];
    return {
      assemblyMode,
      charmListSummary: allCharms.length > 0 ? allCharms.join(", ") : "Phôi trơn không kèm charm",
      attachmentsText:
        Array.isArray(cs.attachments) && cs.attachments.length > 0
          ? cs.attachments.join(", ")
          : "Dây treo thừng đay",
      customTextSummary: textParts.length > 0 ? textParts.join(" | ") : "Không chữ",
    };
  }

  static async renderZaloSheetPngBuffer(params: {
    orderCode: string;
    workshopName: string;
    artisanName: string;
    customerName: string;
    customerPhone?: string;
    widthCm: number;
    heightCm: number;
    slatCount: number;
    stitchCols: number;
    hasStencil: boolean;
    slatRuns: SlatRun[];
    attachmentsText: string;
    customTextSummary: string;
    assemblyMode?: string;
    charmListSummary?: string;
    estimatedCraftPrice: number;
    customerNote: string;
    proceduralPreviewUrl: string;
    magicUrl: string;
  }): Promise<Buffer> {
    const qrDataUrl = await QRCode.toDataURL(params.magicUrl, {
      width: 240,
      margin: 1,
      color: { dark: "#1A1410", light: "#FFFFFF" },
    });
    const qrBase64 = qrDataUrl.split(",")[1];
    const qrBuf = Buffer.from(qrBase64, "base64");

    const runsSvg = params.slatRuns
      .slice(0, 7)
      .map((run, idx) => {
        const y = 1140 + idx * 54;
        return `
          <rect x="64" y="${y}" width="32" height="32" rx="6" fill="${escapeXml(run.hex)}" stroke="#1A1410" stroke-width="2"/>
          <text x="114" y="${y + 24}" font-family="DejaVu Sans, Arial, sans-serif" font-size="28" font-weight="700" fill="#1A1410">
            Nan ${run.fromSlat}–${run.toSlat} (${run.count} nan): ${escapeXml(run.colorName)}
          </text>
        `;
      })
      .join("");

    const phoneNotice = params.customerPhone ? `SĐT khách: ${params.customerPhone}` : "Liên hệ Admin trước";

    const svgOverlay = `
      <svg width="1080" height="1920" xmlns="http://www.w3.org/2000/svg">
        <rect width="1080" height="1920" fill="#FAF8F2"/>
        <rect x="32" y="32" width="1016" height="1856" rx="24" fill="#FFFFFF" stroke="#3D2B1F" stroke-width="4"/>
        
        <rect x="32" y="32" width="1016" height="150" rx="20" fill="#3D2B1F"/>
        <text x="72" y="96" font-family="DejaVu Sans, Arial, sans-serif" font-size="36" font-weight="800" fill="#F6F1E3">
          PHIẾU LỆNH ĐAN PHÔI MÀNH CỌ ĐỒNG THỊNH
        </text>
        <text x="72" y="148" font-family="DejaVu Sans, Arial, sans-serif" font-size="30" font-weight="600" fill="#D6C38B">
          Mã đơn: #${escapeXml(params.orderCode)}  •  Xưởng: ${escapeXml(params.workshopName)}
        </text>

        <rect x="64" y="210" width="952" height="190" rx="16" fill="#EFE7D3" stroke="#7C8456" stroke-width="3"/>
        <text x="96" y="270" font-family="DejaVu Sans, Arial, sans-serif" font-size="44" font-weight="800" fill="#8B261D">
          KÍCH THƯỚC: ${params.widthCm} × ${params.heightCm} CM
        </text>
        <text x="96" y="325" font-family="DejaVu Sans, Arial, sans-serif" font-size="34" font-weight="700" fill="#1A1410">
          Tổng số nan: ${params.slatCount} nan   |   Chỉ dọc: ${params.stitchCols} cột
        </text>
        <text x="96" y="374" font-family="DejaVu Sans, Arial, sans-serif" font-size="26" font-weight="700" fill="#4A5D23">
          Xưởng dệt PHÔI TRƠN (không cần vẽ) • ${params.assemblyMode === "PRE_ASSEMBLED" ? "Đội ngũ gắn sẵn 3D" : "Bộ Kit tự gắn 3D"} • ${escapeXml(formatVnd(params.estimatedCraftPrice))}
        </text>

        <text x="64" y="454" font-family="DejaVu Sans, Arial, sans-serif" font-size="30" font-weight="800" fill="#3D2B1F">
          HÌNH MẪU PHÔI &amp; VỊ TRÍ CHARM 3D THAM KHẢO:
        </text>
        <rect x="64" y="476" width="952" height="580" rx="16" fill="#F6F1E3" stroke="#D6C38B" stroke-width="3"/>

        <text x="64" y="1110" font-family="DejaVu Sans, Arial, sans-serif" font-size="30" font-weight="800" fill="#3D2B1F">
          CÁCH CHIA MÀU NAN PHÔI TRƠN TỪ TRÊN XUỐNG DƯỚI:
        </text>
        ${runsSvg}

        <rect x="64" y="1520" width="952" height="78" rx="12" fill="#FDF2F0" stroke="#9B3528" stroke-width="3"/>
        <text x="88" y="1570" font-family="DejaVu Sans, Arial, sans-serif" font-size="27" font-weight="800" fill="#9B3528">
          LƯU Ý XƯỞNG: Chỉ dệt phôi nan trơn! (${escapeXml(phoneNotice)})
        </text>

        <rect x="64" y="1615" width="670" height="235" rx="16" fill="#EFE7D3"/>
        <text x="90" y="1662" font-family="DejaVu Sans, Arial, sans-serif" font-size="25" font-weight="800" fill="#1A1410">
          Bộ Charm 3D xuất kho: ${escapeXml((params.charmListSummary || params.customTextSummary || "Không kèm charm").slice(0, 44))}
        </text>
        <text x="90" y="1708" font-family="DejaVu Sans, Arial, sans-serif" font-size="24" font-weight="600" fill="#3D2B1F">
          Đính kèm &amp; Hình thức: ${escapeXml(params.attachmentsText || "Dây treo thừng đay")} (${params.assemblyMode === "PRE_ASSEMBLED" ? "Gắn sẵn" : "DIY Kit"})
        </text>
        <text x="90" y="1754" font-family="DejaVu Sans, Arial, sans-serif" font-size="24" font-weight="600" fill="#6B5344">
          Ghi chú: ${escapeXml((params.customerNote || "Không có").slice(0, 48))}
        </text>
        <text x="90" y="1816" font-family="DejaVu Sans, Arial, sans-serif" font-size="27" font-weight="800" fill="#2E5E2E">
          Quét mã QR hoặc bấm Link để nhận dệt phôi
        </text>
      </svg>
    `;

    const composites: sharp.OverlayOptions[] = [
      { input: qrBuf, top: 1615, left: 765 },
    ];

    const previewRaw = await loadPreviewBuffer(params.proceduralPreviewUrl);
    if (previewRaw) {
      try {
        const resizedPreview = await sharp(previewRaw)
          .resize(900, 540, { fit: "contain", background: { r: 246, g: 241, b: 227, alpha: 1 } })
          .png()
          .toBuffer();
        composites.unshift({ input: resizedPreview, top: 496, left: 90 });
      } catch {
        // Skip preview overlay if sharp decode fails
      }
    }

    return sharp(Buffer.from(svgOverlay))
      .composite(composites)
      .png()
      .toBuffer();
  }

  static async generateZaloSheet1080x1920(params: {
    orderCode: string;
    workshopName: string;
    artisanName: string;
    customerName: string;
    customerPhone?: string;
    widthCm: number;
    heightCm: number;
    slatCount: number;
    stitchCols: number;
    hasStencil: boolean;
    slatRuns: SlatRun[];
    attachmentsText: string;
    customTextSummary: string;
    assemblyMode?: string;
    charmListSummary?: string;
    estimatedCraftPrice: number;
    customerNote: string;
    proceduralPreviewUrl: string;
    magicUrl: string;
  }): Promise<string> {
    const finalPng = await this.renderZaloSheetPngBuffer(params);
    return saveBufferImage(finalPng, "png", "sheets", `phieu-${params.orderCode}`);
  }
}

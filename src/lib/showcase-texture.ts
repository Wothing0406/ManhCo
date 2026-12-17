import { SCENIC_ARTWORKS, SLAT_COLORS, FONT_STYLES } from "./domain";
import type { FinishedShowcasePreset } from "./showcase-presets";

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/**
 * Generates a rich, museum-grade PNG DataURL of a complete painted Đồng Thịnh palm blind
 * by blending the scenic watercolor artwork directly onto the horizontal woven palm slats
 * via `multiply` so the natural slat grain and cotton stitches shine through!
 */
export async function renderShowcaseBlindTexture(
  preset: FinishedShowcasePreset
): Promise<string | null> {
  if (typeof document === "undefined") return null;

  const canvas = document.createElement("canvas");
  canvas.width = 640;
  canvas.height = Math.round(640 * (preset.heightCm / preset.widthCm));
  if (canvas.height > 920) canvas.height = 920;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const w = canvas.width;
  const h = canvas.height;

  const scenicMeta = SCENIC_ARTWORKS.find(
    (s) => s.code === preset.scenicArtworkCode
  );
  const [slatImg, scenicImg] = await Promise.all([
    loadImage("/textures/palm-slats-pure.jpg"),
    scenicMeta ? loadImage(scenicMeta.imageUrl) : Promise.resolve(null),
  ]);

  // 1. Base palm slats grain
  if (slatImg) {
    const pat = ctx.createPattern(slatImg, "repeat");
    if (pat) {
      ctx.fillStyle = pat;
      ctx.fillRect(0, 0, w, h);
    } else {
      ctx.drawImage(slatImg, 0, 0, w, h);
    }
  } else {
    ctx.fillStyle = "#C8B87E";
    ctx.fillRect(0, 0, w, h);
  }

  // 2. Subtle Warm Herbal Base Wash
  const baseMeta =
    SLAT_COLORS.find((c) => c.code === preset.baseColor) || SLAT_COLORS[1];
  ctx.save();
  ctx.globalCompositeOperation = "color";
  ctx.globalAlpha = 0.55;
  ctx.fillStyle = baseMeta.hex;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();

  // 2.5 Horizontal accent slat bands (when plain woven blank has bandStyle)
  if (preset.bandStyle !== "none") {
    const bandMeta =
      SLAT_COLORS.find((c) => c.code === preset.bandColor) || SLAT_COLORS[2];
    ctx.save();
    ctx.globalCompositeOperation = "color";
    ctx.globalAlpha = 0.65;
    ctx.fillStyle = bandMeta.hex;
    if (preset.bandStyle === "center") {
      ctx.fillRect(0, h * 0.4, w, h * 0.2);
    } else if (preset.bandStyle === "double") {
      ctx.fillRect(0, h * 0.14, w, h * 0.11);
      ctx.fillRect(0, h * 0.75, w, h * 0.11);
    }
    ctx.restore();
  }

  // 3. Optional Scenic Artwork (if any)
  if (scenicImg) {
    ctx.save();
    ctx.globalCompositeOperation = "multiply";
    ctx.globalAlpha = 0.92;
    const imgRatio = scenicImg.width / Math.max(1, scenicImg.height);
    const boxRatio = w / h;
    let drawW = w;
    let drawH = h;
    let dx = 0;
    let dy = 0;
    if (imgRatio > boxRatio) {
      drawH = h;
      drawW = h * imgRatio;
      dx = (w - drawW) / 2;
    } else {
      drawW = w;
      drawH = w / imgRatio;
      dy = (h - drawH) / 2;
    }
    ctx.drawImage(scenicImg, dx, dy, drawW, drawH);
    ctx.restore();
  }

  // 4. Subtle horizontal slat division hairlines over pigment
  ctx.save();
  ctx.strokeStyle = "rgba(43, 39, 33, 0.14)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  const pitch = Math.max(5, h / 110);
  for (let y = 0; y <= h; y += pitch) {
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
  }
  ctx.stroke();
  ctx.restore();

  // 5. Crisp Vertical Woven Cotton Stitch Columns (#F4F1EA)
  const stitchCols = preset.widthCm >= 70 ? 7 : 5;
  for (let c = 1; c <= stitchCols; c++) {
    const sx = (c / (stitchCols + 1)) * w;
    ctx.fillStyle = "rgba(43, 39, 33, 0.24)";
    ctx.fillRect(sx - 2, 0, 4, h);
    ctx.fillStyle = "rgba(244, 241, 234, 0.9)";
    ctx.fillRect(sx - 1.1, 0, 2.2, h);
  }

  // 6. Vietnamese Word-Stacked Calligraphy & Crimson Seal in quiet upper-right sky
  const fontMeta =
    FONT_STYLES.find((f) => f.id === preset.fontId) || FONT_STYLES[0];
  const fontSize = Math.round(w * 0.082);
  const tx = w * 0.81;
  const words = preset.text.trim().split(/\s+/).filter(Boolean);
  const step = fontSize * 1.15;
  const startY = h * 0.14;

  ctx.save();
  ctx.font = `700 ${fontSize}px ${fontMeta.cssFamily}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  words.forEach((word, idx) => {
    const cy = startY + idx * step;
    ctx.lineWidth = 4;
    ctx.strokeStyle = "rgba(245, 241, 232, 0.82)";
    ctx.strokeText(word, tx, cy);
    ctx.fillStyle = preset.inkColor;
    ctx.fillText(word, tx, cy);
  });

  // Crimson Artisan Seal Stamp right below the calligraphy
  const sealY = startY + words.length * step + 8;
  ctx.fillStyle = "#9B3528";
  ctx.fillRect(tx - 16, sealY, 32, 32);
  ctx.strokeStyle = "#F5F1E8";
  ctx.lineWidth = 1.2;
  ctx.strokeRect(tx - 13, sealY + 3, 26, 26);
  ctx.fillStyle = "#F5F1E8";
  ctx.font = "700 8px sans-serif";
  ctx.fillText("ĐỒNG", tx, sealY + 12);
  ctx.fillText("THỊNH", tx, sealY + 22);
  ctx.restore();

  return canvas.toDataURL("image/png");
}

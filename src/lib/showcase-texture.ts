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

  const fontMeta =
    FONT_STYLES.find((f) => f.id === preset.fontId) || FONT_STYLES[0];
  const scenicMeta = SCENIC_ARTWORKS.find(
    (s) => s.code === preset.scenicArtworkCode
  );
  const fontsReady =
    typeof document !== "undefined" && document.fonts
      ? Promise.allSettled([
          document.fonts.ready,
          document.fonts.load(`700 48px ${fontMeta.cssFamily}`),
          document.fonts.load(`800 48px ${fontMeta.cssFamily}`),
        ])
      : Promise.resolve();

  const [slatImg, scenicImg, ...charmImgs] = await Promise.all([
    loadImage("/textures/palm-slats-pure.jpg"),
    scenicMeta ? loadImage(scenicMeta.imageUrl) : Promise.resolve(null),
    ...(preset.decorCharms || []).map((c) => loadImage(c.svgUrl)),
    fontsReady,
  ]).then((res) => res.slice(0, 2 + (preset.decorCharms || []).length) as [HTMLImageElement | null, HTMLImageElement | null, ...(HTMLImageElement | null)[]]);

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

  // 5.5 Render 2.5D Physical Relief Decor Charms onto Showcase Preview
  const charms = preset.decorCharms || [];
  charms.forEach((ch, idx) => {
    const cImg = charmImgs[idx];
    if (!cImg) return;
    const cw = (ch.scalePct / 100) * w;
    const chH = (cw * (cImg.height || 1)) / Math.max(1, cImg.width || 1);
    const cx = (ch.xPct / 100) * w;
    const cy = (ch.yPct / 100) * h;
    ctx.save();
    ctx.translate(cx, cy);
    if (ch.rotationDeg) ctx.rotate((ch.rotationDeg * Math.PI) / 180);

    // Cast shadow on slats
    ctx.save();
    ctx.globalAlpha = 0.35;
    ctx.shadowColor = "rgba(20, 14, 10, 0.7)";
    ctx.shadowBlur = 10;
    ctx.shadowOffsetX = 5;
    ctx.shadowOffsetY = 7;
    ctx.drawImage(cImg, -cw / 2, -chH / 2, cw, chH);
    ctx.restore();

    // 3D wooden edge rim extrusion
    ctx.save();
    ctx.globalAlpha = 0.55;
    ctx.filter = "brightness(0.45) sepia(0.55)";
    ctx.drawImage(cImg, -cw / 2 + 3, -chH / 2 + 4, cw, chH);
    ctx.restore();

    ctx.globalAlpha = 1;
    ctx.drawImage(cImg, -cw / 2, -chH / 2, cw, chH);
    ctx.restore();
  });

  // 6. Vietnamese Calligraphy & 3D Cut Lettering + Crimson Seal Stamp
  const isBanner = preset.id === "xuan_sang_tao_trung_hoi";
  const fontSize = Math.round(w * (isBanner ? 0.082 : 0.084));
  const rawLines = preset.text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  ctx.save();
  ctx.font = `${isBanner ? "800" : "700"} ${fontSize}px ${fontMeta.cssFamily}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  if (isBanner) {
    const tx = w * 0.5;
    const lineStep = fontSize * 1.32;
    const startY = h * 0.25 - ((rawLines.length - 1) * lineStep) / 2;
    rawLines.forEach((line, idx) => {
      const cy = startY + idx * lineStep;
      // Outer soft shadow + white Foamex die-cut backing border
      ctx.save();
      ctx.shadowColor = "rgba(22, 14, 10, 0.55)";
      ctx.shadowBlur = 10;
      ctx.shadowOffsetX = 3;
      ctx.shadowOffsetY = 5;
      ctx.lineWidth = Math.max(8, fontSize * 0.24);
      ctx.strokeStyle = "#FFFDF6";
      ctx.strokeText(line, tx, cy);
      ctx.restore();

      // Rich crimson outline matching Vietnamese school craft boards
      ctx.lineWidth = Math.max(4, fontSize * 0.11);
      ctx.strokeStyle = preset.inkColor || "#D61A16";
      ctx.strokeText(line, tx, cy);

      // Luminous golden fill
      ctx.fillStyle = "#FFD629";
      ctx.fillText(line, tx, cy);
    });
  } else {
    const words = preset.text.trim().split(/\s+/).filter(Boolean);
    const tx = w * 0.81;
    const step = fontSize * 1.16;
    const startY = h * 0.14;
    words.forEach((word, idx) => {
      const cy = startY + idx * step;
      ctx.save();
      ctx.shadowColor = "rgba(22, 14, 10, 0.48)";
      ctx.shadowBlur = 7;
      ctx.shadowOffsetX = 2;
      ctx.shadowOffsetY = 4;
      ctx.lineWidth = Math.max(5, fontSize * 0.14);
      ctx.strokeStyle = "rgba(250, 246, 236, 0.94)";
      ctx.strokeText(word, tx, cy);
      ctx.restore();

      ctx.fillStyle = preset.inkColor;
      ctx.fillText(word, tx, cy);
    });

    const sealY = startY + words.length * step + 10;
    ctx.fillStyle = "#9B3528";
    ctx.fillRect(tx - 16, sealY, 32, 32);
    ctx.strokeStyle = "#F5F1E8";
    ctx.lineWidth = 1.2;
    ctx.strokeRect(tx - 13, sealY + 3, 26, 26);
    ctx.fillStyle = "#F5F1E8";
    ctx.font = "700 8px sans-serif";
    ctx.fillText("ĐỒNG", tx, sealY + 12);
    ctx.fillText("THỊNH", tx, sealY + 22);
  }
  ctx.restore();

  return canvas.toDataURL("image/png");
}

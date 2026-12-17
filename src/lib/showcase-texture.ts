import { SCENIC_ARTWORKS, SLAT_COLORS, FONT_STYLES, type SlatRun } from "./domain";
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

function shadeHex(hex: string, pct: number): string {
  const m = hex.replace("#", "");
  if (m.length !== 6) return hex;
  const num = parseInt(m, 16);
  const clamp = (n: number) => Math.max(0, Math.min(255, n));
  const r = clamp(((num >> 16) & 0xff) + Math.round(255 * pct));
  const g = clamp(((num >> 8) & 0xff) + Math.round(255 * pct));
  const b = clamp((num & 0xff) + Math.round(255 * pct));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

/**
 * Shared sculptural 3D Vietnamese lettering painter for both 2D Canvas & 3D TextTexture:
 * renders cast shadow -> physical cut thickness bevel -> white Foamex die-cut pad ->
 * inner contrast contour -> top-lit gradient face so letters look physically raised off the palm slats.
 */
export function draw3DRaisedTextLine(
  ctx: CanvasRenderingContext2D,
  line: string,
  x: number,
  y: number,
  fontSize: number,
  opts: {
    fillHex: string;
    outlineHex?: string;
    foamexCut?: boolean;
    withBackingOutline?: boolean;
    castShadow?: boolean;
  }
) {
  const foamexCut = opts.foamexCut ?? false;
  const withBacking = opts.withBackingOutline ?? true;
  ctx.save();
  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  const depthDx = Math.max(1.8, fontSize * 0.048);
  const depthDy = Math.max(2.4, fontSize * 0.062);

  if (foamexCut) {
    // 1. Cast shadow onto palm slats behind
    if (opts.castShadow !== false) {
      ctx.save();
      ctx.shadowColor = "rgba(18, 12, 8, 0.56)";
      ctx.shadowBlur = Math.max(6, fontSize * 0.22);
      ctx.shadowOffsetX = depthDx * 1.4;
      ctx.shadowOffsetY = depthDy * 1.6;
      ctx.lineWidth = Math.max(7, fontSize * 0.25);
      ctx.strokeStyle = "#CFC6B4";
      ctx.strokeText(line, x + depthDx, y + depthDy);
      ctx.restore();
    }

    // 2. Stepped 3D Foamex thickness side wall
    ctx.lineWidth = Math.max(7, fontSize * 0.25);
    ctx.strokeStyle = "#CFC6B4";
    ctx.strokeText(line, x + depthDx, y + depthDy);

    // 3. Crisp front white Foamex die-cut contour
    ctx.lineWidth = Math.max(6.5, fontSize * 0.23);
    ctx.strokeStyle = "#FFFDF7";
    ctx.strokeText(line, x, y);

    // 4. Inner contrast outline (e.g. vivid crimson rim around golden face)
    if (opts.outlineHex) {
      ctx.lineWidth = Math.max(3.2, fontSize * 0.11);
      ctx.strokeStyle = opts.outlineHex;
      ctx.strokeText(line, x, y);
    }
  } else if (withBacking) {
    // Carved wood / lacquered calligraphy with subtle 3D relief lip
    if (opts.castShadow !== false) {
      ctx.save();
      ctx.shadowColor = "rgba(18, 12, 8, 0.45)";
      ctx.shadowBlur = Math.max(5, fontSize * 0.16);
      ctx.shadowOffsetX = depthDx;
      ctx.shadowOffsetY = depthDy;
      ctx.lineWidth = Math.max(4, fontSize * 0.13);
      ctx.strokeStyle = "rgba(218, 206, 186, 0.9)";
      ctx.strokeText(line, x + depthDx * 0.65, y + depthDy * 0.65);
      ctx.restore();
    }
    ctx.lineWidth = Math.max(4, fontSize * 0.13);
    ctx.strokeStyle = "rgba(252, 249, 240, 0.95)";
    ctx.strokeText(line, x, y);
  }

  // 5. Top-lit sculptural gradient face
  const grad = ctx.createLinearGradient(x, y - fontSize * 0.55, x, y + fontSize * 0.55);
  grad.addColorStop(0, shadeHex(opts.fillHex, 0.12));
  grad.addColorStop(0.5, opts.fillHex);
  grad.addColorStop(1, shadeHex(opts.fillHex, -0.14));
  ctx.fillStyle = grad;
  ctx.fillText(line, x, y);

  // Subtle top bevel glint on larger display lettering
  if (fontSize >= 26) {
    ctx.fillStyle = "rgba(255, 255, 255, 0.16)";
    ctx.fillText(line, x, y - 0.6);
  }

  ctx.restore();
}

/**
 * Generates a pure woven palm-slat surface texture from saved RLE slat runs (zero outer wood frame or baked text/charms)
 * for crisp 3D display on /studio/result/[id].
 */
export async function renderWovenSurfaceFromDesign(params: {
  widthCm: number;
  heightCm: number;
  slatRleJson: SlatRun[];
  stitchCols: number;
}): Promise<string | null> {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 560;
  canvas.height = Math.min(900, Math.round(560 * (params.heightCm / Math.max(1, params.widthCm))));
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const w = canvas.width;
  const h = canvas.height;
  const slatImg = await loadImage("/textures/palm-slats-pure.jpg");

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

  const totalSlats = Math.max(
    1,
    params.slatRleJson.reduce((acc, r) => Math.max(acc, r.fromSlat + r.count - 1), 1)
  );
  const colorLookup = new Map(SLAT_COLORS.map((c) => [c.code, c]));
  for (const run of params.slatRleJson) {
    const y1 = ((run.fromSlat - 1) / totalSlats) * h;
    const rh = (run.count / totalSlats) * h;
    const meta = colorLookup.get(run.colorCode);
    const hex = meta ? meta.hex : run.hex;
    ctx.save();
    ctx.globalCompositeOperation = "color";
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = hex;
    ctx.fillRect(0, y1, w, rh + 0.6);
    ctx.globalCompositeOperation = "multiply";
    ctx.globalAlpha = run.colorCode === "INDIGO_HERBAL" ? 0.58 : 0.25;
    ctx.fillRect(0, y1, w, rh + 0.6);
    ctx.restore();
  }

  const pitch = Math.max(4, h / Math.min(totalSlats, 150));
  ctx.strokeStyle = "rgba(43, 39, 33, 0.16)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let y = 0; y <= h; y += pitch) {
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
  }
  ctx.stroke();

  const cols = Math.max(3, params.stitchCols || 5);
  for (let c = 1; c <= cols; c++) {
    const sx = (c / (cols + 1)) * w;
    ctx.fillStyle = "rgba(43, 39, 33, 0.24)";
    ctx.fillRect(sx - 2, 0, 4, h);
    ctx.fillStyle = "rgba(244, 241, 234, 0.9)";
    ctx.fillRect(sx - 1.1, 0, 2.2, h);
  }

  return canvas.toDataURL("image/png");
}

/**
 * Generates a rich, museum-grade PNG DataURL of a complete Đồng Thịnh palm blind.
 * Pass `options.surfaceOnly = true` when driving Three.js 3D models so charms & 3D lettering
 * render exclusively as extruded 3D geometry without flat duplicates on the slats.
 */
export async function renderShowcaseBlindTexture(
  preset: FinishedShowcasePreset,
  options?: { surfaceOnly?: boolean }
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

  // 5.5 Render 2.5D Physical Relief Decor Charms (skip in surfaceOnly mode so Three.js owns them in 3D!)
  if (!options?.surfaceOnly) {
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
    const isBanner =
      preset.textStyle === "banner_foamex" ||
      preset.id === "xuan_sang_tao_trung_hoi";
    const fontSize = Math.round(w * (isBanner ? 0.08 : 0.084));
    const rawLines = preset.text
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    ctx.save();
    ctx.font = `${isBanner ? "800" : "700"} ${fontSize}px ${fontMeta.cssFamily}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    if (isBanner) {
      const tx = w * 0.5;
      const lineStep = fontSize * 1.32;
      const startY = h * 0.25 - ((rawLines.length - 1) * lineStep) / 2;
      rawLines.forEach((line, idx) => {
        draw3DRaisedTextLine(ctx, line, tx, startY + idx * lineStep, fontSize, {
          fillHex: "#FFD629",
          outlineHex: preset.inkColor || "#D61A16",
          foamexCut: true,
        });
      });
    } else {
      const words = preset.text.trim().split(/\s+/).filter(Boolean);
      const tx = w * 0.81;
      const step = fontSize * 1.16;
      const startY = h * 0.14;
      words.forEach((word, idx) => {
        draw3DRaisedTextLine(ctx, word, tx, startY + idx * step, fontSize, {
          fillHex: preset.inkColor,
          foamexCut: false,
          withBackingOutline: true,
        });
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
  }

  return canvas.toDataURL("image/png");
}

/**
 * Programmatic tiling pattern generators powered by `hero-patterns` & `svg-patterns`.
 * Outputs data-URI SVGs tinted dynamically to natural craft ink/slat colors for Canvas & 3D texture blending.
 */
import * as heroPatterns from "hero-patterns";
// eslint-disable-next-line @typescript-eslint/no-require-imports
const svgPatterns = require("svg-patterns") as Record<
  string,
  (opts?: { stroke?: string; fill?: string; strokeWidth?: number; size?: number }) => {
    tagName?: string;
    properties?: Record<string, string | number>;
    children?: Array<{
      tagName?: string;
      properties?: Record<string, string | number>;
    }>;
  }
>;

export interface TilingPatternDef {
  code: string;
  name: string;
  source: "hero-patterns" | "svg-patterns";
  buildSvgDataUrl: (colorHex: string, opacity?: number, strokeWidth?: number) => string;
}

function serializeVirtualPattern(
  vnode: ReturnType<(typeof svgPatterns)["woven"]>,
  fallbackColor: string
): string {
  const props = vnode?.properties || {};
  const w = Number(props.width || 24);
  const h = Number(props.height || 24);
  const childTags = (vnode?.children || [])
    .map((child) => {
      const tag = String(child.tagName || "path").toLowerCase();
      const attrEntries = Object.entries(child.properties || {})
        .filter(([, v]) => v !== undefined && v !== null)
        .map(([k, v]) => {
          const attrName = k === "strokeWidth" ? "stroke-width" : k === "strokeLinecap" ? "stroke-linecap" : k;
          return `${attrName}="${String(v)}"`;
        });
      return `<${tag} ${attrEntries.join(" ")} />`;
    })
    .join("");

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" stroke="${fallbackColor}">${childTags}</svg>`;
  const encoded =
    typeof window !== "undefined"
      ? window.btoa(unescape(encodeURIComponent(svg)))
      : Buffer.from(svg, "utf8").toString("base64");
  return `data:image/svg+xml;base64,${encoded}`;
}

function extractHeroUrl(cssUrlValue: string): string {
  const m = cssUrlValue.match(/url\(['"]?(data:image\/svg\+xml[^'"]+)['"]?\)/);
  return m?.[1] || "";
}

export const TILING_PATTERNS: TilingPatternDef[] = [
  {
    code: "NONE",
    name: "Mành trơn mộc (Không phủ vân)",
    source: "svg-patterns",
    buildSvgDataUrl: () => "",
  },
  {
    code: "SP_WOVEN",
    name: "Vân Đan Chéo Thủ Công",
    source: "svg-patterns",
    buildSvgDataUrl: (color, _op, sw = 1.8) =>
      serializeVirtualPattern(
        svgPatterns.woven({ stroke: color, strokeWidth: sw, size: 18 }),
        color
      ),
  },
  {
    code: "SP_RHOMBIC",
    name: "Hình Thoi Thổ Cẩm",
    source: "svg-patterns",
    buildSvgDataUrl: (color, _op, sw = 1.6) =>
      serializeVirtualPattern(
        svgPatterns.rhombic({ stroke: color, strokeWidth: sw, size: 22 }),
        color
      ),
  },
  {
    code: "SP_WAVES",
    name: "Sóng Nước Làng Nghề",
    source: "svg-patterns",
    buildSvgDataUrl: (color, _op, sw = 1.8) =>
      serializeVirtualPattern(
        svgPatterns.waves({ stroke: color, strokeWidth: sw, size: 24 }),
        color
      ),
  },
  {
    code: "SP_HEXAGONS",
    name: "Lục Giác Nan Tre",
    source: "svg-patterns",
    buildSvgDataUrl: (color, _op, sw = 1.5) =>
      serializeVirtualPattern(
        svgPatterns.hexagons({ stroke: color, strokeWidth: sw, size: 24 }),
        color
      ),
  },
  {
    code: "HP_BAMBOO",
    name: "Đốt Tre Trúc Cổ Điển",
    source: "hero-patterns",
    buildSvgDataUrl: (color, op = 0.72) => extractHeroUrl(heroPatterns.bamboo(color, op)),
  },
  {
    code: "HP_TEMPLE",
    name: "Hồi Văn Đình Chùa",
    source: "hero-patterns",
    buildSvgDataUrl: (color, op = 0.68) => extractHeroUrl(heroPatterns.temple(color, op)),
  },
  {
    code: "HP_CIRCLES",
    name: "Vòng Tròn Giao Thoa",
    source: "hero-patterns",
    buildSvgDataUrl: (color, op = 0.65) =>
      extractHeroUrl(heroPatterns.overlappingCircles(color, op)),
  },
  {
    code: "HP_AZTEC",
    name: "Dải Ziczac Miền Núi",
    source: "hero-patterns",
    buildSvgDataUrl: (color, op = 0.65) => extractHeroUrl(heroPatterns.aztec(color, op)),
  },
];

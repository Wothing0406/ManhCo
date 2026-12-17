"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import {
  PRESET_SIZES,
  SLAT_COLORS,
  WOOD_RAILS,
  ATTACHMENTS,
  MOTIFS,
  CHARM_ITEMS,
  PAINTED_PATTERN_ITEMS,
  SCENIC_ARTWORKS,
  type ScenicArtworkOption,
  INK_COLORS,
  FONT_STYLES,
  LOOM_LIMITS,
  SlatColorOption,
  computeBlindMetrics,
  buildSlatRle,
  estimateReferenceCraftPrice,
  estimateWorkshopPrice,
  formatVnd,
  ASSEMBLY_MODE_OPTIONS,
  WORKSHOP_AVAILABILITY_LABELS,
  getSmartCharmPlacement,
  type AssemblyKitMode,
} from "@/lib/domain";
import type { WorkshopCardItem } from "@/components/heritage/ArtisanDirectory";
import { HERO_SHOWCASE_PRESETS } from "@/lib/showcase-presets";
import { draw3DRaisedTextLine } from "@/lib/showcase-texture";
import { TILING_PATTERNS } from "@/lib/pattern-generators";
import {
  Ruler,
  Palette,
  Type,
  Paintbrush,
  Camera,
  Undo2,
  Trash2,
  Upload,
  Layers,
  Hand,
  Wand2,
  Save,
  RotateCcw,
  RotateCw,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Search,
  Send,
  X,
  Image as ImageIcon,
  Eraser,
  Sparkles,
  ThumbsUp,
  ThumbsDown,
  Home,
  Box,
} from "lucide-react";

const LiveCameraTryOnModal = dynamic(
  () => import("./LiveCameraTryOnModal").then((m) => m.LiveCameraTryOnModal),
  { ssr: false }
);
const PalmBlindR3FScene = dynamic(
  () =>
    import("@/components/three/PalmBlindR3FScene").then(
      (m) => m.PalmBlindR3FScene
    ),
  { ssr: false }
);
const PalmBlindRoom3DScene = dynamic(
  () =>
    import("@/components/three/PalmBlindRoom3DScene").then(
      (m) => m.PalmBlindRoom3DScene
    ),
  { ssr: false }
);
import type {
  RoomEnvironmentType,
  RoomDaylightMood,
  RoomCameraPreset,
} from "@/components/three/PalmBlindRoom3DScene";

interface TextLayer {
  id: string;
  text: string;
  fontId: string;
  color: string;
  fontSize: number;
  rotationDeg?: number;
  orientation: "horizontal" | "vertical";
  outline: boolean;
  foamexCut?: boolean;
  hasSealStamp: boolean;
  xPct: number;
  yPct: number;
}

interface MotifPlacement {
  id: string;
  code: string;
  svgUrl: string;
  name: string;
  color: string;
  scalePct: number;
  rotationDeg?: number;
  xPct: number;
  yPct: number;
}

interface DrawStroke {
  points: { x: number; y: number }[];
  color: string;
  size: number;
}

export function PalmBlindStudio() {
  const router = useRouter();

  const [sizeCode, setSizeCode] = useState<
    "A4_DESK" | "WALL_40_60" | "BLIND_80_120" | "CUSTOM"
  >("WALL_40_60");
  const [widthCm, setWidthCm] = useState<number>(40);
  const [heightCm, setHeightCm] = useState<number>(60);

  // Slats, Rail, Finish & Attachments — Start with PURE RAW NATURAL BLIND!
  const [baseColor, setBaseColor] =
    useState<SlatColorOption["code"]>("NATURAL_STRAW");
  const [bandColor, setBandColor] =
    useState<SlatColorOption["code"]>("GOLD_HIGHLIGHT");
  const [bandStyle, setBandStyle] = useState<
    "none" | "center" | "double" | "triple"
  >("none");
  const [woodRail, setWoodRail] = useState<string>(WOOD_RAILS[0].code);
  const [surfaceFinish, setSurfaceFinish] = useState<
    "natural" | "smoked" | "oiled"
  >("natural");
  const [attachments, setAttachments] = useState<string[]>([
    "hemp_rope_hanger",
    "wooden_qr_tag",
  ]);

  // Programmatic geometric weave pattern (`hero-patterns` & `svg-patterns`)
  const [tilingPatternCode, setTilingPatternCode] = useState<string>("NONE");
  const [tilingPatternColor, setTilingPatternColor] = useState<string>("#5C4033");
  const [tilingPatternOpacity, setTilingPatternOpacity] = useState<number>(55);
  const [tilingStrokeWidth, setTilingStrokeWidth] = useState<number>(1.8);

  // Full-Blind Scenic Watercolor Background + Multi-Motif & Text Decor (blank on first entry!)
  const [artworksCatalog, setArtworksCatalog] =
    useState<ScenicArtworkOption[]>(SCENIC_ARTWORKS);
  const [scenicArtworkCode, setScenicArtworkCode] = useState<string>("NONE");
  const [scenicOpacity, setScenicOpacity] = useState<number>(90);
  const [customArtTitle, setCustomArtTitle] = useState("");
  const [customArtDataUrl, setCustomArtDataUrl] = useState<string | null>(null);
  const [customArtExtractBg, setCustomArtExtractBg] = useState(true);
  const [uploadingArt, setUploadingArt] = useState(false);
  const [patternSearchQuery, setPatternSearchQuery] = useState("");
  const [decorMode, setDecorMode] = useState<"charm" | "pattern">("charm");
  const [charmCategory, setCharmCategory] = useState<
    "all" | "tet" | "trungthu" | "hoala" | "hoavan"
  >("all");
  const [studioWorkshops, setStudioWorkshops] = useState<WorkshopCardItem[]>([]);
  const [selectedStudioWorkshopId, setSelectedStudioWorkshopId] = useState<string>("");
  const [assemblyMode, setAssemblyMode] = useState<AssemblyKitMode>("DIY_KIT");
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const [aiChatMessages, setAiChatMessages] = useState<
    Array<{ role: "user" | "assistant"; content: string; imageUrl?: string | null }>
  >([]);
  const [aiChatImageDataUrl, setAiChatImageDataUrl] = useState<string | null>(null);
  const [motifs, setMotifs] = useState<MotifPlacement[]>([]);
  const [selectedMotifId, setSelectedMotifId] = useState<string | null>(null);

  const [textLayer, setTextLayer] = useState<TextLayer>({
    id: "main-text",
    text: "",
    fontId: "charm",
    color: "#9B3528",
    fontSize: 44,
    rotationDeg: 0,
    orientation: "vertical",
    outline: true,
    foamexCut: false,
    hasSealStamp: true,
    xPct: 81,
    yPct: 26,
  });

  // Canvas Interaction Tool Mode (Canva-style Move/Drag/Scale default)
  const [toolMode, setToolMode] = useState<"move" | "draw" | "erase">("move");
  const [selectedLayer, setSelectedLayer] = useState<"motif" | "text" | null>(null);
  const [dragMode, setDragMode] = useState<"move" | "scale">("move");
  const [canvasZoom, setCanvasZoom] = useState<number>(1);
  const [showSketchGrid, setShowSketchGrid] = useState<boolean>(false);
  const [stageWidth, setStageWidth] = useState<number>(540);
  const [brushColor, setBrushColor] = useState("#2D1F16");
  const [brushSize, setBrushSize] = useState(5);
  const [strokes, setStrokes] = useState<DrawStroke[]>([]);
  const activeStrokeRef = useRef<DrawStroke | null>(null);
  const [strokeTick, setStrokeTick] = useState(0);

  // Client-side Photo-to-Stencil
  const [photoImg, setPhotoImg] = useState<HTMLImageElement | null>(null);
  const [stencilThreshold, setStencilThreshold] = useState(135);
  const [stencilInkColor, setStencilInkColor] = useState("#2D1F16");
  const [stencilEnabled, setStencilEnabled] = useState(false);

  // Right sidebar tabs (open directly to Scenic Artwork & Motifs!)
  const [activeTab, setActiveTab] = useState<
    "slats" | "size" | "decor" | "text" | "draw"
  >("decor");
  const [showAiBar, setShowAiBar] = useState(false);
  const [viewMode, setViewMode] = useState<"craft2d" | "inspect3d" | "room3d">(
    "craft2d"
  );
  const [slatPrepPct, setSlatPrepPct] = useState<number>(100);
  const [roomType, setRoomType] = useState<RoomEnvironmentType>("tea_room");
  const [wallColor, setWallColor] = useState<string>("#EFE7D3");
  const [daylightMood, setDaylightMood] = useState<RoomDaylightMood>("morning");
  const [roomCamPreset, setRoomCamPreset] =
    useState<RoomCameraPreset>("overview");
  const [blindPosX, setBlindPosX] = useState<number>(0);
  const [blindPosY, setBlindPosY] = useState<number>(0);
  const [blindScale, setBlindScale] = useState<number>(1);
  const [roomRollProgress, setRoomRollProgress] = useState<number>(0);
  const [explodedTeaching, setExplodedTeaching] = useState<boolean>(false);
  const [snapToInterStitch, setSnapToInterStitch] = useState(true);
  const [dragTarget, setDragTarget] = useState<"motif" | "text" | null>(null);

  // AI Refine, Camera & Save Result
  const [camModalOpen, setCamModalOpen] = useState(false);
  const [cameraMockupUrl, setCameraMockupUrl] = useState<string | null>(null);
  const [renderedPreviewUrl, setRenderedPreviewUrl] = useState<string | null>(
    null
  );
  const [refining, setRefining] = useState(false);
  const [aiNote, setAiNote] = useState<string | null>(null);
  const [geminiPrompt, setGeminiPrompt] = useState("");
  const [geminiBusy, setGeminiBusy] = useState(false);
  const [geminiLogId, setGeminiLogId] = useState<string | null>(null);
  const [geminiVoted, setGeminiVoted] = useState<1 | -1 | null>(null);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageBoxRef = useRef<HTMLDivElement | null>(null);
  const textureImgRef = useRef<HTMLImageElement | null>(null);
  const scenicImgRef = useRef<HTMLImageElement | null>(null);
  const tilingImgRef = useRef<HTMLImageElement | null>(null);
  const motifImgMapRef = useRef<Map<string, HTMLImageElement>>(new Map());
  const wovenCropRef = useRef<{ x: number; y: number; w: number; h: number } | null>(null);
  const selectionBoxRef = useRef<{
    x: number;
    y: number;
    w: number;
    h: number;
    layer: "motif" | "text";
  } | null>(null);
  const isCapturingRef = useRef<boolean>(false);
  const isSurfaceOnlyRef = useRef<boolean>(false);
  const [assetVersion, setAssetVersion] = useState(0);

  const selectedMotif = useMemo(
    () => motifs.find((m) => m.id === selectedMotifId) || motifs[0] || null,
    [motifs, selectedMotifId]
  );

  function applyShowcasePreset(showcase: (typeof HERO_SHOWCASE_PRESETS)[number]) {
    setSizeCode(showcase.sizeCode);
    setWidthCm(showcase.widthCm);
    setHeightCm(showcase.heightCm);
    setBaseColor(showcase.baseColor);
    setBandColor(showcase.bandColor);
    setBandStyle(showcase.bandStyle);
    setWoodRail(showcase.woodRailCode);
    setSlatPrepPct(100);
    setTilingPatternCode("NONE");
    setScenicArtworkCode(showcase.scenicArtworkCode || "NONE");
    setScenicOpacity(90);
    const loadedCharms: MotifPlacement[] = Array.isArray(showcase.decorCharms)
      ? showcase.decorCharms.map((ch) => ({
          id: ch.id,
          code: ch.id,
          svgUrl: ch.svgUrl,
          name: ch.name || "Charm 3D",
          color: "ORIGINAL",
          scalePct: ch.scalePct,
          rotationDeg: ch.rotationDeg || 0,
          xPct: ch.xPct,
          yPct: ch.yPct,
        }))
      : [];
    setMotifs(loadedCharms);
    setSelectedMotifId(loadedCharms[0]?.id || null);
    const isBannerTitle =
      showcase.textStyle === "banner_foamex" ||
      showcase.id === "xuan_sang_tao_trung_hoi";
    setTextLayer((prev) => ({
      ...prev,
      text: showcase.text,
      fontId: showcase.fontId,
      color: showcase.inkColor,
      fontSize: Math.max(26, Math.min(48, Math.round(showcase.widthCm * 0.55))),
      rotationDeg: 0,
      orientation: isBannerTitle ? "horizontal" : "vertical",
      outline: true,
      foamexCut: isBannerTitle,
      hasSealStamp: !isBannerTitle,
      xPct: isBannerTitle ? 50 : 81,
      yPct: isBannerTitle ? 24 : 26,
    }));
    const atts = ["hemp_rope_hanger", "wooden_qr_tag"];
    if (showcase.showTassels) atts.push("bottom_tassels");
    if (showcase.showBrocade) atts.push("brocade_border");
    if (showcase.showChimes) atts.push("bamboo_chimes");
    setAttachments(atts);
  }

  // Read optional ?designId= / ?aiPrompt= / ?size= / ?showcase= query params safely
  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    const designId = sp.get("designId");
    const aiPromptParam = sp.get("aiPrompt");

    if (designId) {
      fetch(`/api/studio/designs?id=${encodeURIComponent(designId)}`)
        .then((r) => r.json())
        .then((j) => {
          if (!j.success || !j.data?.design) return;
          const d = j.data.design;
          const cs = (d.canvasStateJson || {}) as {
            baseColor?: SlatColorOption["code"];
            bandColor?: SlatColorOption["code"];
            bandStyle?: "none" | "center" | "double" | "triple";
            woodRail?: string;
            surfaceFinish?: "natural" | "smoked" | "oiled";
            scenicArtworkCode?: string;
            scenicOpacity?: number;
            tilingPatternCode?: string;
            motifs?: MotifPlacement[];
            textLayers?: TextLayer[];
            strokes?: DrawStroke[];
            attachments?: string[];
            assemblyMode?: AssemblyKitMode;
          };
          if (d.sizeCode) setSizeCode(d.sizeCode);
          if (d.widthCm) setWidthCm(d.widthCm);
          if (d.heightCm) setHeightCm(d.heightCm);
          if (cs.baseColor) setBaseColor(cs.baseColor);
          if (cs.bandColor) setBandColor(cs.bandColor);
          if (cs.bandStyle) setBandStyle(cs.bandStyle);
          if (cs.woodRail) setWoodRail(cs.woodRail);
          if (cs.surfaceFinish) setSurfaceFinish(cs.surfaceFinish);
          if (cs.scenicArtworkCode) setScenicArtworkCode(cs.scenicArtworkCode);
          if (typeof cs.scenicOpacity === "number") setScenicOpacity(cs.scenicOpacity);
          if (cs.tilingPatternCode) setTilingPatternCode(cs.tilingPatternCode);
          if (Array.isArray(cs.motifs)) setMotifs(cs.motifs);
          if (Array.isArray(cs.textLayers) && cs.textLayers[0]) setTextLayer(cs.textLayers[0]);
          if (Array.isArray(cs.strokes)) setStrokes(cs.strokes);
          if (Array.isArray(cs.attachments)) setAttachments(cs.attachments);
          if (cs.assemblyMode === "DIY_KIT" || cs.assemblyMode === "PRE_ASSEMBLED") {
            setAssemblyMode(cs.assemblyMode);
          }
          setSlatPrepPct(100);
          if (aiPromptParam) {
            setShowAiBar(true);
            setGeminiPrompt(aiPromptParam);
          }
        })
        .catch(() => {});
      return;
    }

    const scParam = sp.get("showcase");
    const showcase = HERO_SHOWCASE_PRESETS.find((p) => p.id === scParam);
    if (showcase) {
      applyShowcasePreset(showcase);
      return;
    }

    const sParam = sp.get("size");
    const found = PRESET_SIZES.find((p) => p.code === sParam);
    if (found) {
      setSizeCode(found.code);
      setWidthCm(found.widthCm);
      setHeightCm(found.heightCm);
    }
  }, []);

  const metrics = useMemo(
    () => computeBlindMetrics(widthCm, heightCm),
    [widthCm, heightCm]
  );

  const slatColorsArray = useMemo<SlatColorOption["code"][]>(() => {
    const n = metrics.slatCount;
    const arr: SlatColorOption["code"][] = new Array(n).fill(baseColor);
    if (bandStyle === "center") {
      const start = Math.floor(n * 0.42);
      const end = Math.floor(n * 0.58);
      for (let i = start; i < end; i++) arr[i] = bandColor;
    } else if (bandStyle === "double") {
      const t1 = Math.floor(n * 0.14);
      const t2 = Math.floor(n * 0.22);
      const b1 = Math.floor(n * 0.78);
      const b2 = Math.floor(n * 0.86);
      for (let i = t1; i < t2; i++) arr[i] = bandColor;
      for (let i = b1; i < b2; i++) arr[i] = bandColor;
    } else if (bandStyle === "triple") {
      for (const [f1, f2] of [
        [0.12, 0.18],
        [0.46, 0.54],
        [0.82, 0.88],
      ]) {
        const s = Math.floor(n * f1);
        const e = Math.floor(n * f2);
        for (let i = s; i < e; i++) arr[i] = bandColor;
      }
    }
    return arr;
  }, [metrics.slatCount, baseColor, bandColor, bandStyle]);

  const slatRle = useMemo(() => buildSlatRle(slatColorsArray), [slatColorsArray]);

  const hasStencil = Boolean(
    scenicArtworkCode !== "NONE" ||
      motifs.length > 0 ||
      strokes.length > 0 ||
      (stencilEnabled && photoImg)
  );
  const activeStudioWorkshop = useMemo(
    () => studioWorkshops.find((w) => w.id === selectedStudioWorkshopId) || null,
    [studioWorkshops, selectedStudioWorkshopId]
  );

  const workshopAvailableColors = useMemo(
    () =>
      activeStudioWorkshop?.availableColors &&
      activeStudioWorkshop.availableColors.length > 0
        ? activeStudioWorkshop.availableColors
        : null,
    [activeStudioWorkshop]
  );
  const workshopAvailableSizes = useMemo(
    () =>
      activeStudioWorkshop?.availableSizeCodes &&
      activeStudioWorkshop.availableSizeCodes.length > 0
        ? activeStudioWorkshop.availableSizeCodes
        : null,
    [activeStudioWorkshop]
  );
  const workshopMaxW = activeStudioWorkshop?.maxWidthCm ?? LOOM_LIMITS.maxWidthCm;
  const workshopMaxH = activeStudioWorkshop?.maxHeightCm ?? LOOM_LIMITS.maxHeightCm;

  const workshopConstraintIssues = useMemo(() => {
    if (!activeStudioWorkshop) return [];
    const issues: string[] = [];
    if (
      activeStudioWorkshop.availabilityStatus &&
      activeStudioWorkshop.availabilityStatus !== "ACTIVE"
    ) {
      issues.push(
        WORKSHOP_AVAILABILITY_LABELS[activeStudioWorkshop.availabilityStatus] ||
          "Xưởng tạm ngưng nhận thêm đơn"
      );
    }
    if (
      metrics.widthCm > activeStudioWorkshop.maxWidthCm ||
      metrics.heightCm > activeStudioWorkshop.maxHeightCm
    ) {
      issues.push(
        `Kích thước ${metrics.widthCm}×${metrics.heightCm}cm vượt giới hạn khung (${activeStudioWorkshop.maxWidthCm}×${activeStudioWorkshop.maxHeightCm}cm)`
      );
    }
    if (
      workshopAvailableSizes &&
      !workshopAvailableSizes.includes(sizeCode)
    ) {
      issues.push(`Khổ ${sizeCode} không nằm trong danh sách dệt của xưởng`);
    }
    if (workshopAvailableColors && !workshopAvailableColors.includes(baseColor)) {
      const cName = SLAT_COLORS.find((c) => c.code === baseColor)?.name ?? baseColor;
      issues.push(`Màu nan chính "${cName}" đang tạm hết tại xưởng`);
    }
    if (
      bandStyle !== "none" &&
      workshopAvailableColors &&
      !workshopAvailableColors.includes(bandColor)
    ) {
      const cName = SLAT_COLORS.find((c) => c.code === bandColor)?.name ?? bandColor;
      issues.push(`Màu dải nhấn "${cName}" đang tạm hết tại xưởng`);
    }
    return issues;
  }, [
    activeStudioWorkshop,
    metrics.widthCm,
    metrics.heightCm,
    workshopAvailableSizes,
    sizeCode,
    workshopAvailableColors,
    baseColor,
    bandStyle,
    bandColor,
  ]);

  const matchingAlternativeWorkshop = useMemo(() => {
    return (
      studioWorkshops.find((w) => {
        if (w.id === activeStudioWorkshop?.id) return false;
        if (w.availabilityStatus && w.availabilityStatus !== "ACTIVE") return false;
        if (w.maxWidthCm < metrics.widthCm || w.maxHeightCm < metrics.heightCm) return false;
        if (
          w.availableSizeCodes &&
          w.availableSizeCodes.length > 0 &&
          !w.availableSizeCodes.includes(sizeCode)
        ) {
          return false;
        }
        if (w.availableColors && w.availableColors.length > 0) {
          if (!w.availableColors.includes(baseColor)) return false;
          if (bandStyle !== "none" && !w.availableColors.includes(bandColor)) return false;
        }
        return true;
      }) || null
    );
  }, [
    studioWorkshops,
    activeStudioWorkshop,
    metrics.widthCm,
    metrics.heightCm,
    sizeCode,
    baseColor,
    bandStyle,
    bandColor,
  ]);

  const estimatedPrice = useMemo(() => {
    const baseInput = {
      sizeCode,
      widthCm: metrics.widthCm,
      heightCm: metrics.heightCm,
      hasStencil,
      hasTextDecor: textLayer.text.trim().length > 0,
      usesIndigoSlat:
        baseColor === "INDIGO_HERBAL" ||
        (bandStyle !== "none" && bandColor === "INDIGO_HERBAL"),
      attachments,
      assemblyMode,
    };
    if (activeStudioWorkshop) {
      return estimateWorkshopPrice({
        ...baseInput,
        basePricePerSqm: activeStudioWorkshop.basePricePerSqm,
        stencilSurcharge: activeStudioWorkshop.stencilSurcharge,
      });
    }
    return estimateReferenceCraftPrice(baseInput);
  }, [
    activeStudioWorkshop,
    sizeCode,
    metrics.widthCm,
    metrics.heightCm,
    hasStencil,
    textLayer.text,
    baseColor,
    bandStyle,
    bandColor,
    attachments,
    assemblyMode,
  ]);

  // Load 100% pure stitch-free, rail-free horizontal palm slat texture
  useEffect(() => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      textureImgRef.current = img;
      setAssetVersion((v) => v + 1);
    };
    img.src = "/textures/palm-slats-pure.jpg";
  }, []);

  // Load Studio custom artworks & active workshops with custom pricing rates
  useEffect(() => {
    let active = true;
    fetch("/api/studio/artworks")
      .then((r) => r.json())
      .then((j) => {
        if (active && j?.success && Array.isArray(j.data?.items)) {
          setArtworksCatalog(j.data.items);
        }
      })
      .catch(() => {});
    fetch("/api/workshops?limit=50")
      .then((r) => r.json())
      .then((j) => {
        if (active && j?.success && Array.isArray(j.data?.items)) {
          setStudioWorkshops(j.data.items);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  // Load selected Full-Blind Watercolor Scenic Artwork
  useEffect(() => {
    if (!scenicArtworkCode || scenicArtworkCode === "NONE") {
      scenicImgRef.current = null;
      setAssetVersion((v) => v + 1);
      return;
    }
    const meta = artworksCatalog.find((s) => s.code === scenicArtworkCode);
    if (!meta) {
      scenicImgRef.current = null;
      return;
    }
    let cancelled = false;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (!cancelled) {
        scenicImgRef.current = img;
        setAssetVersion((v) => v + 1);
      }
    };
    img.src = meta.imageUrl;
    return () => {
      cancelled = true;
    };
  }, [scenicArtworkCode, artworksCatalog]);

  // Measure container width dynamically via ResizeObserver so Canvas adapts to mobile/tablet/desktop
  useEffect(() => {
    const el = stageBoxRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.floor(entry.contentRect.width);
        if (w >= 220) {
          setStageWidth(w);
        }
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Load programmatic tiling pattern SVG (`hero-patterns` / `svg-patterns`)
  useEffect(() => {
    if (!tilingPatternCode || tilingPatternCode === "NONE") {
      tilingImgRef.current = null;
      setAssetVersion((v) => v + 1);
      return;
    }
    const def = TILING_PATTERNS.find((p) => p.code === tilingPatternCode);
    if (!def) {
      tilingImgRef.current = null;
      return;
    }
    const url = def.buildSvgDataUrl(
      tilingPatternColor,
      Math.max(0.2, Math.min(1, tilingPatternOpacity / 100)),
      tilingStrokeWidth
    );
    if (!url) {
      tilingImgRef.current = null;
      return;
    }
    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      if (!cancelled) {
        tilingImgRef.current = img;
        setAssetVersion((v) => v + 1);
      }
    };
    img.src = url;
    return () => {
      cancelled = true;
    };
  }, [tilingPatternCode, tilingPatternColor, tilingPatternOpacity, tilingStrokeWidth]);

  // Load and recolor ALL active SVG motifs cleanly via multi-token replacement
  const motifCacheKey = useMemo(
    () => motifs.map((m) => `${m.svgUrl}::${m.color}`).join("|"),
    [motifs]
  );

  useEffect(() => {
    if (motifs.length === 0) return;
    let cancelled = false;
    const uniquePairs = new Map<string, { svgUrl: string; color: string }>();
    for (const m of motifs) {
      const k = `${m.svgUrl}::${m.color}`;
      if (!motifImgMapRef.current.has(k)) {
        uniquePairs.set(k, { svgUrl: m.svgUrl, color: m.color });
      }
    }
    if (uniquePairs.size === 0) return;

    Promise.all(
      Array.from(uniquePairs.entries()).map(async ([k, pair]) => {
        try {
          let imgSrc = pair.svgUrl;
          const isSvgAsset = pair.svgUrl
            .toLowerCase()
            .split("?")[0]
            .endsWith(".svg");
          if (isSvgAsset && pair.color !== "ORIGINAL") {
            const r = await fetch(pair.svgUrl);
            const svgText = await r.text();
            if (cancelled) return;
            const tinted = svgText.replace(
              /(#2D1F16|#000000|#000\b|currentColor)/gi,
              pair.color
            );
            const encoded =
              typeof window !== "undefined"
                ? window.btoa(unescape(encodeURIComponent(tinted)))
                : "";
            imgSrc = `data:image/svg+xml;base64,${encoded}`;
          }
          await new Promise<void>((resolve) => {
            const img = new Image();
            img.crossOrigin = "anonymous";
            img.onload = () => {
              if (!cancelled) {
                motifImgMapRef.current.set(k, img);
              }
              resolve();
            };
            img.onerror = () => resolve();
            img.src = imgSrc;
          });
        } catch {
          // ignore
        }
      })
    ).then(() => {
      if (!cancelled) setAssetVersion((v) => v + 1);
    });

    return () => {
      cancelled = true;
    };
  }, [motifCacheKey, motifs]);

  // Fast Procedural Canvas Draw
  const drawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const aspect = metrics.heightCm / metrics.widthCm;
    const availW = Math.max(260, Math.min(580, stageWidth - 28));
    const canvasW = Math.max(
      260,
      Math.min(availW, Math.round(availW / Math.max(0.75, Math.sqrt(aspect) * 0.85)))
    );
    const canvasH = Math.max(300, Math.min(720, Math.round(canvasW * aspect)));
    if (canvas.width !== canvasW || canvas.height !== canvasH) {
      canvas.width = canvasW;
      canvas.height = canvasH;
    }

    ctx.clearRect(0, 0, canvasW, canvasH);

    const padTop = attachments.includes("hemp_rope_hanger") ? 32 : 10;
    const padBottom =
      attachments.includes("bottom_tassels") ||
      attachments.includes("bamboo_chimes") ||
      attachments.includes("wooden_qr_tag")
        ? 44
        : 12;
    const blindX = 20;
    const blindW = canvasW - 40;
    const blindY = padTop;
    const blindH = canvasH - padTop - padBottom;
    const railH = Math.max(14, Math.round(blindH * 0.045));

    if (attachments.includes("hemp_rope_hanger")) {
      ctx.strokeStyle = "#8B6F47";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(blindX + blindW * 0.25, blindY);
      ctx.lineTo(canvasW / 2, 7);
      ctx.lineTo(blindX + blindW * 0.75, blindY);
      ctx.stroke();
      ctx.fillStyle = "#3D2B1F";
      ctx.beginPath();
      ctx.arc(canvasW / 2, 7, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    const wovenY = blindY + railH;
    const wovenH = blindH - railH * 2;
    wovenCropRef.current = { x: blindX, y: wovenY, w: blindW, h: wovenH };

    // 1. Tile pure horizontal palm slat macro grain cleanly (NO double rails!)
    if (textureImgRef.current) {
      const pattern = ctx.createPattern(textureImgRef.current, "repeat");
      if (pattern) {
        ctx.save();
        ctx.translate(blindX, wovenY);
        ctx.fillStyle = pattern;
        ctx.fillRect(0, 0, blindW, wovenH);
        ctx.restore();
      } else {
        ctx.drawImage(textureImgRef.current, blindX, wovenY, blindW, wovenH);
      }
    } else {
      ctx.fillStyle = "#9AA16D";
      ctx.fillRect(blindX, wovenY, blindW, wovenH);
    }

    // 2. Crisp Herbal Color Bands (tinted faithfully over pure fiber grain)
    const colorLookup = new Map(SLAT_COLORS.map((c) => [c.code, c]));
    const totalSlats = slatColorsArray.length;
    for (const run of slatRle) {
      const y1 = wovenY + ((run.fromSlat - 1) / totalSlats) * wovenH;
      const h = (run.count / totalSlats) * wovenH;
      const meta = colorLookup.get(run.colorCode);
      const hex = meta ? meta.hex : run.hex;
      ctx.save();
      ctx.globalCompositeOperation = "color";
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = hex;
      ctx.fillRect(blindX, y1, blindW, h + 0.6);
      ctx.globalCompositeOperation = "multiply";
      ctx.globalAlpha =
        run.colorCode === "INDIGO_HERBAL"
          ? 0.58
          : run.colorCode === "RED_CEDAR_PAINTED"
            ? 0.48
            : 0.25;
      ctx.fillRect(blindX, y1, blindW, h + 0.6);
      ctx.restore();
    }

    // Raw rustic fiber weathering pass if user adjusts "Chuốt sạch phôi cọ" < 100%
    if (slatPrepPct < 100) {
      ctx.save();
      ctx.fillStyle = `rgba(92, 68, 42, ${((100 - slatPrepPct) / 100) * 0.36})`;
      ctx.fillRect(blindX, wovenY, blindW, wovenH);
      ctx.restore();
    }

    if (surfaceFinish === "smoked") {
      ctx.fillStyle = "rgba(61, 43, 31, 0.22)";
      ctx.fillRect(blindX, wovenY, blindW, wovenH);
    } else if (surfaceFinish === "oiled") {
      const grad = ctx.createLinearGradient(blindX, wovenY, blindX + blindW, wovenY);
      grad.addColorStop(0, "rgba(255,255,255,0.02)");
      grad.addColorStop(0.45, "rgba(255,248,220,0.18)");
      grad.addColorStop(1, "rgba(255,255,255,0.02)");
      ctx.fillStyle = grad;
      ctx.fillRect(blindX, wovenY, blindW, wovenH);
    }

    // 3. Full-Blind Watercolor Scenic Artwork (blended directly into palm fibers via multiply!)
    if (scenicArtworkCode !== "NONE" && scenicImgRef.current) {
      const sImg = scenicImgRef.current;
      const imgRatio = sImg.width / Math.max(1, sImg.height);
      const boxRatio = blindW / Math.max(1, wovenH);
      let drawW = blindW;
      let drawH = wovenH;
      let dx = blindX;
      let dy = wovenY;
      if (imgRatio > boxRatio) {
        drawH = wovenH;
        drawW = wovenH * imgRatio;
        dx = blindX + (blindW - drawW) / 2;
      } else {
        drawW = blindW;
        drawH = blindW / imgRatio;
        dy = wovenY + (wovenH - drawH) / 2;
      }
      ctx.save();
      ctx.beginPath();
      ctx.rect(blindX, wovenY, blindW, wovenH);
      ctx.clip();
      ctx.globalCompositeOperation = "multiply";
      ctx.globalAlpha = Math.max(0.15, Math.min(1, scenicOpacity / 100));
      ctx.drawImage(sImg, dx, dy, drawW, drawH);
      ctx.restore();
    }

    // 3.5 Programmatic Tiling Pattern (`hero-patterns` / `svg-patterns`)
    if (tilingPatternCode !== "NONE" && tilingImgRef.current) {
      const pat = ctx.createPattern(tilingImgRef.current, "repeat");
      if (pat) {
        ctx.save();
        ctx.globalCompositeOperation = "multiply";
        ctx.globalAlpha = Math.max(0.15, Math.min(1, tilingPatternOpacity / 100));
        ctx.fillStyle = pat;
        ctx.fillRect(blindX, wovenY, blindW, wovenH);
        ctx.restore();
      }
    }

    // 3.6 Subtle horizontal slat division grooves matching aspect density
    const visualSlatStep = Math.max(3.2, wovenH / Math.min(totalSlats, 150));
    ctx.strokeStyle = "rgba(45, 31, 22, 0.22)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let y = wovenY; y <= wovenY + wovenH; y += visualSlatStep) {
      ctx.moveTo(blindX, y);
      ctx.lineTo(blindX + blindW, y);
    }
    ctx.stroke();

    // 4. Client Photo Stencil
    if (stencilEnabled && photoImg) {
      const off = document.createElement("canvas");
      const sw = 240;
      const sh = Math.round((sw * photoImg.height) / photoImg.width);
      off.width = sw;
      off.height = sh;
      const octx = off.getContext("2d");
      if (octx) {
        octx.drawImage(photoImg, 0, 0, sw, sh);
        const imgData = octx.getImageData(0, 0, sw, sh);
        const d = imgData.data;
        const rInk = parseInt(stencilInkColor.slice(1, 3), 16);
        const gInk = parseInt(stencilInkColor.slice(3, 5), 16);
        const bInk = parseInt(stencilInkColor.slice(5, 7), 16);

        for (let i = 0; i < d.length; i += 4) {
          const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
          if (lum < stencilThreshold && d[i + 3] > 60) {
            d[i] = rInk;
            d[i + 1] = gInk;
            d[i + 2] = bInk;
            d[i + 3] = 220;
          } else {
            d[i + 3] = 0;
          }
        }
        octx.putImageData(imgData, 0, 0);
        const drawW = blindW * 0.62;
        const drawH = (drawW * sh) / sw;
        ctx.drawImage(
          off,
          blindX + (blindW - drawW) / 2,
          wovenY + (wovenH - drawH) / 2,
          drawW,
          drawH
        );
      }
    }

    // 5. Render Physical 3D Relief Charms vs Flat Painted Ink Patterns
    // (Skip 3D physical charms when capturing pure woven surface texture for Three.js)
    for (const m of motifs) {
      const mImg = motifImgMapRef.current.get(`${m.svgUrl}::${m.color}`);
      if (!mImg) continue;
      const isPhysicalCharm =
        m.svgUrl.startsWith("/assets/charms/") || m.color === "ORIGINAL";
      if (isSurfaceOnlyRef.current && isPhysicalCharm) continue;
      const mw = (m.scalePct / 100) * blindW;
      const mh = (mw * mImg.height) / Math.max(1, mImg.width);
      const cx = blindX + (m.xPct / 100) * blindW;
      const cy = wovenY + (m.yPct / 100) * wovenH;
      ctx.save();
      ctx.translate(cx, cy);
      if (m.rotationDeg) {
        ctx.rotate((m.rotationDeg * Math.PI) / 180);
      }
      if (isPhysicalCharm) {
        // Cast shadow onto horizontal slats
        ctx.save();
        ctx.globalAlpha = 0.34;
        ctx.shadowColor = "rgba(20, 14, 10, 0.65)";
        ctx.shadowBlur = 12;
        ctx.shadowOffsetX = 6;
        ctx.shadowOffsetY = 8;
        ctx.drawImage(mImg, -mw / 2, -mh / 2, mw, mh);
        ctx.restore();

        // Physical 3D side-thickness backing rim (wood/foam core edge)
        ctx.save();
        ctx.globalAlpha = 0.55;
        ctx.filter = "brightness(0.45) sepia(0.55)";
        ctx.drawImage(mImg, -mw / 2 + 3.2, -mh / 2 + 4.2, mw, mh);
        ctx.drawImage(mImg, -mw / 2 + 1.6, -mh / 2 + 2.1, mw, mh);
        ctx.restore();

        ctx.globalAlpha = 1;
        ctx.drawImage(mImg, -mw / 2, -mh / 2, mw, mh);
      } else {
        ctx.globalAlpha = 0.88;
        ctx.drawImage(mImg, -mw / 2, -mh / 2, mw, mh);
      }
      ctx.restore();
    }

    // 6. Freehand Brush Strokes
    const allStrokes = activeStrokeRef.current
      ? [...strokes, activeStrokeRef.current]
      : strokes;
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (const st of allStrokes) {
      if (st.points.length < 2) continue;
      ctx.strokeStyle = st.color;
      ctx.lineWidth = st.size;
      ctx.beginPath();
      ctx.moveTo(
        blindX + st.points[0].x * blindW,
        wovenY + st.points[0].y * wovenH
      );
      for (let i = 1; i < st.points.length; i++) {
        ctx.lineTo(
          blindX + st.points[i].x * blindW,
          wovenY + st.points[i].y * wovenH
        );
      }
      ctx.stroke();
    }
    ctx.restore();

    // 7. Calligraphy & 3D Raised Foamex Text + Seal Stamp
    if (!isSurfaceOnlyRef.current && textLayer.text.trim()) {
      const fontMeta =
        FONT_STYLES.find((f) => f.id === textLayer.fontId) || FONT_STYLES[0];
      const tx = blindX + (textLayer.xPct / 100) * blindW;
      const ty = wovenY + (textLayer.yPct / 100) * wovenH;
      const isFoamex = Boolean(textLayer.foamexCut);

      ctx.save();
      ctx.translate(tx, ty);
      if (textLayer.rotationDeg) {
        ctx.rotate((textLayer.rotationDeg * Math.PI) / 180);
      }
      ctx.font = `${textLayer.fontId === "bevietnam" || isFoamex ? "800" : "700"} ${textLayer.fontSize}px ${fontMeta.cssFamily}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      const draw3DWord = (word: string, yPos: number) => {
        draw3DRaisedTextLine(ctx, word, 0, yPos, textLayer.fontSize, {
          fillHex: isFoamex ? "#FFD629" : textLayer.color,
          outlineHex: isFoamex ? textLayer.color || "#D61A16" : undefined,
          foamexCut: isFoamex,
          withBackingOutline: textLayer.outline,
        });
      };

      if (textLayer.orientation === "vertical") {
        const words = textLayer.text.trim().split(/\s+/).filter(Boolean);
        const step = textLayer.fontSize * 1.12;
        const startY = -((words.length - 1) * step) / 2;
        words.forEach((word, idx) => {
          draw3DWord(word, startY + idx * step);
        });
      } else {
        const lines = textLayer.text
          .split(/\r?\n/)
          .map((l) => l.trim())
          .filter(Boolean);
        const step = textLayer.fontSize * 1.24;
        const startY = -((lines.length - 1) * step) / 2;
        lines.forEach((line, idx) => {
          draw3DWord(line, startY + idx * step);
        });
      }
      ctx.restore();

      if (textLayer.hasSealStamp) {
        ctx.save();
        ctx.fillStyle = "#8B261D";
        ctx.fillRect(blindX + blindW - 64, wovenY + wovenH - 34, 50, 20);
        ctx.strokeStyle = "#F6F1E3";
        ctx.lineWidth = 1;
        ctx.strokeRect(blindX + blindW - 62, wovenY + wovenH - 32, 46, 16);
        ctx.fillStyle = "#F6F1E3";
        ctx.font = "700 8px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("ĐỒNG THỊNH", blindX + blindW - 39, wovenY + wovenH - 24);
        ctx.restore();
      }
    }

    // 8. Real Dynamic Vertical Cotton Stitch Columns (#F4F1EA) ALWAYS ON TOP
    const cols = metrics.stitchCols;
    for (let c = 1; c <= cols; c++) {
      const sx = blindX + (c / (cols + 1)) * blindW;
      ctx.fillStyle = "rgba(61, 43, 31, 0.25)";
      ctx.fillRect(sx - 2.2, wovenY, 4.4, wovenH);
      ctx.fillStyle = "#F4F1EA";
      ctx.fillRect(sx - 1.3, wovenY, 2.6, wovenH);
    }

    // 9. Brocade side borders
    if (attachments.includes("brocade_border")) {
      const bw = 12;
      ctx.fillStyle = "#8B261D";
      ctx.fillRect(blindX, wovenY, bw, wovenH);
      ctx.fillRect(blindX + blindW - bw, wovenY, bw, wovenH);
      ctx.fillStyle = "#D6C38B";
      for (let y = wovenY + 6; y < wovenY + wovenH - 6; y += 16) {
        ctx.beginPath();
        ctx.moveTo(blindX + bw / 2, y);
        ctx.lineTo(blindX + bw - 2, y + 6);
        ctx.lineTo(blindX + bw / 2, y + 12);
        ctx.lineTo(blindX + 2, y + 6);
        ctx.closePath();
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(blindX + blindW - bw / 2, y);
        ctx.lineTo(blindX + blindW - 2, y + 6);
        ctx.lineTo(blindX + blindW - bw / 2, y + 12);
        ctx.lineTo(blindX + blindW - bw + 2, y + 6);
        ctx.closePath();
        ctx.fill();
      }
    }

    // 10. Top & Bottom Wood Clamp Rails
    const railMeta = WOOD_RAILS.find((r) => r.code === woodRail) || WOOD_RAILS[0];
    for (const ry of [blindY, blindY + blindH - railH]) {
      ctx.fillStyle = railMeta.hex;
      ctx.fillRect(blindX - 4, ry, blindW + 8, railH);
      ctx.strokeStyle = railMeta.grainHex;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(blindX - 4, ry, blindW + 8, railH);
    }

    // 11. Bottom Physical Attachments
    const bottomEdge = blindY + blindH;
    if (attachments.includes("bottom_tassels")) {
      ctx.strokeStyle = "#8B261D";
      ctx.lineWidth = 3;
      for (let tx = blindX + 24; tx <= blindX + blindW - 24; tx += 42) {
        ctx.beginPath();
        ctx.moveTo(tx, bottomEdge);
        ctx.lineTo(tx, bottomEdge + 24);
        ctx.stroke();
        ctx.fillStyle = "#D6C38B";
        ctx.beginPath();
        ctx.arc(tx, bottomEdge + 4, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    if (attachments.includes("bamboo_chimes")) {
      for (const cx of [blindX + 16, blindX + blindW - 16]) {
        ctx.strokeStyle = "#6B5344";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx, bottomEdge);
        ctx.lineTo(cx, bottomEdge + 10);
        ctx.stroke();
        ctx.fillStyle = "#D6C38B";
        ctx.fillRect(cx - 5, bottomEdge + 10, 10, 22);
        ctx.strokeRect(cx - 5, bottomEdge + 10, 10, 22);
      }
    }
    if (attachments.includes("wooden_qr_tag")) {
      const tx = blindX + blindW - 58;
      ctx.fillStyle = "#D6C38B";
      ctx.fillRect(tx, bottomEdge + 5, 46, 20);
      ctx.strokeStyle = "#3D2B1F";
      ctx.lineWidth = 1.2;
      ctx.strokeRect(tx, bottomEdge + 5, 46, 20);
      ctx.fillStyle = "#3D2B1F";
      ctx.font = "700 8px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("QR DI SẢN", tx + 23, bottomEdge + 18);
    }
    // 12. Canva-style Selection Bounding Frame & Corner Scale Handle (interactive mode only)
    selectionBoxRef.current = null;
    if (!isCapturingRef.current && viewMode === "craft2d" && toolMode === "move") {
      if (selectedLayer === "motif" && selectedMotif) {
        const mImg = motifImgMapRef.current.get(`${selectedMotif.svgUrl}::${selectedMotif.color}`);
        const mw = (selectedMotif.scalePct / 100) * blindW;
        const mh = mImg ? (mw * mImg.height) / Math.max(1, mImg.width) : mw;
        const cx = blindX + (selectedMotif.xPct / 100) * blindW;
        const cy = wovenY + (selectedMotif.yPct / 100) * wovenH;
        selectionBoxRef.current = {
          x: cx - mw / 2,
          y: cy - mh / 2,
          w: mw,
          h: mh,
          layer: "motif",
        };
      } else if (selectedLayer === "text" && textLayer.text.trim()) {
        const tx = blindX + (textLayer.xPct / 100) * blindW;
        const ty = wovenY + (textLayer.yPct / 100) * wovenH;
        const words = textLayer.text.trim().split(/\s+/).filter(Boolean);
        const bw =
          textLayer.orientation === "vertical"
            ? Math.max(54, textLayer.fontSize * 2.2)
            : Math.max(76, textLayer.text.length * textLayer.fontSize * 0.56);
        const bh =
          textLayer.orientation === "vertical"
            ? Math.max(58, words.length * textLayer.fontSize * 1.15)
            : Math.max(44, textLayer.fontSize * 1.4);
        selectionBoxRef.current = {
          x: tx - bw / 2,
          y: ty - bh / 2,
          w: bw,
          h: bh,
          layer: "text",
        };
      }

      if (selectionBoxRef.current) {
        const sb = selectionBoxRef.current;
        ctx.save();
        ctx.strokeStyle = "#9B3528";
        ctx.lineWidth = 1.6;
        ctx.setLineDash([5, 4]);
        ctx.strokeRect(sb.x, sb.y, sb.w, sb.h);
        ctx.setLineDash([]);
        for (const [hx, hy] of [
          [sb.x, sb.y],
          [sb.x + sb.w, sb.y],
          [sb.x, sb.y + sb.h],
          [sb.x + sb.w, sb.y + sb.h],
        ]) {
          ctx.fillStyle = "#F6F1E3";
          ctx.fillRect(hx - 5, hy - 5, 10, 10);
          ctx.strokeRect(hx - 5, hy - 5, 10, 10);
        }
        ctx.restore();
      }
    }
  }, [
    metrics,
    stageWidth,
    slatColorsArray,
    slatRle,
    woodRail,
    surfaceFinish,
    slatPrepPct,
    attachments,
    scenicArtworkCode,
    scenicOpacity,
    tilingPatternCode,
    tilingPatternOpacity,
    motifs,
    textLayer,
    strokes,
    photoImg,
    stencilEnabled,
    stencilThreshold,
    stencilInkColor,
    viewMode,
    toolMode,
    selectedLayer,
    selectedMotif,
  ]);

  // Capture FULL blind PNG for 2D download / result page / live camera modal (without UI handles)
  const capturePreviewUrl = useCallback((): string | null => {
    const src = canvasRef.current;
    if (!src) return null;
    isCapturingRef.current = true;
    drawCanvas();
    const url = src.toDataURL("image/png");
    isCapturingRef.current = false;
    drawCanvas();
    return url;
  }, [drawCanvas]);

  // Capture PURE WOVEN FACE (surfaceOnly = true strips 3D charms/text so Three.js owns them without ghosting)
  const captureWovenTextureUrl = useCallback(
    (surfaceOnly = true): string | null => {
      const src = canvasRef.current;
      const crop = wovenCropRef.current;
      if (!src) return null;
      isCapturingRef.current = true;
      isSurfaceOnlyRef.current = surfaceOnly;
      drawCanvas();
      let url: string;
      if (!crop || crop.w <= 10 || crop.h <= 10) {
        url = src.toDataURL("image/png");
      } else {
        const out = document.createElement("canvas");
        out.width = Math.round(crop.w * 1.5);
        out.height = Math.round(crop.h * 1.5);
        const octx = out.getContext("2d");
        if (!octx) {
          url = src.toDataURL("image/png");
        } else {
          octx.drawImage(src, crop.x, crop.y, crop.w, crop.h, 0, 0, out.width, out.height);
          url = out.toDataURL("image/png");
        }
      }
      isSurfaceOnlyRef.current = false;
      isCapturingRef.current = false;
      drawCanvas();
      return url;
    },
    [drawCanvas]
  );

  useEffect(() => {
    void strokeTick;
    void assetVersion;
    drawCanvas();
    if (viewMode === "inspect3d" || viewMode === "room3d") {
      const woven = captureWovenTextureUrl(true);
      if (woven) setRenderedPreviewUrl(woven);
    }
  }, [drawCanvas, strokeTick, assetVersion, viewMode, captureWovenTextureUrl]);

  // Re-draw Canvas once web fonts (Charm, Newsreader, Playfair, Be Vietnam Pro) finish loading
  useEffect(() => {
    if (typeof document === "undefined" || !document.fonts) return;
    let active = true;
    void document.fonts.ready.then(() => {
      if (active) setAssetVersion((v) => v + 1);
    });
    return () => {
      active = false;
    };
  }, []);

  function getNormalizedCoords(e: React.PointerEvent<HTMLCanvasElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const xPx = ((e.clientX - rect.left) / rect.width) * e.currentTarget.width;
    const yPx = ((e.clientY - rect.top) / rect.height) * e.currentTarget.height;
    const xPct = Math.max(
      6,
      Math.min(94, ((e.clientX - rect.left) / rect.width) * 100)
    );
    const yPct = Math.max(
      8,
      Math.min(90, ((e.clientY - rect.top) / rect.height) * 100)
    );
    return { xPct, yPct, xPx, yPx, nx: xPct / 100, ny: yPct / 100 };
  }

  function snapXIfRequested(xPct: number): number {
    if (!snapToInterStitch) return xPct;
    const cols = metrics.stitchCols;
    for (let i = 0; i <= cols; i++) {
      const center = ((i + 0.5) / (cols + 1)) * 100;
      if (Math.abs(center - xPct) < 6) return Math.round(center);
    }
    return xPct;
  }

  function handlePointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    const { xPct, yPct, xPx, yPx, nx, ny } = getNormalizedCoords(e);

    if (toolMode === "draw") {
      activeStrokeRef.current = {
        points: [{ x: nx, y: ny }],
        color: brushColor,
        size: brushSize,
      };
      drawCanvas();
      return;
    }

    if (toolMode === "erase") {
      setStrokes((prev) =>
        prev.filter(
          (st) =>
            !st.points.some((pt) => Math.hypot(pt.x - nx, pt.y - ny) < 0.06)
        )
      );
      return;
    }

    // Check if user grabbed one of the 4 Canva corner scale handles
    const sb = selectionBoxRef.current;
    if (sb) {
      const nearCorner = [
        [sb.x, sb.y],
        [sb.x + sb.w, sb.y],
        [sb.x, sb.y + sb.h],
        [sb.x + sb.w, sb.y + sb.h],
      ].some(([hx, hy]) => Math.hypot(xPx - hx, yPx - hy) <= 18);
      if (nearCorner) {
        setDragMode("scale");
        setDragTarget(sb.layer);
        return;
      }
    }

    setDragMode("move");
    const distText = textLayer.text.trim()
      ? Math.hypot(xPct - textLayer.xPct, yPct - textLayer.yPct)
      : 999;

    let closestMotif: MotifPlacement | null = null;
    let closestMotifDist = 999;
    for (const m of motifs) {
      const d = Math.hypot(xPct - m.xPct, yPct - m.yPct);
      if (d < closestMotifDist) {
        closestMotifDist = d;
        closestMotif = m;
      }
    }

    if (closestMotif && closestMotifDist <= 28 && closestMotifDist <= distText) {
      setSelectedMotifId(closestMotif.id);
      setSelectedLayer("motif");
      setDragTarget("motif");
    } else if (textLayer.text.trim() && distText <= 28) {
      setSelectedLayer("text");
      setDragTarget("text");
    } else {
      setSelectedLayer(null);
      setDragTarget(null);
    }
  }

  function handlePointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    const { xPct, yPct, xPx, yPx, nx, ny } = getNormalizedCoords(e);
    if (toolMode === "draw" && activeStrokeRef.current) {
      activeStrokeRef.current.points.push({ x: nx, y: ny });
      drawCanvas();
      return;
    }
    if (toolMode === "erase" && e.buttons === 1) {
      setStrokes((prev) =>
        prev.filter(
          (st) =>
            !st.points.some((pt) => Math.hypot(pt.x - nx, pt.y - ny) < 0.06)
        )
      );
      return;
    }
    if (!dragTarget) return;

    if (dragMode === "scale") {
      const crop = wovenCropRef.current;
      if (!crop) return;
      if (dragTarget === "motif" && selectedMotif) {
        const cx = crop.x + (selectedMotif.xPct / 100) * crop.w;
        const cy = crop.y + (selectedMotif.yPct / 100) * crop.h;
        const distRatio = (Math.hypot(xPx - cx, yPx - cy) * 2) / Math.max(1, crop.w);
        const newScale = Math.max(18, Math.min(130, Math.round(distRatio * 100)));
        const targetId = selectedMotif.id;
        setMotifs((prev) =>
          prev.map((m) => (m.id === targetId ? { ...m, scalePct: newScale } : m))
        );
      } else if (dragTarget === "text") {
        const cx = crop.x + (textLayer.xPct / 100) * crop.w;
        const cy = crop.y + (textLayer.yPct / 100) * crop.h;
        const dist = Math.hypot(xPx - cx, yPx - cy);
        const newSize = Math.max(18, Math.min(96, Math.round(dist * 0.72)));
        setTextLayer((prev) => ({ ...prev, fontSize: newSize }));
      }
      return;
    }

    const snappedX = snapXIfRequested(xPct);
    if (dragTarget === "text") {
      setTextLayer((prev) => ({ ...prev, xPct: snappedX, yPct }));
    } else if (dragTarget === "motif" && selectedMotif) {
      const targetId = selectedMotif.id;
      setMotifs((prev) =>
        prev.map((m) =>
          m.id === targetId ? { ...m, xPct: snappedX, yPct } : m
        )
      );
    }
  }

  function handlePointerUp(e: React.PointerEvent<HTMLCanvasElement>) {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    if (toolMode === "draw" && activeStrokeRef.current) {
      const done = activeStrokeRef.current;
      activeStrokeRef.current = null;
      if (done.points.length >= 2) {
        setStrokes((prev) => [...prev.slice(-29), done]);
      }
      setStrokeTick((t) => t + 1);
    }
    setDragTarget(null);
  }

  function applyRecommendationPreset(rec: {
    sizeCode?: "A4_DESK" | "WALL_40_60" | "BLIND_80_120";
    widthCm?: number;
    heightCm?: number;
    baseColor?: SlatColorOption["code"];
    bandColor?: SlatColorOption["code"];
    bandStyle?: "none" | "center" | "double";
    woodRail?: string;
    scenicArtworkCode?: string | null;
    scenicOpacity?: number;
    motifCode?: string | null;
    motifColor?: string;
    text?: string;
    fontId?: "charm" | "dancing" | "playfair" | "cormorant" | "bevietnam";
    inkColor?: string;
    attachments?: string[];
  }) {
    const targetWidth = rec.widthCm || widthCm;
    if (rec.sizeCode) setSizeCode(rec.sizeCode);
    if (rec.widthCm) setWidthCm(rec.widthCm);
    if (rec.heightCm) setHeightCm(rec.heightCm);
    if (rec.baseColor) setBaseColor(rec.baseColor);
    if (rec.bandColor) setBandColor(rec.bandColor);
    if (rec.woodRail) setWoodRail(rec.woodRail);

    // Ensure clean polished slats so artwork & text render vividly
    setSlatPrepPct(100);
    setSurfaceFinish("oiled");

    const hasScenic = Boolean(rec.scenicArtworkCode && rec.scenicArtworkCode !== "NONE");
    if (hasScenic && rec.scenicArtworkCode) {
      setScenicArtworkCode(rec.scenicArtworkCode);
      setScenicOpacity(
        typeof rec.scenicOpacity === "number"
          ? Math.round(rec.scenicOpacity * 100)
          : 90
      );
      setTilingPatternCode("NONE");
      setBandStyle("none");
    } else {
      setScenicArtworkCode("NONE");
      setTilingPatternCode("TRE_TRUC");
      setBandStyle(rec.bandStyle || "double");
    }

    const mMeta = rec.motifCode ? MOTIFS.find((m) => m.code === rec.motifCode) : null;
    if (mMeta) {
      const newId = `motif-ai-${Date.now()}`;
      setMotifs([
        {
          id: newId,
          code: mMeta.code,
          svgUrl: mMeta.svgUrl,
          name: mMeta.name,
          color: rec.motifColor || "#2D1F16",
          scalePct: hasScenic ? 32 : 46,
          rotationDeg: 0,
          xPct: hasScenic ? 20 : 50,
          yPct: hasScenic ? 80 : 42,
        },
      ]);
      setSelectedMotifId(newId);
      setSelectedLayer("motif");
    } else {
      setMotifs([]);
    }

    const nextText = rec.text ?? textLayer.text;
    const isShortPhrase = nextText.trim().length > 0 && nextText.trim().length <= 14;
    const useVertical = hasScenic && isShortPhrase;
    setTextLayer((prev) => ({
      ...prev,
      text: nextText,
      fontId: rec.fontId ?? prev.fontId,
      color: rec.inkColor ?? prev.color,
      fontSize: Math.max(26, Math.min(54, Math.round(targetWidth * 0.65))),
      rotationDeg: 0,
      orientation: useVertical ? "vertical" : "horizontal",
      outline: true,
      hasSealStamp: true,
      xPct: useVertical ? 82 : 50,
      yPct: useVertical ? 26 : hasScenic ? 16 : mMeta ? 78 : 50,
    }));
    if (Array.isArray(rec.attachments)) setAttachments(rec.attachments);
  }

  async function handleGeminiRecommend(customPrompt?: string) {
    const promptToUse = (customPrompt ?? geminiPrompt).trim();
    if (promptToUse.length < 2) {
      setErrorMsg("Hãy nhập ngắn gọn không gian treo mành (VD: Phòng trà yên tĩnh).");
      return;
    }
    setGeminiBusy(true);
    setErrorMsg(null);
    setAiNote(null);
    setGeminiVoted(null);

    const nextMessages = [
      ...aiChatMessages,
      { role: "user" as const, content: promptToUse, imageUrl: aiChatImageDataUrl },
    ];
    setAiChatMessages(nextMessages);
    setGeminiPrompt("");

    try {
      const r = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextMessages.map((m) => ({ role: m.role, content: m.content })),
          imageBase64: aiChatImageDataUrl,
          widthCm: metrics.widthCm,
          heightCm: metrics.heightCm,
        }),
      });
      const j = await r.json();
      if (!j.success) {
        setErrorMsg(j.error?.message || "Chưa gọi được Cố vấn Thiết kế, vui lòng thử lại.");
        return;
      }
      const replyText = j.data.reply || j.data.recommendation?.rationale || "Đã tạo gợi ý mẫu mành.";
      setAiChatMessages((prev) => [
        ...prev,
        { role: "assistant", content: replyText },
      ]);
      setAiChatImageDataUrl(null);
      if (j.data.logId) setGeminiLogId(j.data.logId);
      if (j.data.recommendation) {
        applyRecommendationPreset(j.data.recommendation);
        setAiNote(j.data.recommendation.rationale || replyText);
      }
      if (j.data.customSvg?.dataUrl) {
        const newId = `ai-svg-${Date.now()}`;
        setSlatPrepPct(100);
        setScenicArtworkCode("NONE");
        setBandStyle("double");
        setMotifs([
          {
            id: newId,
            code: "AI_GENERATED_SVG",
            svgUrl: j.data.customSvg.dataUrl,
            name: j.data.customSvg.title || "Hình AI sáng tạo",
            color: "#2D1F16",
            scalePct: 56,
            rotationDeg: 0,
            xPct: 50,
            yPct: 43,
          },
        ]);
        setSelectedMotifId(newId);
        setSelectedLayer("motif");
        setTextLayer((p) => ({
          ...p,
          xPct: 50,
          yPct: 79,
          orientation: "horizontal",
          outline: true,
          hasSealStamp: true,
        }));
        setAiNote(
          `AI đã vẽ hình mới "${j.data.customSvg.title}" và tự xếp bố cục lên mặt mành! Bạn có thể kéo, chỉnh cỡ hoặc kêu AI sửa tiếp.`
        );
      }
    } catch {
      setErrorMsg("Chưa kết nối được Cố vấn Thiết kế, vui lòng thử lại.");
    } finally {
      setGeminiBusy(false);
    }
  }

  async function handleAiDrawCustomSvg() {
    const promptToUse = geminiPrompt.trim();
    if (promptToUse.length < 2) {
      setErrorMsg("Hãy nhập hình bạn muốn AI vẽ mới (VD: Cá chép hoa sen, Chùa Một Cột...).");
      return;
    }
    setGeminiBusy(true);
    setErrorMsg(null);
    setAiNote(null);
    try {
      const r = await fetch("/api/ai/generate-svg", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: promptToUse }),
      });
      const j = await r.json();
      if (!j.success || !j.data?.dataUrl) {
        setErrorMsg(j.error?.message || "AI chưa vẽ được hình mới.");
        return;
      }
      const newId = `ai-svg-${Date.now()}`;
      setSlatPrepPct(100);
      setScenicArtworkCode("NONE");
      setMotifs((prev) => [
        ...prev.slice(-2),
        {
          id: newId,
          code: "AI_GENERATED_SVG",
          svgUrl: j.data.dataUrl,
          name: j.data.title || promptToUse.slice(0, 28),
          color: "#2D1F16",
          scalePct: 54,
          rotationDeg: 0,
          xPct: 50,
          yPct: 44,
        },
      ]);
      setSelectedMotifId(newId);
      setSelectedLayer("motif");
      setAiChatMessages((prev) => [
        ...prev,
        { role: "user", content: `Gợi ý mẫu trang trí: ${promptToUse}` },
        {
          role: "assistant",
          content: `Đã tạo mẫu trang trí "${j.data.title}" và đặt lên tấm mành! Bạn có thể kéo chỉnh vị trí, phóng to/nhỏ hoặc bấm "Xếp đẹp" để cân chữ.`,
        },
      ]);
      setGeminiPrompt("");
      setAiNote(`Đã tạo mẫu trang trí "${j.data.title}" và đặt lên tấm mành cọ.`);
    } catch {
      setErrorMsg("Kết nối tới trợ lý thiết kế đang gián đoạn, bạn vui lòng thử lại sau ít phút.");
    } finally {
      setGeminiBusy(false);
    }
  }

  async function handleGeminiVote(score: 1 | -1) {
    if (!geminiLogId) return;
    setGeminiVoted(score);
    await fetch("/api/ai/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        logId: geminiLogId,
        score,
        appliedToStudio: score > 0,
      }),
    }).catch(() => {});
  }

  async function handleAiRefine() {
    setRefining(true);
    setErrorMsg(null);
    setAiNote(null);
    try {
      const r = await fetch("/api/studio/ai-refine", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          widthCm: metrics.widthCm,
          heightCm: metrics.heightCm,
          scenicArtworkCode,
          motifs,
          strokes,
          textLayer,
          baseColor,
          hasMotif: motifs.length > 0,
        }),
      });
      const j = await r.json();
      if (!j.success) {
        setErrorMsg(j.error?.message || "Không thể tinh chỉnh.");
      } else {
        setSlatPrepPct(100);
        setStrokes(j.data.refinedStrokes);
        if (Array.isArray(j.data.refinedMotifs)) setMotifs(j.data.refinedMotifs);
        setTextLayer(j.data.refinedTextLayer);
        setBandStyle(j.data.recommendedBandStyle);
        setBandColor(j.data.recommendedBandColor);
        if (typeof j.data.recommendedScenicOpacity === "number") {
          setScenicOpacity(j.data.recommendedScenicOpacity);
        }
        setAiNote(j.data.summaryNote);
      }
    } catch {
      setErrorMsg("Chưa thể căn chỉnh bố cục lúc này, bạn vui lòng thử lại.");
    } finally {
      setRefining(false);
    }
  }

  async function handleSaveAndViewResult() {
    const previewUrl = capturePreviewUrl();
    if (!previewUrl) return;
    setSaving(true);
    setErrorMsg(null);

    try {
      const resDesign = await fetch("/api/studio/designs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sizeCode,
          widthCm: metrics.widthCm,
          heightCm: metrics.heightCm,
          hasStencil,
          slatColors: slatColorsArray,
          canvasStateJson: {
            baseColor,
            bandColor,
            bandStyle,
            woodRail,
            surfaceFinish,
            attachments,
            assemblyMode,
            scenicArtworkCode,
            scenicOpacity,
            motif: motifs[0] || null,
            motifs: motifs.map((m) => {
              const physW = Math.round(((m.scalePct / 100) * metrics.widthCm) * 10) / 10;
              return {
                ...m,
                physicalWidthCm: physW,
                physicalHeightCm: physW,
              };
            }),
            textLayers: textLayer.text.trim() ? [textLayer] : [],
            brushStrokesCount: strokes.length,
          },
          proceduralPreviewDataUrl: previewUrl,
          cameraMockupDataUrl: cameraMockupUrl,
        }),
      });
      const jsonDesign = await resDesign.json();
      if (!jsonDesign.success) {
        setErrorMsg(jsonDesign.error?.message || "Không thể lưu bản thiết kế.");
        setSaving(false);
        return;
      }

      const id = jsonDesign.data.design.id;
      router.push(`/studio/result/${id}`);
    } catch {
      setErrorMsg("Chưa lưu được bản thiết kế lúc này, bạn vui lòng thử lại.");
      setSaving(false);
    }
  }

  function handleUploadPhotoStencil(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        setPhotoImg(img);
        setStencilEnabled(true);
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  }

  return (
    <div className="mx-auto max-w-7xl px-2.5 py-3 sm:px-6 sm:py-6">
      {/* Studio Action Header — Compact on Mobile, Rich on Desktop */}
      <div className="mb-3 flex flex-col gap-2.5 border-b border-ink-wood/15 pb-3 sm:mb-5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-4 sm:pb-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h1 className="font-display text-xl font-bold text-ink-wood sm:text-3xl">
              Studio Mành Cọ Decor Đồng Thịnh
            </h1>
            <p className="mt-0.5 hidden text-sm text-ink-earth sm:block">
              Chọn phôi mành cọ dệt trơn từ xưởng thật, tự tay gắn phụ kiện Decor nổi 3D và ướm lên không gian nhà bạn (dòng Mành Cọ Vẽ trực tiếp sắp ra mắt).
            </p>
          </div>
          <div className="rounded-lg border border-ink-wood/15 bg-paper px-2.5 py-1.5 text-right tabular-nums sm:hidden">
            <div className="text-[10px] text-ink-earth">
              {metrics.widthCm}×{metrics.heightCm} cm
            </div>
            <div className="font-display text-sm font-bold leading-tight text-seal-red">
              ~{formatVnd(estimatedPrice)}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
          {studioWorkshops.length > 0 && (
            <select
              value={selectedStudioWorkshopId}
              onChange={(e) => setSelectedStudioWorkshopId(e.target.value)}
              className="h-9 flex-1 rounded-lg border border-ink-wood/20 bg-paper px-2 text-xs font-semibold text-ink-wood sm:h-11 sm:max-w-[210px] sm:flex-none sm:px-2.5"
              aria-label="Chọn xưởng để xem giá dự kiến"
            >
              <option value="">Đơn giá chung toàn làng</option>
              {studioWorkshops.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name} ({formatVnd(w.basePricePerSqm ?? 780000)}/m²)
                </option>
              ))}
            </select>
          )}

          <div className="hidden rounded-lg border border-ink-wood/15 bg-paper px-3.5 py-2 text-right tabular-nums sm:block">
            <div className="text-[11px] text-ink-earth">
              {activeStudioWorkshop
                ? `Giá mẫu (${activeStudioWorkshop.name})`
                : `Giá mẫu tham khảo (${metrics.widthCm}×${metrics.heightCm} cm)`}
            </div>
            <div className="font-display text-lg font-bold leading-tight text-seal-red">
              ~{formatVnd(estimatedPrice)}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowAiBar((v) => !v)}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-ink-wood/20 bg-linen px-3 text-xs font-semibold text-ink-wood transition-colors hover:border-seal-red/50 sm:h-11 sm:px-3.5 sm:text-sm"
          >
            <Sparkles className="h-3.5 w-3.5 text-seal-red sm:h-4 sm:w-4" />
            Gợi ý AI
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={handleSaveAndViewResult}
            className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg bg-seal-red px-4 text-xs font-bold text-paper transition-colors hover:bg-ink-wood disabled:opacity-60 sm:h-11 sm:flex-none sm:px-5 sm:text-sm"
          >
            <Save className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            {saving ? "Đang lưu…" : "Lưu Thành Phẩm"}
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="mb-4 rounded-md border border-seal-red/30 bg-seal-red/10 px-4 py-3 text-sm font-medium text-seal-red">
          {errorMsg}
        </div>
      )}
      {activeStudioWorkshop && workshopConstraintIssues.length > 0 && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-700/35 bg-amber-50 px-4 py-3 text-xs text-amber-950">
          <div>
            <span className="font-bold">Lưu ý năng lực xưởng {activeStudioWorkshop.name}: </span>
            {workshopConstraintIssues.join(" • ")}
          </div>
          {matchingAlternativeWorkshop && (
            <button
              type="button"
              onClick={() => setSelectedStudioWorkshopId(matchingAlternativeWorkshop.id)}
              className="shrink-0 rounded-md bg-ink-wood px-3 py-1.5 text-xs font-bold text-paper hover:bg-seal-red"
            >
              Đổi sang {matchingAlternativeWorkshop.name}
            </button>
          )}
        </div>
      )}
      {aiNote && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-md border border-palm-deep/30 bg-palm-green/15 px-4 py-3 text-sm font-medium text-palm-deep">
          <span>{aiNote}</span>
          {geminiLogId && (
            <div className="flex items-center gap-2 text-xs">
              <span>Mẫu này hợp ý?</span>
              <button
                type="button"
                onClick={() => handleGeminiVote(1)}
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 font-bold ${
                  geminiVoted === 1
                    ? "bg-palm-deep text-paper"
                    : "border border-palm-deep/30 bg-paper text-palm-deep"
                }`}
              >
                <ThumbsUp className="h-3 w-3" /> Hợp ý
              </button>
              <button
                type="button"
                onClick={() => handleGeminiVote(-1)}
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 font-bold ${
                  geminiVoted === -1
                    ? "bg-seal-red text-paper"
                    : "border border-seal-red/30 bg-paper text-seal-red"
                }`}
              >
                <ThumbsDown className="h-3 w-3" /> Chưa hợp
              </button>
            </div>
          )}
        </div>
      )}

      {/* Compact Interactive AI Design Chat + Multimodal Image Advisor */}
      {showAiBar && (
        <div className="mb-5 space-y-3 rounded-xl border border-ink-wood/15 bg-paper p-3.5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="flex items-center gap-1.5 font-bold text-ink-wood">
              <Sparkles className="h-4 w-4 text-seal-red" />
              Cố Vấn Thiết Kế Mành Cọ
            </span>
            <button
              type="button"
              onClick={() => setShowAiBar(false)}
              className="text-[11px] font-semibold text-ink-earth hover:text-seal-red"
            >
              Thu gọn
            </button>
          </div>

          {aiChatMessages.length > 0 && (
            <div className="max-h-44 space-y-2 overflow-y-auto rounded-lg border border-ink-wood/10 bg-linen/45 p-2.5 text-xs">
              {aiChatMessages.map((m, idx) => (
                <div
                  key={idx}
                  className={`rounded-lg p-2 ${
                    m.role === "user"
                      ? "ml-6 bg-ink-wood text-paper"
                      : "mr-6 border border-ink-wood/12 bg-paper text-ink-wood"
                  }`}
                >
                  {m.imageUrl && (
                    <img
                      src={m.imageUrl}
                      alt="Ảnh phòng khách gửi AI"
                      className="mb-1.5 h-16 w-24 rounded object-cover"
                    />
                  )}
                  <p className="leading-relaxed">{m.content}</p>
                </div>
              ))}
            </div>
          )}

          <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
            <label className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-ink-wood/20 bg-linen px-3 py-2 text-xs font-semibold text-ink-wood hover:bg-palm-gold/30">
              <ImageIcon className="h-3.5 w-3.5 text-seal-red" />
              {aiChatImageDataUrl ? "Đã đính kèm 1 ảnh" : "Gửi ảnh phòng/mẫu"}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  const reader = new FileReader();
                  reader.onload = () => setAiChatImageDataUrl(String(reader.result || ""));
                  reader.readAsDataURL(f);
                }}
              />
            </label>
            <input
              value={geminiPrompt}
              onChange={(e) => setGeminiPrompt(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleGeminiRecommend();
                }
              }}
              placeholder="Mô tả không gian phòng hoặc gửi ảnh góc tường để gợi ý mẫu..."
              className="flex-1 rounded-lg border border-ink-wood/20 bg-linen/50 px-3 py-2 text-xs text-ink-wood focus:border-seal-red focus:outline-none"
            />
            <button
              type="button"
              disabled={geminiBusy}
              onClick={() => handleGeminiRecommend()}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-seal-red px-3.5 py-2 text-xs font-bold text-paper hover:bg-ink-wood disabled:opacity-60"
            >
              <Send className="h-3.5 w-3.5" />
              {geminiBusy ? "Đang tạo…" : "AI Thiết Kế"}
            </button>
            <button
              type="button"
              disabled={geminiBusy}
              onClick={handleAiDrawCustomSvg}
              title="AI sáng tác hình vẽ vector mới theo mô tả của bạn và chèn thẳng lên mành"
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-palm-deep px-3.5 py-2 text-xs font-bold text-paper hover:bg-ink-wood disabled:opacity-60"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Vẽ Hình Mới
            </button>
            <button
              type="button"
              disabled={refining}
              onClick={handleAiRefine}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-ink-wood/20 bg-linen px-3.5 py-2 text-xs font-semibold text-ink-wood hover:bg-palm-gold/30"
            >
              <Wand2 className="h-3.5 w-3.5 text-seal-red" />
              {refining ? "Đang xếp..." : "AI Xếp Bố Cục"}
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-[11px] text-ink-earth">
            <span>Thử nhanh:</span>
            {[
              "Phòng trà thiền mộc nhìn ra vườn",
              "Tranh dân gian rồng may mắn đỏ son",
              "Từ đường trang nghiêm sơn nâu gụ hoa sen",
              "Homestay nhà sàn Thái Nguyên sắc chàm Tày Nùng",
            ].map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => {
                  handleGeminiRecommend(chip);
                }}
                className="rounded-full border border-ink-wood/15 bg-linen/70 px-2.5 py-0.5 font-medium text-ink-wood hover:border-seal-red/50"
              >
                {chip}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-12 lg:gap-6">
        {/* LEFT (Sticky Preview Stage on both mobile and desktop so edits are always visible) */}
        <div className="sticky top-1.5 z-30 space-y-2 lg:top-20 lg:col-span-7 lg:self-start lg:space-y-4">
          <div className="rounded-xl border border-ink-wood/20 bg-paper/95 p-2 shadow-md backdrop-blur sm:bg-linen/70 sm:p-4 sm:shadow-none">
            {/* Persistent Tool Dock right above canvas — Zero-Clip Grid on Mobile */}
            <div className="mb-2 grid gap-1.5 border-b border-ink-wood/12 pb-2 text-[11px] sm:mb-3 sm:flex sm:flex-wrap sm:items-center sm:justify-between sm:pb-3 sm:text-xs">
              <div className="grid grid-cols-5 gap-1 rounded-lg border border-ink-wood/15 bg-paper p-0.5 sm:flex sm:items-center sm:p-1">
                <button
                  type="button"
                  onClick={() => {
                    setViewMode("craft2d");
                    setToolMode("move");
                  }}
                  className={`inline-flex items-center justify-center gap-1 whitespace-nowrap rounded-md px-1.5 py-1.5 font-semibold transition-colors sm:px-2.5 ${
                    viewMode === "craft2d" && toolMode === "move"
                      ? "bg-ink-wood text-paper"
                      : "text-ink-wood hover:bg-linen"
                  }`}
                >
                  <Hand className="h-3.5 w-3.5 shrink-0" />
                  <span className="sm:hidden">Chọn</span>
                  <span className="hidden sm:inline">Kéo &amp; Cỡ</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setViewMode("craft2d");
                    setToolMode("draw");
                  }}
                  className={`inline-flex items-center justify-center gap-1 whitespace-nowrap rounded-md px-1.5 py-1.5 font-semibold transition-colors sm:px-2.5 ${
                    viewMode === "craft2d" && toolMode === "draw"
                      ? "bg-seal-red text-paper"
                      : "text-ink-wood hover:bg-linen"
                  }`}
                >
                  <Paintbrush className="h-3.5 w-3.5 shrink-0" /> Vẽ
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setViewMode("craft2d");
                    setToolMode("erase");
                  }}
                  className={`inline-flex items-center justify-center gap-1 whitespace-nowrap rounded-md px-1.5 py-1.5 font-semibold transition-colors sm:px-2.5 ${
                    viewMode === "craft2d" && toolMode === "erase"
                      ? "bg-ink-wood text-paper"
                      : "text-ink-wood hover:bg-linen"
                  }`}
                >
                  <Eraser className="h-3.5 w-3.5 shrink-0" /> Tẩy
                </button>
                <button
                  type="button"
                  onClick={() => setStrokes((p) => p.slice(0, -1))}
                  className="inline-flex items-center justify-center rounded-md px-1.5 py-1.5 text-ink-earth hover:bg-linen hover:text-ink-wood sm:px-2"
                  title="Hoàn tác nét vừa vẽ"
                >
                  <Undo2 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setBaseColor("NATURAL_STRAW");
                    setBandStyle("none");
                    setTilingPatternCode("NONE");
                    setScenicArtworkCode("NONE");
                    setMotifs([]);
                    setSelectedMotifId(null);
                    setSelectedLayer(null);
                    setStrokes([]);
                    setTextLayer((prev) => ({ ...prev, text: "" }));
                    setStencilEnabled(false);
                    setToolMode("move");
                  }}
                  className="inline-flex items-center justify-center gap-1 whitespace-nowrap rounded-md border border-ink-wood/15 px-1.5 py-1 font-semibold text-seal-red hover:bg-seal-red/10 sm:px-2.5 sm:py-1.5"
                  title="Đưa về mành cọ thô ban đầu chưa trang trí"
                >
                  <RotateCcw className="h-3 w-3 shrink-0" />
                  <span className="sm:hidden">Thô</span>
                  <span className="hidden sm:inline">Mành thô</span>
                </button>
              </div>

              <div className="grid grid-cols-5 gap-1 rounded-lg border border-ink-wood/15 bg-paper p-0.5 sm:flex sm:items-center sm:p-1">
                <button
                  type="button"
                  disabled={refining}
                  onClick={handleAiRefine}
                  title="AI tự sắp xếp lại chữ, họa tiết, nét vẽ & độ nét cân đối toàn bức mành"
                  className="inline-flex items-center justify-center gap-1 whitespace-nowrap rounded-md border border-seal-red/30 bg-seal-red/10 px-1.5 py-1.5 font-bold text-seal-red hover:bg-seal-red hover:text-paper sm:px-2.5"
                >
                  <Wand2 className="h-3.5 w-3.5 shrink-0" />
                  <span className="hidden sm:inline">{refining ? "Đang xếp..." : "Xếp đẹp"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("craft2d")}
                  className={`inline-flex items-center justify-center gap-1 whitespace-nowrap rounded-md px-1.5 py-1.5 font-semibold transition-colors sm:px-2.5 ${
                    viewMode === "craft2d"
                      ? "bg-ink-wood text-paper"
                      : "text-ink-wood hover:bg-linen"
                  }`}
                >
                  2D
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRenderedPreviewUrl(captureWovenTextureUrl());
                    setViewMode((m) => (m === "inspect3d" ? "craft2d" : "inspect3d"));
                  }}
                  className={`inline-flex items-center justify-center gap-1 whitespace-nowrap rounded-md px-1.5 py-1.5 font-semibold transition-colors sm:px-2.5 ${
                    viewMode === "inspect3d"
                      ? "bg-ink-wood text-paper"
                      : "text-ink-wood hover:bg-linen"
                  }`}
                >
                  <Box className="h-3.5 w-3.5 shrink-0" />
                  3D
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRenderedPreviewUrl(captureWovenTextureUrl());
                    setViewMode((m) => (m === "room3d" ? "craft2d" : "room3d"));
                  }}
                  className={`inline-flex items-center justify-center gap-1 whitespace-nowrap rounded-md px-1.5 py-1.5 font-semibold transition-colors sm:px-2.5 ${
                    viewMode === "room3d"
                      ? "bg-seal-red text-paper"
                      : "text-ink-wood hover:bg-linen"
                  }`}
                >
                  <Home className="h-3.5 w-3.5 shrink-0" />
                  Phòng
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRenderedPreviewUrl(capturePreviewUrl());
                    setCamModalOpen(true);
                  }}
                  className="inline-flex items-center justify-center gap-1 whitespace-nowrap rounded-md bg-palm-deep px-1.5 py-1.5 font-semibold text-paper hover:bg-ink-wood sm:px-2.5"
                >
                  <Camera className="h-3.5 w-3.5 shrink-0" />
                  <span>Cam</span>
                </button>
              </div>
            </div>

            {/* Responsive Canvas Viewport across Mobile (Compact Sticky) / Tablet / Desktop */}
            <div
              ref={stageBoxRef}
              className="relative flex min-h-[210px] flex-col items-center justify-center overflow-hidden rounded-lg border border-ink-wood/12 bg-paper p-1.5 sm:min-h-[500px] sm:p-4"
            >
              <div className="mb-2 flex w-full items-center justify-between gap-2 text-[11px] font-semibold text-ink-wood">
                <span className="rounded-full border border-ink-wood/15 bg-linen px-3 py-1 tabular-nums">
                  Khổ mành {metrics.widthCm} × {metrics.heightCm} cm
                </span>
                {viewMode === "craft2d" && (
                  <div className="flex items-center gap-1.5">
                    <div className="flex items-center gap-1 rounded-full border border-ink-wood/15 bg-linen px-2 py-0.5">
                      <button
                        type="button"
                        onClick={() => setCanvasZoom((z) => Math.max(0.75, Number((z - 0.1).toFixed(2))))}
                        className="p-1 hover:text-seal-red"
                        aria-label="Thu nhỏ khung nhìn"
                      >
                        <ZoomOut className="h-3.5 w-3.5" />
                      </button>
                      <span className="tabular-nums text-[10px]">{Math.round(canvasZoom * 100)}%</span>
                      <button
                        type="button"
                        onClick={() => setCanvasZoom((z) => Math.min(1.4, Number((z + 0.1).toFixed(2))))}
                        className="p-1 hover:text-seal-red"
                        aria-label="Phóng to khung nhìn"
                      >
                        <ZoomIn className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowSketchGrid((v) => !v)}
                      className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-bold shadow-sm ${
                        showSketchGrid
                          ? "border-seal-red bg-seal-red text-paper"
                          : "border-ink-wood/20 bg-paper text-ink-wood hover:border-seal-red hover:text-seal-red"
                      }`}
                      title="Hiện lưới căn tỷ lệ khi vẽ & xếp bố cục"
                    >
                      {showSketchGrid ? "Tắt lưới can" : "Lưới can"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setLightboxUrl(capturePreviewUrl())}
                      className="inline-flex items-center gap-1 rounded-full border border-ink-wood/20 bg-paper px-3 py-1 text-[11px] font-bold text-ink-wood shadow-sm hover:border-seal-red hover:text-seal-red"
                    >
                      <Maximize2 className="h-3.5 w-3.5" /> Xem To Rõ
                    </button>
                  </div>
                )}
              </div>

              {viewMode === "inspect3d" && renderedPreviewUrl && (
                <div className="w-full">
                  <PalmBlindR3FScene
                    textureUrl={renderedPreviewUrl}
                    charms={motifs.filter(
                      (m) => m.svgUrl.startsWith("/assets/charms/") || m.color === "ORIGINAL"
                    )}
                    textLayers={
                      textLayer.text.trim()
                        ? [
                            {
                              id: textLayer.id,
                              text: textLayer.text,
                              fontId: textLayer.fontId as
                                | "charm"
                                | "dancing"
                                | "playfair"
                                | "cormorant"
                                | "bevietnam",
                              color: textLayer.color,
                              xPct: textLayer.xPct,
                              yPct: textLayer.yPct,
                              fontSizePct: Math.max(
                                5.5,
                                Math.min(12.5, (textLayer.fontSize / 40) * 7.8)
                              ),
                              rotationDeg: textLayer.rotationDeg || 0,
                              orientation: textLayer.orientation,
                              foamexCut: Boolean(textLayer.foamexCut),
                              hasSealStamp: textLayer.hasSealStamp,
                            },
                          ]
                        : []
                    }
                    aspectRatio={metrics.heightCm / metrics.widthCm}
                    baseSlatHex={
                      SLAT_COLORS.find((c) => c.code === baseColor)?.hex ||
                      "#7C8456"
                    }
                    bandHex={
                      SLAT_COLORS.find((c) => c.code === bandColor)?.hex ||
                      "#D6C38B"
                    }
                    woodRailHex={
                      WOOD_RAILS.find((r) => r.code === woodRail)?.hex ||
                      WOOD_RAILS[0].hex
                    }
                    stitchCols={metrics.stitchCols}
                    showTassels={attachments.includes("bottom_tassels")}
                    showChimes={attachments.includes("bamboo_chimes")}
                    showBrocade={attachments.includes("brocade_border")}
                    showQrTag={attachments.includes("wooden_qr_tag")}
                    sunlightBoost={true}
                    autoSway={false}
                    enableZoom={true}
                  />
                </div>
              )}

              {viewMode === "room3d" && renderedPreviewUrl && (
                <div className="w-full space-y-3">
                  <PalmBlindRoom3DScene
                    textureUrl={renderedPreviewUrl}
                    charms={motifs.filter(
                      (m) => m.svgUrl.startsWith("/assets/charms/") || m.color === "ORIGINAL"
                    )}
                    textLayers={
                      textLayer.text.trim()
                        ? [
                            {
                              id: textLayer.id,
                              text: textLayer.text,
                              fontId: textLayer.fontId as
                                | "charm"
                                | "dancing"
                                | "playfair"
                                | "cormorant"
                                | "bevietnam",
                              color: textLayer.color,
                              xPct: textLayer.xPct,
                              yPct: textLayer.yPct,
                              fontSizePct: Math.max(
                                5.5,
                                Math.min(12.5, (textLayer.fontSize / 40) * 7.8)
                              ),
                              rotationDeg: textLayer.rotationDeg || 0,
                              orientation: textLayer.orientation,
                              foamexCut: Boolean(textLayer.foamexCut),
                              hasSealStamp: textLayer.hasSealStamp,
                            },
                          ]
                        : []
                    }
                    aspectRatio={metrics.heightCm / metrics.widthCm}
                    woodRailHex={
                      WOOD_RAILS.find((r) => r.code === woodRail)?.hex ||
                      WOOD_RAILS[0].hex
                    }
                    baseSlatHex={
                      SLAT_COLORS.find((c) => c.code === baseColor)?.hex ||
                      "#7C8456"
                    }
                    roomType={roomType}
                    wallColor={wallColor}
                    daylightMood={daylightMood}
                    cameraPreset={roomCamPreset}
                    blindPosX={blindPosX}
                    blindPosY={blindPosY}
                    blindScale={blindScale}
                    rollProgress={roomRollProgress}
                    showTassels={attachments.includes("bottom_tassels")}
                    showBrocade={attachments.includes("brocade_border")}
                    explodedTeachingView={explodedTeaching}
                  />

                  {/* Home Design 3D / House Flipper 2 Interactive Room Staging Bar */}
                  <div className="grid gap-3 rounded-lg border border-ink-wood/15 bg-paper p-3 text-xs sm:grid-cols-2">
                    <div className="space-y-2">
                      <div className="font-bold text-ink-wood">
                        Không gian &amp; Ánh sáng phòng 3D
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {[
                          { id: "tea_room", label: "Phòng trà" },
                          { id: "wooden_cafe", label: "Quán cà phê gỗ" },
                          { id: "atk_stilt", label: "Hiên nhà sàn" },
                        ].map((rm) => (
                          <button
                            key={rm.id}
                            type="button"
                            onClick={() =>
                              setRoomType(rm.id as RoomEnvironmentType)
                            }
                            className={`rounded px-2.5 py-1 font-semibold ${
                              roomType === rm.id
                                ? "bg-ink-wood text-paper"
                                : "bg-linen text-ink-wood"
                            }`}
                          >
                            {rm.label}
                          </button>
                        ))}
                      </div>
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <span className="font-semibold text-ink-earth">
                          Sơn tường:
                        </span>
                        {[
                          { label: "Giấy Dó", hex: "#EFE7D3" },
                          { label: "Vôi Trắng", hex: "#F7F5F0" },
                          { label: "Gỗ Trầm", hex: "#4B3527" },
                          { label: "Xanh Cọ Nhạt", hex: "#DDE3CE" },
                        ].map((w) => (
                          <button
                            key={w.hex}
                            type="button"
                            aria-label={`Sơn tường ${w.label}`}
                            onClick={() => setWallColor(w.hex)}
                            className={`h-5 w-5 rounded-full border-2 ${
                              wallColor === w.hex
                                ? "border-seal-red scale-110"
                                : "border-ink-wood/30"
                            }`}
                            style={{ backgroundColor: w.hex }}
                          />
                        ))}
                        <select
                          value={daylightMood}
                          onChange={(e) =>
                            setDaylightMood(e.target.value as RoomDaylightMood)
                          }
                          className="ml-auto rounded border border-ink-wood/20 bg-linen px-2 py-1 font-medium"
                        >
                          <option value="morning">Nắng mai vàng</option>
                          <option value="noon">Ban trưa sáng rõ</option>
                          <option value="lantern">Đèn lồng ấm</option>
                        </select>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between font-bold text-ink-wood">
                        <span>Đặt vị trí &amp; Kéo rèm 3D</span>
                        <div className="flex gap-1">
                          {[
                            { id: "overview", label: "Toàn phòng" },
                            { id: "wall", label: "Chính diện" },
                            { id: "closeup", label: "Cận cảnh" },
                          ].map((cam) => (
                            <button
                              key={cam.id}
                              type="button"
                              onClick={() =>
                                setRoomCamPreset(cam.id as RoomCameraPreset)
                              }
                              className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                                roomCamPreset === cam.id
                                  ? "bg-seal-red text-paper"
                                  : "bg-linen text-ink-earth"
                              }`}
                            >
                              {cam.label}
                            </button>
                          ))}
                        </div>
                      </div>
                      <label className="flex items-center justify-between gap-2">
                        <span className="w-20 text-ink-earth">Trái / Phải</span>
                        <input
                          type="range"
                          min={-1.2}
                          max={1.2}
                          step={0.05}
                          value={blindPosX}
                          onChange={(e) => setBlindPosX(Number(e.target.value))}
                          className="flex-1 accent-seal-red"
                        />
                      </label>
                      <label className="flex items-center justify-between gap-2">
                        <span className="w-20 text-ink-earth">Độ cao treo</span>
                        <input
                          type="range"
                          min={-0.35}
                          max={0.55}
                          step={0.05}
                          value={blindPosY}
                          onChange={(e) => setBlindPosY(Number(e.target.value))}
                          className="flex-1 accent-seal-red"
                        />
                      </label>
                      <label className="flex items-center justify-between gap-2">
                        <span className="w-20 text-ink-earth">Kéo cuộn rèm</span>
                        <input
                          type="range"
                          min={0}
                          max={0.85}
                          step={0.02}
                          value={roomRollProgress}
                          onChange={(e) =>
                            setRoomRollProgress(Number(e.target.value))
                          }
                          className="flex-1 accent-seal-red"
                        />
                      </label>
                      <div className="flex items-center justify-between pt-1">
                        <span className="text-[11px] font-medium text-ink-earth">
                          Mô phỏng tháo lớp kết cấu
                        </span>
                        <button
                          type="button"
                          onClick={() => setExplodedTeaching((v) => !v)}
                          className={`rounded px-2.5 py-1 text-[11px] font-bold transition-all ${
                            explodedTeaching
                              ? "bg-seal-red text-paper shadow-sm"
                              : "border border-ink-wood/25 bg-linen text-ink-wood hover:border-seal-red/50"
                          }`}
                        >
                          {explodedTeaching ? "Đang tách lớp cọ & chỉ" : "Tách lớp cấu tạo"}
                        </button>
                      </div>
                      <label className="flex items-center justify-between gap-2">
                        <span className="w-20 text-ink-earth">Tỷ lệ mành</span>
                        <input
                          type="range"
                          min={0.7}
                          max={1.35}
                          step={0.05}
                          value={blindScale}
                          onChange={(e) => setBlindScale(Number(e.target.value))}
                          className="flex-1 accent-seal-red"
                        />
                      </label>
                    </div>
                  </div>
                </div>
              )}

              {/* Keep 2D canvas always mounted so 3D views update LIVE when editing colors/motifs/text! */}
              <div
                className={
                  viewMode === "craft2d"
                    ? "relative flex w-full items-center justify-center overflow-auto py-1"
                    : "sr-only pointer-events-none"
                }
              >
                <div className="relative inline-flex items-center justify-center">
                  <canvas
                    ref={canvasRef}
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    onPointerCancel={handlePointerUp}
                    style={{
                      transform: `scale(${canvasZoom})`,
                      transformOrigin: "center center",
                    }}
                    className={`max-h-[33vh] w-auto max-w-full touch-none rounded-sm shadow-heritage transition-transform duration-150 sm:max-h-[580px] ${
                      toolMode === "draw"
                        ? "cursor-crosshair"
                        : toolMode === "erase"
                          ? "cursor-cell"
                          : "cursor-grab active:cursor-grabbing"
                    }`}
                  />
                  {showSketchGrid && (
                    <div
                      aria-hidden="true"
                      style={{
                        transform: `scale(${canvasZoom})`,
                        transformOrigin: "center center",
                      }}
                      className="pointer-events-none absolute inset-0 grid grid-cols-6 grid-rows-8 rounded-sm border border-seal-red/40"
                    >
                      {Array.from({ length: 48 }).map((_, idx) => (
                        <div key={idx} className="border border-seal-red/20" />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Canva Quick Floating Controls for Selected Element (great on Mobile & Desktop) */}
            {viewMode === "craft2d" && toolMode === "move" && (selectedLayer === "motif" || selectedLayer === "text") && (
              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-md border border-seal-red/25 bg-paper px-3 py-2 text-xs">
                <span className="font-bold text-ink-wood">
                  {selectedLayer === "motif" && selectedMotif
                    ? `Đang chọn: ${selectedMotif.name}`
                    : "Đang chọn: Chữ thư pháp"}
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      if (selectedLayer === "motif" && selectedMotif) {
                        setMotifs((prev) =>
                          prev.map((m) =>
                            m.id === selectedMotif.id
                              ? { ...m, scalePct: Math.max(18, m.scalePct - 8) }
                              : m
                          )
                        );
                      } else if (selectedLayer === "text") {
                        setTextLayer((p) => ({
                          ...p,
                          fontSize: Math.max(18, p.fontSize - 4),
                        }));
                      }
                    }}
                    className="inline-flex items-center gap-1 rounded border border-ink-wood/20 bg-linen px-2 py-1 font-semibold hover:bg-palm-gold/30"
                  >
                    <ZoomOut className="h-3.5 w-3.5" /> Nhỏ
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (selectedLayer === "motif" && selectedMotif) {
                        setMotifs((prev) =>
                          prev.map((m) =>
                            m.id === selectedMotif.id
                              ? { ...m, scalePct: Math.min(130, m.scalePct + 8) }
                              : m
                          )
                        );
                      } else if (selectedLayer === "text") {
                        setTextLayer((p) => ({
                          ...p,
                          fontSize: Math.min(96, p.fontSize + 4),
                        }));
                      }
                    }}
                    className="inline-flex items-center gap-1 rounded border border-ink-wood/20 bg-linen px-2 py-1 font-semibold hover:bg-palm-gold/30"
                  >
                    <ZoomIn className="h-3.5 w-3.5" /> To
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (selectedLayer === "motif" && selectedMotif) {
                        setMotifs((prev) =>
                          prev.map((m) =>
                            m.id === selectedMotif.id
                              ? { ...m, rotationDeg: (m.rotationDeg ?? 0) - 15 }
                              : m
                          )
                        );
                      } else if (selectedLayer === "text") {
                        setTextLayer((p) => ({ ...p, rotationDeg: (p.rotationDeg ?? 0) - 15 }));
                      }
                    }}
                    className="inline-flex items-center rounded border border-ink-wood/20 bg-linen p-1.5 hover:bg-palm-gold/30"
                    title="Xoay trái 15°"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (selectedLayer === "motif" && selectedMotif) {
                        setMotifs((prev) =>
                          prev.map((m) =>
                            m.id === selectedMotif.id
                              ? { ...m, rotationDeg: (m.rotationDeg ?? 0) + 15 }
                              : m
                          )
                        );
                      } else if (selectedLayer === "text") {
                        setTextLayer((p) => ({ ...p, rotationDeg: (p.rotationDeg ?? 0) + 15 }));
                      }
                    }}
                    className="inline-flex items-center rounded border border-ink-wood/20 bg-linen p-1.5 hover:bg-palm-gold/30"
                    title="Xoay phải 15°"
                  >
                    <RotateCw className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (selectedLayer === "motif" && selectedMotif) {
                        setMotifs((prev) => prev.filter((m) => m.id !== selectedMotif.id));
                        setSelectedLayer(null);
                      } else if (selectedLayer === "text") {
                        setTextLayer((p) => ({ ...p, text: "" }));
                        setSelectedLayer(null);
                      }
                    }}
                    className="inline-flex items-center gap-1 rounded border border-seal-red/25 px-2 py-1 font-semibold text-seal-red hover:bg-seal-red/10"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Xóa
                  </button>
                </div>
              </div>
            )}

            {/* Quick inline brush bar for immediate drawing feedback */}
            {viewMode === "craft2d" && toolMode === "draw" && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-md bg-paper px-3 py-2 text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-ink-wood">Mực cọ:</span>
                  {INK_COLORS.map((ink) => (
                    <button
                      key={ink.hex}
                      type="button"
                      onClick={() => setBrushColor(ink.hex)}
                      aria-label={`Chọn mực ${ink.name}`}
                      className={`h-6 w-6 rounded-full border-2 ${
                        brushColor === ink.hex
                          ? "border-seal-red scale-110"
                          : "border-ink-wood/20"
                      }`}
                      style={{ backgroundColor: ink.hex }}
                    />
                  ))}
                  <input
                    type="color"
                    value={brushColor}
                    onChange={(e) => setBrushColor(e.target.value)}
                    aria-label="Chọn màu tự do"
                    className="h-6 w-7 cursor-pointer rounded border border-ink-wood/20 bg-transparent"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={brushSize}
                    onChange={(e) => setBrushSize(Number(e.target.value))}
                    className="rounded border border-ink-wood/20 bg-linen px-2 py-1 font-medium"
                  >
                    <option value={2}>Cọ nét nhỏ</option>
                    <option value={5}>Cọ nét vừa</option>
                    <option value={10}>Cọ thư pháp</option>
                    <option value={16}>Cọ tán rộng</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => setStrokes([])}
                    className="inline-flex items-center gap-1 text-seal-red hover:underline"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Xóa hết nét
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Collapsible Artisan Loom Sheet (placed neatly below Canvas on Desktop, hidden from mobile top clutter) */}
          <details className="hidden rounded-lg border border-ink-wood/15 bg-paper p-4 lg:block">
            <summary className="flex cursor-pointer items-center justify-between text-sm font-bold text-ink-wood">
              <span className="flex items-center gap-2">
                <Layers className="h-4 w-4 text-seal-red" />
                Thông số phối nan gửi xưởng nghệ nhân
              </span>
              <span className="text-xs font-normal text-ink-earth">
                {metrics.slatCount} nan · {metrics.stitchCols} cột chỉ
              </span>
            </summary>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {slatRle.map((run) => (
                <div
                  key={`${run.fromSlat}-${run.toSlat}`}
                  className="flex items-center gap-2.5 rounded bg-linen/70 px-3 py-2 text-xs tabular-nums"
                >
                  <span
                    className="h-4 w-4 shrink-0 rounded-sm border border-ink-wood/30"
                    style={{ backgroundColor: run.hex }}
                  />
                  <span>
                    <strong>
                      Nan {run.fromSlat}–{run.toSlat} ({run.count} nan):
                    </strong>{" "}
                    {run.colorName}
                  </span>
                </div>
              ))}
            </div>
          </details>
        </div>

        {/* RIGHT: Structured Compact Atelier Panel */}
        <div className="space-y-3 lg:col-span-5 lg:max-h-[calc(100vh-110px)] lg:overflow-y-auto lg:pr-1">
          {/* 1-Click Showcase Presets so users immediately get balanced artisan compositions */}
          <div className="rounded-lg border border-ink-wood/15 bg-paper p-3">
            <div className="mb-2 flex items-center justify-between text-[11px] font-bold text-ink-wood">
              <span>Mẫu phối đẹp sẵn (bấm 1 chạm để sửa theo ý)</span>
              <span className="text-seal-red">{HERO_SHOWCASE_PRESETS.length} mẫu</span>
            </div>
            <div className="grid grid-cols-2 gap-1.5 text-[11px]">
              {HERO_SHOWCASE_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyShowcasePreset(preset)}
                  className="truncate rounded-md border border-ink-wood/15 bg-linen/60 px-2.5 py-1.5 text-left font-semibold text-ink-wood hover:border-seal-red hover:bg-paper"
                  title={preset.name}
                >
                  {preset.name}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-ink-wood/20 bg-paper p-4 sm:p-5">
            <div className="grid grid-cols-5 gap-1 rounded-md bg-linen p-1 text-[10px] font-semibold sm:text-[11px]">
              {[
                { id: "slats", label: "Màu nan", short: "Màu nan", icon: Palette },
                { id: "size", label: "Kích thước", short: "Cỡ rèm", icon: Ruler },
                { id: "decor", label: "Charm 3D", short: "Charm 3D", icon: Layers },
                { id: "text", label: "Chữ nổi", short: "Chữ", icon: Type },
                { id: "draw", label: "Tách ảnh", short: "Ảnh", icon: Upload },
              ].map((t) => {
                const Icon = t.icon;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setActiveTab(t.id as typeof activeTab)}
                    className={`flex flex-col items-center gap-1 whitespace-nowrap rounded py-2 transition-colors ${
                      activeTab === t.id
                        ? "bg-seal-red text-paper"
                        : "text-ink-earth hover:text-ink-wood"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span className="sm:hidden">{t.short}</span>
                    <span className="hidden sm:inline">{t.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-5 space-y-5 text-xs">
              {activeTab === "slats" && (
                <>
                  <details className="rounded-lg border border-ink-wood/15 bg-linen/45 px-3 py-2">
                    <summary className="flex cursor-pointer items-center justify-between font-bold text-ink-wood">
                      <span>Điều chỉnh chuốt phôi nan ({slatPrepPct}%)</span>
                      <span className="text-[11px] font-normal text-ink-earth">Mặc định: Sáng mịn 100%</span>
                    </summary>
                    <div className="pt-2">
                      <input
                        type="range"
                        min={0}
                        max={100}
                        step={5}
                        value={slatPrepPct}
                        onChange={(e) => setSlatPrepPct(Number(e.target.value))}
                        className="w-full accent-palm-deep"
                      />
                      <div className="mt-1 flex justify-between text-[10px] text-ink-earth">
                        <span>Phôi thô sẫm màu</span>
                        <span>Nan chuốt mịn sẵn sàng lên màu</span>
                      </div>
                    </div>
                  </details>

                  <div>
                    <div className="mb-2 font-bold text-ink-wood">
                      Công đoạn 2: Màu nan cọ phôi trơn từ xưởng
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {SLAT_COLORS.map((c) => {
                        const outOfStock = Boolean(
                          workshopAvailableColors &&
                            !workshopAvailableColors.includes(c.code)
                        );
                        return (
                          <button
                            key={c.code}
                            type="button"
                            disabled={outOfStock}
                            onClick={() => setBaseColor(c.code)}
                            className={`flex items-center gap-2 rounded-md border p-2.5 text-left transition-opacity ${
                              outOfStock
                                ? "cursor-not-allowed border-ink-wood/10 bg-linen/30 opacity-45"
                                : baseColor === c.code
                                ? "border-seal-red bg-seal-red/10 font-bold"
                                : "border-ink-wood/15 bg-linen/40"
                            }`}
                          >
                            <span
                              className="h-6 w-6 shrink-0 rounded-sm border border-ink-wood/30"
                              style={{ backgroundColor: c.hex }}
                            />
                            <span className="min-w-0 leading-tight">
                              <span className="block">{c.name}</span>
                              {outOfStock && (
                                <span className="block text-[10px] font-semibold text-seal-red">
                                  Tạm hết tại xưởng này
                                </span>
                              )}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <div className="mb-2 font-bold text-ink-wood">
                      Phối dải băng nan nhấn
                    </div>
                    <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                      {[
                        { id: "none", label: "Một màu" },
                        { id: "center", label: "Dải giữa" },
                        { id: "double", label: "2 dải" },
                        { id: "triple", label: "3 dải xen" },
                      ].map((b) => (
                        <button
                          key={b.id}
                          type="button"
                          onClick={() => setBandStyle(b.id as typeof bandStyle)}
                          className={`flex-1 rounded-md border py-2 font-semibold ${
                            bandStyle === b.id
                              ? "border-seal-red bg-seal-red text-paper"
                              : "border-ink-wood/20 bg-linen/50"
                          }`}
                        >
                          {b.label}
                        </button>
                      ))}
                    </div>
                    {bandStyle !== "none" && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {SLAT_COLORS.map((c) => {
                          const outOfStock = Boolean(
                            workshopAvailableColors &&
                              !workshopAvailableColors.includes(c.code)
                          );
                          return (
                            <button
                              key={c.code}
                              type="button"
                              disabled={outOfStock}
                              onClick={() => setBandColor(c.code)}
                              className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 ${
                                outOfStock
                                  ? "cursor-not-allowed border-ink-wood/10 bg-linen/30 opacity-45"
                                  : bandColor === c.code
                                  ? "border-ink-wood bg-ink-wood text-paper"
                                  : "border-ink-wood/20 bg-paper"
                              }`}
                            >
                              <span
                                className="h-3.5 w-3.5 rounded-sm"
                                style={{ backgroundColor: c.hex }}
                              />
                              <span>
                                {c.name}
                                {outOfStock ? " (hết tại xưởng)" : ""}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <div>
                    <div className="mb-2 font-bold text-ink-wood">
                      Thanh nẹp gỗ &amp; Bề mặt nan
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {WOOD_RAILS.map((r) => (
                        <button
                          key={r.code}
                          type="button"
                          onClick={() => setWoodRail(r.code)}
                          className={`flex items-center gap-2 rounded-md border p-2 ${
                            woodRail === r.code
                              ? "border-seal-red bg-seal-red/10 font-bold"
                              : "border-ink-wood/15 bg-linen/40"
                          }`}
                        >
                          <span
                            className="h-4 w-6 rounded-sm border border-ink-wood/30"
                            style={{ backgroundColor: r.hex }}
                          />
                          {r.name}
                        </button>
                      ))}
                    </div>
                    <div className="mt-2 flex gap-2">
                      {[
                        { id: "natural", label: "Mộc tự nhiên" },
                        { id: "smoked", label: "Hun khói trầm" },
                        { id: "oiled", label: "Phủ dầu chống ẩm" },
                      ].map((sf) => (
                        <button
                          key={sf.id}
                          type="button"
                          onClick={() =>
                            setSurfaceFinish(sf.id as typeof surfaceFinish)
                          }
                          className={`flex-1 rounded-md border py-2 ${
                            surfaceFinish === sf.id
                              ? "border-ink-wood bg-ink-wood text-paper font-semibold"
                              : "border-ink-wood/15 bg-linen/50"
                          }`}
                        >
                          {sf.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Công đoạn 3: Vân đan & Hình học tự động (hero-patterns & svg-patterns) */}
                  <div className="rounded-lg border border-ink-wood/15 bg-linen/45 p-3 space-y-2.5">
                    <div className="font-bold text-ink-wood">
                      Công đoạn 3: Phủ vân đan lát &amp; hình học tự động
                    </div>
                    <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                      {TILING_PATTERNS.map((pat) => (
                        <button
                          key={pat.code}
                          type="button"
                          onClick={() => setTilingPatternCode(pat.code)}
                          className={`rounded-md border px-2 py-2 text-left text-[11px] font-semibold leading-tight ${
                            tilingPatternCode === pat.code
                              ? "border-seal-red bg-seal-red text-paper"
                              : "border-ink-wood/15 bg-paper text-ink-wood hover:bg-linen"
                          }`}
                        >
                          {pat.name}
                        </button>
                      ))}
                    </div>
                    {tilingPatternCode !== "NONE" && (
                      <div className="space-y-2 pt-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[11px] font-semibold text-ink-earth">Màu nét vân:</span>
                          {INK_COLORS.map((c) => (
                            <button
                              key={c.hex}
                              type="button"
                              onClick={() => setTilingPatternColor(c.hex)}
                              className={`h-5 w-5 rounded-full border-2 ${
                                tilingPatternColor === c.hex
                                  ? "border-seal-red scale-110"
                                  : "border-ink-wood/25"
                              }`}
                              style={{ backgroundColor: c.hex }}
                              aria-label={c.name}
                            />
                          ))}
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <label className="text-[11px] font-medium text-ink-earth">
                            Độ đậm ({tilingPatternOpacity}%)
                            <input
                              type="range"
                              min={20}
                              max={95}
                              step={5}
                              value={tilingPatternOpacity}
                              onChange={(e) => setTilingPatternOpacity(Number(e.target.value))}
                              className="mt-1 w-full accent-seal-red"
                            />
                          </label>
                          <label className="text-[11px] font-medium text-ink-earth">
                            Độ dày nét ({tilingStrokeWidth.toFixed(1)})
                            <input
                              type="range"
                              min={1}
                              max={3.8}
                              step={0.2}
                              value={tilingStrokeWidth}
                              onChange={(e) => setTilingStrokeWidth(Number(e.target.value))}
                              className="mt-1 w-full accent-seal-red"
                            />
                          </label>
                        </div>
                      </div>
                    )}
                  </div>
                </>
              )}

              {activeTab === "size" && (
                <>
                  <div>
                    <div className="mb-2 font-bold text-ink-wood">
                      Chọn khổ mẫu chuẩn hoặc May đo riêng
                    </div>
                    <div className="grid gap-2">
                      {PRESET_SIZES.map((p) => {
                        const exceedsWorkshop = Boolean(
                          activeStudioWorkshop &&
                            (p.widthCm > activeStudioWorkshop.maxWidthCm ||
                              p.heightCm > activeStudioWorkshop.maxHeightCm ||
                              (workshopAvailableSizes &&
                                !workshopAvailableSizes.includes(p.code)))
                        );
                        return (
                          <button
                            key={p.code}
                            type="button"
                            disabled={exceedsWorkshop}
                            onClick={() => {
                              setSizeCode(p.code);
                              setWidthCm(p.widthCm);
                              setHeightCm(p.heightCm);
                            }}
                            className={`flex items-center justify-between rounded-md border p-3 text-left ${
                              exceedsWorkshop
                                ? "cursor-not-allowed border-ink-wood/10 bg-linen/30 opacity-45"
                                : sizeCode === p.code
                                ? "border-seal-red bg-seal-red/10 font-bold"
                                : "border-ink-wood/15 bg-linen/40"
                            }`}
                          >
                            <span>
                              {p.name}
                              {exceedsWorkshop && activeStudioWorkshop && (
                                <span className="block text-[10px] font-semibold text-seal-red">
                                  Xưởng chỉ dệt tối đa {activeStudioWorkshop.maxWidthCm}×
                                  {activeStudioWorkshop.maxHeightCm} cm
                                </span>
                              )}
                            </span>
                            <span className="tabular-nums text-seal-red">
                              ~{formatVnd(p.referencePrice)}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 rounded-md border border-palm-green/35 bg-palm-green/10 p-3">
                    <label className="font-semibold text-ink-wood">
                      Rộng ({LOOM_LIMITS.minWidthCm}–{workshopMaxW} cm)
                      <input
                        type="number"
                        min={LOOM_LIMITS.minWidthCm}
                        max={workshopMaxW}
                        value={widthCm}
                        onChange={(e) => {
                          setSizeCode("CUSTOM");
                          setWidthCm(Number(e.target.value));
                        }}
                        className="mt-1 w-full rounded border border-ink-wood/20 bg-paper px-3 py-2 font-bold tabular-nums"
                      />
                    </label>
                    <label className="font-semibold text-ink-wood">
                      Cao ({LOOM_LIMITS.minHeightCm}–{workshopMaxH} cm)
                      <input
                        type="number"
                        min={LOOM_LIMITS.minHeightCm}
                        max={workshopMaxH}
                        value={heightCm}
                        onChange={(e) => {
                          setSizeCode("CUSTOM");
                          setHeightCm(Number(e.target.value));
                        }}
                        className="mt-1 w-full rounded border border-ink-wood/20 bg-paper px-3 py-2 font-bold tabular-nums"
                      />
                    </label>
                  </div>

                  <div className="space-y-2">
                    <div className="font-bold text-ink-wood">
                      Phụ kiện thủ công đính kèm
                    </div>
                    {ATTACHMENTS.map((att) => (
                      <label
                        key={att.code}
                        className="flex cursor-pointer items-center justify-between rounded-md border border-ink-wood/15 bg-linen/40 p-2.5"
                      >
                        <span className="flex items-center gap-2 font-medium text-ink-wood">
                          <input
                            type="checkbox"
                            checked={attachments.includes(att.code)}
                            onChange={() =>
                              setAttachments((p) =>
                                p.includes(att.code)
                                  ? p.filter((x) => x !== att.code)
                                  : [...p, att.code]
                              )
                            }
                            className="accent-seal-red"
                          />
                          {att.name}
                        </span>
                        <span className="font-bold text-palm-deep tabular-nums">
                          {att.addonPrice === 0
                            ? "Có sẵn"
                            : `+${formatVnd(att.addonPrice)}`}
                        </span>
                      </label>
                    ))}
                  </div>
                </>
              )}

              {activeTab === "decor" && (
                <div className="space-y-4">
                  {/* Clear separation: Physical 3D Relief Charms vs Flat Painted Patterns */}
                  <div className="grid grid-cols-2 gap-1.5 rounded-lg bg-linen p-1 text-[11px] font-bold">
                    <button
                      type="button"
                      onClick={() => setDecorMode("charm")}
                      className={`rounded-md px-2.5 py-2 transition-colors ${
                        decorMode === "charm"
                          ? "bg-seal-red text-paper shadow-xs"
                          : "text-ink-wood hover:bg-paper/70"
                      }`}
                    >
                      Mành Cọ Decor · Charm 3D ({CHARM_ITEMS.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setDecorMode("pattern")}
                      className={`rounded-md px-2.5 py-2 transition-colors ${
                        decorMode === "pattern"
                          ? "bg-ink-wood text-paper shadow-xs"
                          : "text-ink-wood hover:bg-paper/70"
                      }`}
                    >
                      Mành Cọ Vẽ · Coming soon
                    </button>
                  </div>

                  {/* Live Search */}
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-ink-earth" />
                    <input
                      value={patternSearchQuery}
                      onChange={(e) => setPatternSearchQuery(e.target.value)}
                      placeholder={
                        decorMode === "charm"
                          ? "Tìm charm Tết, Trung Thu, lá hẹ, hoa cúc..."
                          : "Tìm hoa văn vẽ, trống đồng, tranh thủy mặc..."
                      }
                      className="w-full rounded-lg border border-ink-wood/20 bg-linen/50 py-2 pl-8 pr-8 text-xs text-ink-wood focus:border-seal-red focus:outline-none"
                    />
                    {patternSearchQuery && (
                      <button
                        type="button"
                        onClick={() => setPatternSearchQuery("")}
                        className="absolute right-2.5 top-2 text-ink-earth hover:text-seal-red"
                        aria-label="Xóa từ khóa tìm kiếm"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>

                  {decorMode === "charm" ? (
                    <div className="space-y-3">
                      <div className="rounded-md border border-palm-green/35 bg-palm-green/10 px-3 py-2 text-[11px] text-ink-wood">
                        <strong>Kho Charm Nổi 3D (Tự động căn vị trí):</strong> Bấm chọn bất kỳ phụ kiện nào, hệ thống tự động ghép đúng vị trí cân đối trên mành (góc cành đào, hai bên đèn lồng/liễn, hàng rào chân mành) — hoặc bấm phối nhanh cả bộ bên dưới.
                      </div>

                      <div className="space-y-1.5 rounded-lg border border-ink-wood/15 bg-linen/50 p-2.5">
                        <div className="text-[11px] font-bold text-ink-wood">
                          Tự động phối trọn bộ Charm 3D + Chữ nổi (1 chạm):
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {HERO_SHOWCASE_PRESETS.map((preset) => (
                            <button
                              key={`auto-${preset.id}`}
                              type="button"
                              onClick={() => applyShowcasePreset(preset)}
                              className="inline-flex items-center gap-1 rounded-full border border-seal-red/35 bg-paper px-2.5 py-1 text-[10px] font-bold text-seal-red hover:bg-seal-red hover:text-paper"
                            >
                              <Sparkles className="h-3 w-3" />
                              {preset.name.replace("Mành Decor ", "")}
                            </button>
                          ))}
                        </div>
                      </div>

                      <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-seal-red/45 bg-paper px-3 py-2 text-[11px] font-bold text-seal-red hover:bg-seal-red/5">
                        <Upload className="h-3.5 w-3.5" />
                        Tải ảnh cá nhân / logo riêng thành Charm 3D nổi
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            const reader = new FileReader();
                            reader.onload = () => {
                              const dataUrl = String(reader.result || "");
                              if (!dataUrl) return;
                              const newId = `custom-charm-${Date.now()}`;
                              const cleanName = file.name.replace(/\.[^.]+$/, "").slice(0, 28) || "Ảnh cá nhân";
                              setMotifs((prev) => [
                                ...prev,
                                {
                                  id: newId,
                                  code: "CUSTOM_PHOTO_CHARM",
                                  svgUrl: dataUrl,
                                  name: `Charm ảnh: ${cleanName}`,
                                  color: "ORIGINAL",
                                  scalePct: 36,
                                  rotationDeg: 0,
                                  xPct: 50,
                                  yPct: 48,
                                },
                              ]);
                              setSelectedMotifId(newId);
                              setSelectedLayer("motif");
                              setToolMode("move");
                              setViewMode("craft2d");
                            };
                            reader.readAsDataURL(file);
                            e.target.value = "";
                          }}
                        />
                      </label>

                      <div className="flex flex-wrap gap-1.5">
                        {[
                          { id: "all", label: `Tất cả (${CHARM_ITEMS.length})` },
                          { id: "tet", label: "Decor Tết" },
                          { id: "trungthu", label: "Trung Thu" },
                          { id: "hoala", label: "Hoa & Lá Hẹ" },
                          { id: "hoavan", label: "Gỗ May Mắn" },
                        ].map((cat) => (
                          <button
                            key={cat.id}
                            type="button"
                            onClick={() =>
                              setCharmCategory(cat.id as typeof charmCategory)
                            }
                            className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                              charmCategory === cat.id
                                ? "border-seal-red bg-seal-red text-paper"
                                : "border-ink-wood/20 bg-paper text-ink-wood hover:border-seal-red/50"
                            }`}
                          >
                            {cat.label}
                          </button>
                        ))}
                      </div>

                      <div className="grid max-h-96 grid-cols-2 gap-2 overflow-y-auto pr-1">
                        {CHARM_ITEMS.filter((m) => {
                          if (charmCategory !== "all" && m.category !== charmCategory) {
                            return false;
                          }
                          const q = patternSearchQuery
                            .normalize("NFD")
                            .replace(/[\u0300-\u036f]/g, "")
                            .replace(/đ/g, "d")
                            .toLowerCase()
                            .trim();
                          if (!q) return true;
                          const hay = `${m.name} ${m.culturalOrigin}`
                            .normalize("NFD")
                            .replace(/[\u0300-\u036f]/g, "")
                            .replace(/đ/g, "d")
                            .toLowerCase();
                          return hay.includes(q);
                        }).map((m) => (
                          <button
                            key={m.code}
                            type="button"
                            onClick={() => {
                              const pos = getSmartCharmPlacement(m.code, motifs);
                              const newId = `charm-${m.code}-${Date.now()}`;
                              const newLayer: MotifPlacement = {
                                id: newId,
                                code: m.code,
                                svgUrl: m.svgUrl,
                                name: m.name,
                                color: m.defaultColor || "ORIGINAL",
                                scalePct: pos.scalePct,
                                rotationDeg: pos.rotationDeg,
                                xPct: pos.xPct,
                                yPct: pos.yPct,
                              };
                              setMotifs((prev) => [...prev, newLayer]);
                              setSelectedMotifId(newId);
                              setSelectedLayer("motif");
                              setToolMode("move");
                              setViewMode("craft2d");
                            }}
                            className="flex flex-col items-center gap-1.5 rounded-lg border border-ink-wood/15 bg-linen/45 p-2.5 text-center transition-all hover:border-seal-red hover:bg-paper"
                          >
                            <img
                              src={m.svgUrl}
                              alt={m.name}
                              width={64}
                              height={64}
                              className="h-16 w-16 object-contain drop-shadow-sm"
                            />
                            <div className="text-[11px] font-bold leading-tight text-ink-wood">
                              {m.name}
                            </div>
                            <span className="rounded-full bg-ink-wood px-2.5 py-0.5 text-[10px] font-bold text-paper">
                              + Gắn Charm
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="rounded-md border border-amber-700/30 bg-amber-50 px-3 py-2 text-[11px] text-amber-950">
                        <strong>Mành Cọ Vẽ trực tiếp lên nan (Coming soon — Sắp ra mắt):</strong> Hiện tại các xưởng Đồng Thịnh chuyên dệt phôi mành trơn và gắn phụ kiện Decor nổi 3D. Các mẫu vẽ nét mực bên dưới chỉ dùng để tham khảo bố cục khi tính năng vẽ thủ công mở lại.
                      </div>
                      {/* Scenic Full-Blind Watercolor Plates */}
                      <div className="space-y-2 rounded-lg border border-ink-wood/15 bg-linen/50 p-3">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-ink-wood">
                        Tranh Thủy Mặc &amp; Dân Gian Nền Mành
                      </span>
                      {scenicArtworkCode !== "NONE" && (
                        <button
                          type="button"
                          onClick={() => setScenicArtworkCode("NONE")}
                          className="text-[11px] font-semibold text-seal-red hover:underline"
                        >
                          Tắt tranh nền
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      {artworksCatalog
                        .filter((art) => {
                          const q = patternSearchQuery
                            .normalize("NFD")
                            .replace(/[\u0300-\u036f]/g, "")
                            .replace(/đ/g, "d")
                            .toLowerCase()
                            .trim();
                          if (!q) return true;
                          const hay = `${art.name} ${art.originNote}`
                            .normalize("NFD")
                            .replace(/[\u0300-\u036f]/g, "")
                            .replace(/đ/g, "d")
                            .toLowerCase();
                          return hay.includes(q);
                        })
                        .map((art) => {
                        const active = scenicArtworkCode === art.code;
                        return (
                          <button
                            key={art.code}
                            type="button"
                            onClick={() => {
                              setScenicArtworkCode(art.code);
                              setBandStyle("none");
                            }}
                            className={`overflow-hidden rounded-md border text-left transition-all ${
                              active
                                ? "border-seal-red ring-1 ring-seal-red bg-paper font-bold"
                                : "border-ink-wood/15 bg-paper/75 hover:border-ink-wood/40"
                            }`}
                          >
                            <img
                              src={art.imageUrl}
                              alt={art.name}
                              className="h-20 w-full object-cover"
                            />
                            <div className="p-1.5 text-[11px] leading-tight text-ink-wood">
                              {art.name}
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {/* Upload Custom Image straight into Persistent Studio Library */}
                    <div className="mt-3 space-y-2 rounded-lg border border-dashed border-ink-wood/25 bg-paper/75 p-2.5">
                      <div className="font-bold text-ink-wood">
                        + Thêm ảnh vẽ / tranh riêng vào Thư viện Studio
                      </div>
                      <input
                        value={customArtTitle}
                        onChange={(e) => setCustomArtTitle(e.target.value)}
                        placeholder="Tên mẫu tranh (VD: Rồng Chầu Mặt Nguyệt)"
                        className="w-full rounded border border-ink-wood/20 bg-paper px-2.5 py-1.5 text-xs"
                      />
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <label className="inline-flex cursor-pointer items-center gap-1 rounded border border-ink-wood/20 bg-linen px-2.5 py-1 text-[11px] font-semibold hover:bg-palm-gold/25">
                          <Upload className="h-3.5 w-3.5 text-seal-red" />
                          {customArtDataUrl ? "Đã chọn 1 ảnh" : "Chọn file ảnh..."}
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              const reader = new FileReader();
                              reader.onload = () => {
                                setCustomArtDataUrl(String(reader.result || ""));
                                if (!customArtTitle.trim()) {
                                  setCustomArtTitle(file.name.replace(/\.[^.]+$/, ""));
                                }
                              };
                              reader.readAsDataURL(file);
                            }}
                          />
                        </label>
                        <label className="flex items-center gap-1 text-[11px] text-ink-earth">
                          <input
                            type="checkbox"
                            checked={customArtExtractBg}
                            onChange={(e) => setCustomArtExtractBg(e.target.checked)}
                            className="accent-seal-red"
                          />
                          Tách nền trắng (nét mực)
                        </label>
                      </div>
                      {customArtDataUrl && (
                        <button
                          type="button"
                          disabled={uploadingArt}
                          onClick={async () => {
                            if (!customArtDataUrl || !customArtTitle.trim()) return;
                            setUploadingArt(true);
                            try {
                              const r = await fetch("/api/studio/artworks", {
                                method: "POST",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({
                                  name: customArtTitle.trim(),
                                  imageDataUrl: customArtDataUrl,
                                  extractLineArt: customArtExtractBg,
                                }),
                              });
                              const j = await r.json();
                              if (j.success && j.data?.artwork) {
                                const added = j.data.artwork as ScenicArtworkOption;
                                setArtworksCatalog((prev) => [added, ...prev]);
                                setScenicArtworkCode(added.code);
                                setBandStyle("none");
                                setCustomArtTitle("");
                                setCustomArtDataUrl(null);
                              } else {
                                setErrorMsg(j.error?.message || "Không lưu được ảnh vào thư viện.");
                              }
                            } finally {
                              setUploadingArt(false);
                            }
                          }}
                          className="w-full rounded bg-seal-red py-1.5 text-[11px] font-bold text-paper hover:bg-ink-wood disabled:opacity-60"
                        >
                          {uploadingArt ? "Đang tách nền & lưu..." : "Lưu vào thư viện & áp lên mành"}
                        </button>
                      )}
                    </div>

                    {scenicArtworkCode !== "NONE" && (
                      <label className="flex flex-col gap-1 pt-1 text-[11px] font-semibold text-ink-wood">
                        Độ đậm mực thấm nan ({scenicOpacity}%)
                        <input
                          type="range"
                          min={30}
                          max={100}
                          step={5}
                          value={scenicOpacity}
                          onChange={(e) => setScenicOpacity(Number(e.target.value))}
                          className="accent-seal-red"
                        />
                      </label>
                    )}
                  </div>

                  <div className="border-t border-ink-wood/15 pt-3">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="font-bold text-ink-wood">
                        Hình khối cơ bản &amp; Tô màu
                      </span>
                      <span className="text-[10px] text-ink-earth">
                        Kéo · Phóng · Đổi màu tự do
                      </span>
                    </div>
                    <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-7">
                      {[
                        { code: "SHAPE_CIRCLE", name: "Hình tròn", svgUrl: "/assets/shapes/circle.svg" },
                        { code: "SHAPE_RING", name: "Vòng tròn", svgUrl: "/assets/shapes/circle-ring.svg" },
                        { code: "SHAPE_SQUARE", name: "Hình vuông", svgUrl: "/assets/shapes/square.svg" },
                        { code: "SHAPE_TRIANGLE", name: "Tam giác", svgUrl: "/assets/shapes/triangle.svg" },
                        { code: "SHAPE_DIAMOND", name: "Hình thoi", svgUrl: "/assets/shapes/diamond.svg" },
                        { code: "SHAPE_STAR", name: "Ngôi sao", svgUrl: "/assets/shapes/star.svg" },
                        { code: "SHAPE_FRAME", name: "Khung viền", svgUrl: "/assets/shapes/frame-border.svg" },
                      ].map((sh) => (
                        <button
                          key={sh.code}
                          type="button"
                          onClick={() => {
                            const newId = `shape-${sh.code}-${Date.now()}`;
                            setMotifs((prev) => [
                              ...prev,
                              {
                                id: newId,
                                code: sh.code,
                                svgUrl: sh.svgUrl,
                                name: sh.name,
                                color: selectedMotif?.color || "#9B3528",
                                scalePct: 36,
                                rotationDeg: 0,
                                xPct: 50,
                                yPct: 45,
                              },
                            ]);
                            setSelectedMotifId(newId);
                            setSelectedLayer("motif");
                            setToolMode("move");
                            setViewMode("craft2d");
                          }}
                          className="flex flex-col items-center gap-1 rounded-md border border-ink-wood/15 bg-paper p-1.5 text-[10px] font-medium text-ink-wood hover:border-seal-red hover:bg-palm-gold/20"
                          title={`Thêm ${sh.name}`}
                        >
                          <img src={sh.svgUrl} alt={sh.name} className="h-6 w-6 object-contain" />
                          <span className="truncate w-full text-center">{sh.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-ink-wood/15 pt-3">
                    <span className="font-bold text-ink-wood">
                      Hoa Văn Cổ &amp; Họa Tiết Vẽ Mực
                    </span>
                    {motifs.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setMotifs([]);
                          setSelectedMotifId(null);
                        }}
                        className="text-[11px] font-semibold text-seal-red hover:underline"
                      >
                        Xóa hết lớp ({motifs.length})
                      </button>
                    )}
                  </div>

                  {/* Painted/ink pattern motifs only */}
                  <div className="max-h-72 space-y-1.5 overflow-y-auto pr-1">
                    {PAINTED_PATTERN_ITEMS.filter((m) => {
                      const q = patternSearchQuery
                        .normalize("NFD")
                        .replace(/[\u0300-\u036f]/g, "")
                        .replace(/đ/g, "d")
                        .toLowerCase()
                        .trim();
                      if (!q) return true;
                      const hay = `${m.name} ${m.culturalOrigin}`
                        .normalize("NFD")
                        .replace(/[\u0300-\u036f]/g, "")
                        .replace(/đ/g, "d")
                        .toLowerCase();
                      return hay.includes(q);
                    }).map((m) => (
                      <button
                        key={m.code}
                        type="button"
                        onClick={() => {
                          const offset = (motifs.length % 3) * 14 - 10;
                          const newId = `pattern-${m.code}-${Date.now()}`;
                          const newLayer: MotifPlacement = {
                            id: newId,
                            code: m.code,
                            svgUrl: m.svgUrl,
                            name: m.name,
                            color: m.defaultColor || "#2D1F16",
                            scalePct: 44,
                            rotationDeg: 0,
                            xPct: Math.max(20, Math.min(80, 50 + offset)),
                            yPct: Math.max(20, Math.min(78, 36 + (motifs.length % 3) * 16)),
                          };
                          setMotifs((prev) => [...prev, newLayer]);
                          setSelectedMotifId(newId);
                          setSelectedLayer("motif");
                          setToolMode("move");
                          setViewMode("craft2d");
                        }}
                        className="flex w-full items-center justify-between gap-3 rounded-md border border-ink-wood/15 bg-linen/45 p-2 text-left transition-colors hover:border-seal-red/50 hover:bg-linen"
                      >
                        <div className="flex items-center gap-2.5">
                          <img
                            src={m.svgUrl}
                            alt={m.name}
                            width={40}
                            height={40}
                            className="h-10 w-10 rounded bg-paper p-1 object-contain"
                          />
                          <div>
                            <div className="font-semibold text-ink-wood">{m.name}</div>
                            <div className="text-[10px] text-ink-earth">
                              {m.culturalOrigin}
                            </div>
                          </div>
                        </div>
                        <span className="shrink-0 rounded bg-ink-wood px-2 py-1 text-[10px] font-bold text-paper">
                          + Vẽ hoa văn
                        </span>
                      </button>
                    ))}
                  </div>
                    </>
                  )}

                  {/* Active motif layers list */}
                  {motifs.length > 0 && (
                    <div className="space-y-1.5 rounded-md border border-ink-wood/15 bg-paper p-2.5">
                      <div className="text-[11px] font-bold text-ink-wood">
                        Lớp đang ghép trên mành (bấm để chọn chỉnh):
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {motifs.map((m, i) => (
                          <div
                            key={m.id}
                            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
                              selectedMotif?.id === m.id
                                ? "border-seal-red bg-seal-red text-paper"
                                : "border-ink-wood/20 bg-linen text-ink-wood"
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => setSelectedMotifId(m.id)}
                            >
                              #{i + 1} {m.name.split(" ")[0]}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setMotifs((prev) => prev.filter((x) => x.id !== m.id));
                                if (selectedMotifId === m.id) setSelectedMotifId(null);
                              }}
                              className="ml-1 opacity-75 hover:opacity-100"
                              title="Xóa họa tiết này"
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Controls for currently selected motif: Color, Zoom Scale, Rotation */}
                  {selectedMotif && (
                    <div className="space-y-3 rounded-md bg-linen/75 p-3">
                      <div className="flex items-center justify-between font-bold text-ink-wood">
                        <span>Chỉnh lớp: {selectedMotif.name}</span>
                        <button
                          type="button"
                          onClick={() => {
                            const dupId = `motif-dup-${Date.now()}`;
                            setMotifs((prev) => [
                              ...prev,
                              {
                                ...selectedMotif,
                                id: dupId,
                                xPct: Math.min(82, selectedMotif.xPct + 10),
                                yPct: Math.min(80, selectedMotif.yPct + 10),
                              },
                            ]);
                            setSelectedMotifId(dupId);
                          }}
                          className="rounded border border-ink-wood/25 bg-paper px-2 py-0.5 text-[10px] font-semibold hover:bg-palm-gold/30"
                        >
                          Nhân đôi
                        </button>
                      </div>

                      {selectedMotif.svgUrl.startsWith("/assets/charms/") ? (
                        <div className="rounded border border-ink-wood/15 bg-paper px-2.5 py-1.5 text-[11px] font-medium text-ink-earth">
                          Charm nổi 3D vật lý (giữ nguyên màu gỗ/sơn chuẩn thủ công — chỉ phóng to, thu nhỏ &amp; xoay vị trí gắn).
                        </div>
                      ) : (
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold">Tô màu nét vẽ:</span>
                          {INK_COLORS.map((ink) => (
                            <button
                              key={ink.hex}
                              type="button"
                              onClick={() =>
                                setMotifs((prev) =>
                                  prev.map((m) =>
                                    m.id === selectedMotif.id
                                      ? { ...m, color: ink.hex }
                                      : m
                                  )
                                )
                              }
                              className={`h-6 w-6 rounded-full border-2 ${
                                selectedMotif.color === ink.hex
                                  ? "border-seal-red scale-110"
                                  : "border-paper"
                              }`}
                              style={{ backgroundColor: ink.hex }}
                            />
                          ))}
                          <input
                            type="color"
                            value={selectedMotif.color.startsWith("#") ? selectedMotif.color : "#2D1F16"}
                            onChange={(e) => {
                              const hex = e.target.value;
                              setMotifs((prev) =>
                                prev.map((m) =>
                                  m.id === selectedMotif.id ? { ...m, color: hex } : m
                                )
                              );
                            }}
                            aria-label="Chọn màu tự do cho họa tiết"
                            className="h-6 w-7 cursor-pointer rounded border border-ink-wood/20 bg-transparent"
                          />
                        </div>
                      )}

                      <label className="flex flex-col gap-1 font-semibold">
                        <div className="flex items-center justify-between">
                          <span>
                            Kích thước Charm ({selectedMotif.scalePct}% ≈{" "}
                            <strong className="text-seal-red">
                              {Math.round(((selectedMotif.scalePct / 100) * metrics.widthCm) * 10) / 10} cm
                            </strong>
                            )
                          </span>
                          <div className="flex gap-1">
                            <button
                              type="button"
                              onClick={() =>
                                setMotifs((prev) =>
                                  prev.map((m) =>
                                    m.id === selectedMotif.id
                                      ? { ...m, scalePct: Math.max(15, m.scalePct - 10) }
                                      : m
                                  )
                                )
                              }
                              className="rounded border border-ink-wood/20 bg-paper px-2 py-0.5"
                            >
                              -
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setMotifs((prev) =>
                                  prev.map((m) =>
                                    m.id === selectedMotif.id
                                      ? { ...m, scalePct: Math.min(150, m.scalePct + 10) }
                                      : m
                                  )
                                )
                              }
                              className="rounded border border-ink-wood/20 bg-paper px-2 py-0.5"
                            >
                              +
                            </button>
                          </div>
                        </div>
                        <input
                          type="range"
                          min={15}
                          max={150}
                          value={selectedMotif.scalePct}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            setMotifs((prev) =>
                              prev.map((m) =>
                                m.id === selectedMotif.id ? { ...m, scalePct: val } : m
                              )
                            );
                          }}
                          className="accent-seal-red"
                        />
                      </label>

                      <label className="flex flex-col gap-1 font-semibold">
                        <span>Xoay góc ({selectedMotif.rotationDeg || 0}°)</span>
                        <input
                          type="range"
                          min={-180}
                          max={180}
                          step={5}
                          value={selectedMotif.rotationDeg || 0}
                          onChange={(e) => {
                            const rot = Number(e.target.value);
                            setMotifs((prev) =>
                              prev.map((m) =>
                                m.id === selectedMotif.id
                                  ? { ...m, rotationDeg: rot }
                                  : m
                              )
                            );
                          }}
                          className="accent-palm-deep"
                        />
                      </label>

                      {((selectedMotif.scalePct / 100) * metrics.widthCm > metrics.widthCm * 0.82 ||
                        (selectedMotif.scalePct / 100) * metrics.widthCm > metrics.heightCm * 0.82) && (
                        <div className="rounded border border-amber-600/35 bg-amber-50 px-2.5 py-2 text-[11px] font-semibold text-amber-900">
                          Charm đang khá lớn so với khổ mành ({metrics.widthCm}×{metrics.heightCm} cm) — nên thu nhỏ dưới 80% để dễ gắn nổi 3D cân đối.
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {activeTab === "text" && (
                <div className="space-y-3">
                  <label className="block font-bold text-ink-wood">
                    Chữ nổi 3D / Thư pháp (hỗ trợ xuống dòng)
                    <textarea
                      rows={2}
                      value={textLayer.text}
                      onChange={(e) =>
                        setTextLayer((p) => ({ ...p, text: e.target.value }))
                      }
                      placeholder={"VD: Xuân Sáng Tạo\nTết Khởi Nghiệp"}
                      className="mt-1 w-full rounded-md border border-ink-wood/20 bg-linen/50 px-3 py-2 text-sm font-semibold"
                    />
                  </label>

                  <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                    <button
                      type="button"
                      onClick={() =>
                        setTextLayer((p) => ({
                          ...p,
                          foamexCut: true,
                          fontId: "bevietnam",
                          orientation: "horizontal",
                          xPct: 50,
                          yPct: 24,
                          color: "#E01B16",
                        }))
                      }
                      className={`rounded-md border px-2.5 py-2 font-bold ${
                        textLayer.foamexCut
                          ? "border-seal-red bg-seal-red text-paper"
                          : "border-ink-wood/20 bg-linen text-ink-wood"
                      }`}
                    >
                      Chữ cắt Foamex nổi 3D
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setTextLayer((p) => ({
                          ...p,
                          foamexCut: false,
                          fontId: p.fontId === "bevietnam" ? "charm" : p.fontId,
                        }))
                      }
                      className={`rounded-md border px-2.5 py-2 font-bold ${
                        !textLayer.foamexCut
                          ? "border-ink-wood bg-ink-wood text-paper"
                          : "border-ink-wood/20 bg-linen text-ink-wood"
                      }`}
                    >
                      Thư pháp khắc gỗ
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5">
                    {FONT_STYLES.map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() =>
                          setTextLayer((p) => ({ ...p, fontId: f.id }))
                        }
                        className={`rounded-md border px-3 py-2 text-left ${
                          textLayer.fontId === f.id
                            ? "border-seal-red bg-seal-red/10 font-bold"
                            : "border-ink-wood/15 bg-linen/40"
                        }`}
                      >
                        <div style={{ fontFamily: f.cssFamily }} className="text-sm">
                          {f.label}
                        </div>
                      </button>
                    ))}
                  </div>

                  {/* Zoom Font Size & Rotate Controls */}
                  <div className="space-y-2 rounded-md bg-linen/70 p-3">
                    <label className="flex flex-col gap-1 font-semibold text-ink-wood">
                      <div className="flex items-center justify-between">
                        <span>Phóng to / Cỡ chữ ({textLayer.fontSize} px)</span>
                        <div className="flex gap-1">
                          <button
                            type="button"
                            onClick={() =>
                              setTextLayer((p) => ({
                                ...p,
                                fontSize: Math.max(18, p.fontSize - 6),
                              }))
                            }
                            className="rounded border border-ink-wood/20 bg-paper px-2 py-0.5"
                          >
                            -
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setTextLayer((p) => ({
                                ...p,
                                fontSize: Math.min(115, p.fontSize + 6),
                              }))
                            }
                            className="rounded border border-ink-wood/20 bg-paper px-2 py-0.5"
                          >
                            +
                          </button>
                        </div>
                      </div>
                      <input
                        type="range"
                        min={18}
                        max={115}
                        step={2}
                        value={textLayer.fontSize}
                        onChange={(e) =>
                          setTextLayer((p) => ({
                            ...p,
                            fontSize: Number(e.target.value),
                          }))
                        }
                        className="accent-seal-red"
                      />
                    </label>

                    <label className="flex flex-col gap-1 font-semibold text-ink-wood">
                      <span>Xoay chữ ({textLayer.rotationDeg || 0}°)</span>
                      <input
                        type="range"
                        min={-45}
                        max={45}
                        step={3}
                        value={textLayer.rotationDeg || 0}
                        onChange={(e) =>
                          setTextLayer((p) => ({
                            ...p,
                            rotationDeg: Number(e.target.value),
                          }))
                        }
                        className="accent-palm-deep"
                      />
                    </label>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-ink-wood">Màu chữ:</span>
                    {INK_COLORS.map((ink) => (
                      <button
                        key={ink.hex}
                        type="button"
                        onClick={() =>
                          setTextLayer((p) => ({ ...p, color: ink.hex }))
                        }
                        className={`h-6 w-6 rounded-full border-2 ${
                          textLayer.color === ink.hex
                            ? "border-seal-red scale-110"
                            : "border-paper"
                        }`}
                        style={{ backgroundColor: ink.hex }}
                      />
                    ))}
                    <input
                      type="color"
                      value={textLayer.color}
                      onChange={(e) =>
                        setTextLayer((p) => ({ ...p, color: e.target.value }))
                      }
                      aria-label="Chọn màu tự do cho chữ"
                      className="h-6 w-7 cursor-pointer rounded border border-ink-wood/20 bg-transparent"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setTextLayer((p) => ({
                          ...p,
                          orientation:
                            p.orientation === "horizontal"
                              ? "vertical"
                              : "horizontal",
                        }))
                      }
                      className="rounded-md border border-ink-wood/20 bg-linen py-2 font-semibold"
                    >
                      Xếp: {textLayer.orientation === "horizontal" ? "Ngang" : "Dọc liễn"}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setTextLayer((p) => ({
                          ...p,
                          hasSealStamp: !p.hasSealStamp,
                        }))
                      }
                      className="rounded-md border border-ink-wood/20 bg-linen py-2 font-semibold"
                    >
                      Ấn triện: {textLayer.hasSealStamp ? "Bật" : "Tắt"}
                    </button>
                  </div>

                  <label className="flex items-center gap-2 font-medium text-ink-earth">
                    <input
                      type="checkbox"
                      checked={snapToInterStitch}
                      onChange={(e) => setSnapToInterStitch(e.target.checked)}
                      className="accent-seal-red"
                    />
                    Tự căn chữ vào giữa khe cột chỉ dọc
                  </label>
                </div>
              )}

              {activeTab === "draw" && (
                <div className="space-y-3 rounded-md border border-palm-green/35 bg-palm-green/10 p-4">
                  <div className="font-bold text-palm-deep">
                    Chuyển ảnh chụp / Logo thành nét khắc đơn sắc
                  </div>
                  <p className="text-ink-earth">
                    Tách nền sáng tự động ngay trên trình duyệt để in lên mặt
                    nan cọ.
                  </p>
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-paper px-4 py-2 font-semibold text-ink-wood shadow-sm">
                    <Upload className="h-3.5 w-3.5 text-seal-red" />
                    Tải ảnh từ máy
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleUploadPhotoStencil}
                      className="hidden"
                    />
                  </label>

                  {photoImg && (
                    <div className="space-y-2 pt-2">
                      <label className="flex flex-col gap-1 font-semibold">
                        Ngưỡng tách nét ({stencilThreshold})
                        <input
                          type="range"
                          min={60}
                          max={215}
                          value={stencilThreshold}
                          onChange={(e) =>
                            setStencilThreshold(Number(e.target.value))
                          }
                          className="accent-seal-red"
                        />
                      </label>
                      <div className="flex items-center justify-between">
                        <div className="flex gap-2">
                          {INK_COLORS.slice(0, 3).map((ink) => (
                            <button
                              key={ink.hex}
                              type="button"
                              onClick={() => setStencilInkColor(ink.hex)}
                              className="h-5 w-5 rounded-full border border-ink-wood"
                              style={{ backgroundColor: ink.hex }}
                            />
                          ))}
                        </div>
                        <button
                          type="button"
                          onClick={() => setStencilEnabled(false)}
                          className="font-semibold text-seal-red underline"
                        >
                          Ẩn ảnh tách nét
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Assembly Mode: DIY Kit vs Pre-assembled 3D Relief */}
            <div className="mt-5 border-t border-ink-wood/15 pt-4">
              <div className="mb-2 text-xs font-bold text-ink-wood">
                Hình thức nhận Bộ Phụ Kiện Decor Nổi 3D
              </div>
              <div className="space-y-2 text-xs">
                {ASSEMBLY_MODE_OPTIONS.map((opt) => (
                  <label
                    key={opt.code}
                    className={`flex cursor-pointer items-start gap-2.5 rounded-lg border p-2.5 transition-colors ${
                      assemblyMode === opt.code
                        ? "border-seal-red bg-seal-red/10"
                        : "border-ink-wood/15 bg-linen/45"
                    }`}
                  >
                    <input
                      type="radio"
                      name="assemblyMode"
                      checked={assemblyMode === opt.code}
                      onChange={() => setAssemblyMode(opt.code)}
                      className="mt-0.5 accent-seal-red"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2 font-bold text-ink-wood">
                        <span>{opt.label}</span>
                        <span className="shrink-0 tabular-nums text-seal-red">
                          {opt.addonPrice === 0 ? "+0đ" : `+${formatVnd(opt.addonPrice)}`}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] leading-snug text-ink-earth">
                        {opt.description}
                      </p>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {lightboxUrl && (
        <div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-ink-wood/90 p-4 backdrop-blur-sm"
          onClick={() => setLightboxUrl(null)}
        >
          <div
            className="relative flex max-h-[92vh] w-full max-w-4xl flex-col items-center rounded-2xl border border-paper/15 bg-paper p-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex w-full items-center justify-between border-b border-ink-wood/12 pb-2">
              <div className="text-sm font-bold text-ink-wood">
                Xem Toàn Cảnh Tác Phẩm ({metrics.widthCm} × {metrics.heightCm} cm · ~{formatVnd(estimatedPrice)})
              </div>
              <button
                type="button"
                onClick={() => setLightboxUrl(null)}
                className="inline-flex items-center gap-1 rounded-full bg-ink-wood px-3 py-1.5 text-xs font-bold text-paper hover:bg-seal-red"
              >
                <X className="h-4 w-4" /> Đóng
              </button>
            </div>
            <div className="flex max-h-[78vh] w-full items-center justify-center overflow-auto rounded-xl bg-linen/50 p-3">
              <img
                src={lightboxUrl}
                alt="Bản thiết kế mành cọ phóng to toàn màn hình"
                className="max-h-[74vh] w-auto max-w-full rounded shadow-heritage object-contain"
              />
            </div>
          </div>
        </div>
      )}

      {camModalOpen && (
        <LiveCameraTryOnModal
          open={camModalOpen}
          previewDataUrl={renderedPreviewUrl}
          widthCm={metrics.widthCm}
          heightCm={metrics.heightCm}
          onClose={() => setCamModalOpen(false)}
          onCaptureMockup={(dataUrl) => setCameraMockupUrl(dataUrl)}
        />
      )}
    </div>
  );
}

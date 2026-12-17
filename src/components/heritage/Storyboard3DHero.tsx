"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import {
  motion,
  AnimatePresence,
  useScroll,
  useMotionValueEvent,
} from "framer-motion";
import { ArrowRight, Sun, RotateCw, ChevronDown } from "lucide-react";
import { HERO_SHOWCASE_PRESETS } from "@/lib/showcase-presets";
import { renderShowcaseBlindTexture } from "@/lib/showcase-texture";
import { SLAT_COLORS, WOOD_RAILS } from "@/lib/domain";
import {
  SafeViewTransition,
  TransitionLink,
  triggerViewTransition,
} from "@/components/ui/DirectionalTransition";

const PalmBlindR3FScene = dynamic(
  () =>
    import("@/components/three/PalmBlindR3FScene").then(
      (m) => m.PalmBlindR3FScene
    ),
  { ssr: false }
);

const STORY_CHAPTERS = [
  {
    id: 0,
    tag: "Làng Bầng · Định Hóa · Thái Nguyên",
    title: "Mành Cọ Decor Đồng Thịnh",
    body: "Chẻ từ cật cuống cọ vùng cao, phơi nắng vàng đan thành phôi mành tự nhiên rồi gắn phụ kiện trang trí nổi 3D — che nắng dịu, lọc gió mát và giữ trọn hồn quê trong ngôi nhà bạn.",
  },
  {
    id: 1,
    tag: "Cấu tạo thủ công",
    title: "Bốn Lớp Gắn Kết Tự Nhiên",
    body: "Nan cọ chẻ mịn xếp đều giữ khe thoáng, đan chặt cùng cột chỉ cotton mộc, phối phụ kiện decor nổi 3D và kẹp chắc bằng đôi thanh nẹp gỗ tự nhiên.",
  },
  {
    id: 2,
    tag: "Dẻo dai bốn mùa",
    title: "Kéo Cuộn Nhẹ Nhàng Mỗi Ngày",
    body: "Nhờ cật cọ bánh tẻ đủ độ dẻo, tấm mành dễ dàng cuộn gọn đón nắng sớm và buông phẳng êm ái mỗi trưa hè mà không giòn gãy.",
  },
] as const;

export function Storyboard3DHero({
  onOpenVisitModal,
}: {
  onOpenVisitModal: () => void;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [presetIdx, setPresetIdx] = useState(0);
  const [textureUrl, setTextureUrl] = useState<string | null>(null);
  const [sunlightBoost, setSunlightBoost] = useState(true);
  const [autoSway, setAutoSway] = useState(true);
  const [scrollPct, setScrollPct] = useState(0);
  const [activeChapter, setActiveChapter] = useState(0);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    setScrollPct(latest);
    if (latest < 0.34) setActiveChapter(0);
    else if (latest < 0.68) setActiveChapter(1);
    else setActiveChapter(2);
  });

  const explodeAmount =
    scrollPct > 0.3 && scrollPct < 0.68
      ? Math.sin(((scrollPct - 0.3) / 0.38) * Math.PI)
      : 0;

  const rollProgress =
    scrollPct >= 0.68
      ? Math.sin(((scrollPct - 0.68) / 0.32) * Math.PI) * 0.42
      : 0;

  const storyMode =
    activeChapter === 1
      ? "exploded"
      : activeChapter === 2
        ? "rollup"
        : "assembled";

  const preset = HERO_SHOWCASE_PRESETS[presetIdx];
  const baseHex =
    SLAT_COLORS.find((c) => c.code === preset.baseColor)?.hex || "#C8B87E";
  const bandHex =
    SLAT_COLORS.find((c) => c.code === preset.bandColor)?.hex || "#D6C38B";
  const railHex =
    WOOD_RAILS.find((r) => r.code === preset.woodRailCode)?.hex || "#3D2B1F";

  useEffect(() => {
    let cancelled = false;
    renderShowcaseBlindTexture(preset, { surfaceOnly: true }).then((url) => {
      if (!cancelled && url) setTextureUrl(url);
    });
    return () => {
      cancelled = true;
    };
  }, [preset]);

  function selectPreset(nextIdx: number) {
    if (nextIdx === presetIdx) return;
    const dir = nextIdx > presetIdx ? "slide-next" : "slide-prev";
    triggerViewTransition(dir, () => {
      setPresetIdx(nextIdx);
    });
  }

  const chapterMeta = STORY_CHAPTERS[activeChapter] || STORY_CHAPTERS[0];

  return (
    <div
      id="hero-stage"
      ref={containerRef}
      className="relative border-b border-ink-wood/12 bg-paper lg:min-h-[165vh]"
    >
      <section className="relative bg-paper py-10 sm:py-14 lg:sticky lg:top-16 lg:flex lg:min-h-[calc(100vh-4rem)] lg:items-center">
        {/* Soft warm sunlit aura */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-0 top-1/2 h-[540px] w-[540px] -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(214,195,139,0.28)_0%,rgba(245,241,232,0)_70%)]"
        />

        <div className="relative mx-auto grid w-full max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12">
          {/* LEFT: Clean, Concise Vietnamese Editorial Copy */}
          <div className="space-y-6 lg:col-span-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={chapterMeta.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.32 }}
                className="space-y-3"
              >
                <p className="text-xs font-semibold uppercase tracking-widest text-seal-red">
                  {chapterMeta.tag}
                </p>
                <h1 className="font-display text-4xl font-bold leading-[1.15] text-ink-wood sm:text-5xl">
                  {chapterMeta.title}
                </h1>
                <p className="max-w-lg font-serif text-base leading-relaxed text-ink-earth sm:text-lg">
                  {chapterMeta.body}
                </p>
              </motion.div>
            </AnimatePresence>

            {/* Clean Sample Selector */}
            <div className="space-y-3 border-t border-ink-wood/12 pt-5">
              <div className="text-xs font-semibold text-ink-earth">
                Chọn mẫu mành cọ Decor để xem trước (mành vẽ trực tiếp đang phát triển — sắp ra mắt):
              </div>
              <div className="flex flex-wrap gap-2">
                {HERO_SHOWCASE_PRESETS.map((item, idx) => {
                  const swatch =
                    SLAT_COLORS.find((c) => c.code === item.baseColor)?.hex ||
                    "#C8B87E";
                  const active = idx === presetIdx;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => selectPreset(idx)}
                      className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all ${
                        active
                          ? "border-ink-wood bg-ink-wood text-paper shadow-sm"
                          : "border-ink-wood/20 bg-linen/70 text-ink-wood hover:border-seal-red/50"
                      }`}
                    >
                      <span
                        className="h-2.5 w-2.5 rounded-full border border-paper/40"
                        style={{ backgroundColor: swatch }}
                      />
                      {item.name}
                    </button>
                  );
                })}
              </div>

              <SafeViewTransition
                enter={{
                  "slide-next": "slide-from-right",
                  "slide-prev": "slide-from-left",
                  default: "fade-in",
                }}
                exit={{
                  "slide-next": "slide-to-left",
                  "slide-prev": "slide-to-right",
                  default: "fade-out",
                }}
                default="none"
              >
                <p
                  key={preset.id}
                  className="border-l-2 border-seal-red pl-3 text-sm leading-relaxed text-ink-wood/85"
                >
                  {preset.summary}
                </p>
              </SafeViewTransition>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <TransitionLink
                href={`/studio?showcase=${preset.id}`}
                direction="nav-forward"
                className="inline-flex items-center gap-2 rounded-md bg-seal-red px-6 py-3 text-sm font-bold text-paper transition-colors hover:bg-ink-wood"
              >
                Tự thiết kế từ mẫu này
                <ArrowRight className="h-4 w-4" />
              </TransitionLink>

              <button
                type="button"
                onClick={onOpenVisitModal}
                className="rounded-md border border-ink-wood/25 bg-linen px-5 py-3 text-sm font-semibold text-ink-wood transition-colors hover:bg-palm-gold/30"
              >
                Đặt lịch ghé làng nghề
              </button>
            </div>
          </div>

          {/* RIGHT: Clean, Borderless 3D Palm Blind Stage */}
          <div className="relative lg:col-span-6">
            <PalmBlindR3FScene
              textureUrl={textureUrl}
              charms={preset.decorCharms || []}
              textLayers={
                preset.text.trim()
                  ? (() => {
                      const isBanner =
                        preset.textStyle === "banner_foamex" ||
                        preset.id === "xuan_sang_tao_trung_hoi";
                      return [
                        {
                          id: `hero-txt-${preset.id}`,
                          text: preset.text,
                          fontId: preset.fontId,
                          color: preset.inkColor,
                          xPct: isBanner ? 50 : 81,
                          yPct: isBanner ? 24 : 27,
                          fontSizePct: isBanner ? 7.4 : 8.2,
                          orientation: isBanner ? "horizontal" : "vertical",
                          foamexCut: isBanner,
                          hasSealStamp: !isBanner,
                        },
                      ];
                    })()
                  : []
              }
              aspectRatio={1.42}
              baseSlatHex={baseHex}
              bandHex={bandHex}
              woodRailHex={railHex}
              stitchCols={preset.widthCm >= 70 ? 7 : 5}
              sunlightBoost={sunlightBoost}
              autoSway={autoSway}
              storyMode={storyMode}
              explodeAmount={explodeAmount}
              scrollProgress={scrollPct}
              rollProgress={rollProgress}
              showTassels={preset.showTassels}
              showChimes={preset.showChimes}
              showBrocade={preset.showBrocade}
              showQrTag={true}
              showCallouts={activeChapter === 1}
              enableZoom={false}
            />

            <div className="mt-2 flex items-center justify-between text-xs text-ink-earth">
              <span className="hidden items-center gap-1.5 lg:inline-flex">
                <ChevronDown className="h-3.5 w-3.5 animate-bounce text-seal-red" />
                Lướt nhẹ để xoay và tách lớp mành cọ
              </span>
              <div className="ml-auto flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSunlightBoost((v) => !v)}
                  className="inline-flex items-center gap-1 rounded-full px-3 py-1 hover:bg-linen hover:text-ink-wood"
                >
                  <Sun className="h-3.5 w-3.5" />
                  {sunlightBoost ? "Nắng mai" : "Ánh dịu"}
                </button>
                <button
                  type="button"
                  onClick={() => setAutoSway((v) => !v)}
                  className="inline-flex items-center gap-1 rounded-full px-3 py-1 hover:bg-linen hover:text-ink-wood"
                >
                  <RotateCw className="h-3.5 w-3.5" />
                  {autoSway ? "Đung đưa nhẹ" : "Giữ yên"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

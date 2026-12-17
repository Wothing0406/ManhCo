"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, ChevronLeft, ChevronRight, ArrowRight, ZoomIn } from "lucide-react";
import { HERO_SHOWCASE_PRESETS } from "@/lib/showcase-presets";
import { renderShowcaseBlindTexture } from "@/lib/showcase-texture";
import { TransitionLink } from "@/components/ui/DirectionalTransition";

/**
 * MengToSketchbookSection
 * Adapted from MengToSketchbookLandingPage:
 * - Soft botanical Điệp-paper atmosphere (#F5F1E8, zero harsh contrast/glare)
 * - Open two-page craft sketchbook spread with curled page turns
 * - Real draggable brass-ring magnifying loupe (2.2x / 3.0x) to inspect 3mm palm fibers & watercolor pigment
 * - Editorial index linking directly into Studio with the chosen scenic plate
 */
export function MengToSketchbookSection() {
  const [plateIdx, setPlateIdx] = useState(0);
  const [flipDir, setFlipDir] = useState<1 | -1>(1);
  const [plateTextures, setPlateTextures] = useState<Record<string, string>>({});

  // Draggable Magnifier State (0..1 relative to the plate image container)
  const [loupeEnabled, setLoupeEnabled] = useState(true);
  const [zoomScale, setZoomScale] = useState<2.2 | 3>(2.2);
  const [loupePos, setLoupePos] = useState({ x: 0.48, y: 0.52 });
  const [isDragging, setIsDragging] = useState(false);
  const plateBoxRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all(
      HERO_SHOWCASE_PRESETS.map(async (preset) => {
        const url = await renderShowcaseBlindTexture(preset);
        return [preset.id, url] as const;
      })
    ).then((entries) => {
      if (!active) return;
      const map: Record<string, string> = {};
      for (const [id, url] of entries) {
        if (url) map[id] = url;
      }
      setPlateTextures(map);
    });
    return () => {
      active = false;
    };
  }, []);

  const currentPreset = HERO_SHOWCASE_PRESETS[plateIdx];
  const currentImg = plateTextures[currentPreset.id] || "/images/artworks/son-thuy-dinh-hoa.jpg";

  function goPlate(nextIdx: number) {
    if (nextIdx === plateIdx) return;
    setFlipDir(nextIdx > plateIdx ? 1 : -1);
    setPlateIdx(nextIdx);
  }

  function updateLoupeFromPointer(clientX: number, clientY: number) {
    const box = plateBoxRef.current;
    if (!box) return;
    const rect = box.getBoundingClientRect();
    const nx = Math.max(0.12, Math.min(0.88, (clientX - rect.left) / rect.width));
    const ny = Math.max(0.12, Math.min(0.88, (clientY - rect.top) / rect.height));
    setLoupePos({ x: nx, y: ny });
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="relative overflow-hidden border-b border-ink-wood/15 bg-paper py-16 sm:py-20"
    >
      {/* Delicate botanical watercolor wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(124,132,86,0.08),transparent_55%),radial-gradient(ellipse_at_bottom_right,rgba(214,195,139,0.16),transparent_60%)]"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        {/* Editorial Header */}
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-palm-deep">
            Tập Họa Bì Mành Cọ · Làng Bầng, Định Hóa
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold leading-snug text-ink-wood sm:text-4xl">
            Bốn Mẫu Mành Cọ Decor 3D · Hoài Cổ &amp; Hiện Đại
          </h2>
          <p className="mt-3 font-serif text-base leading-relaxed text-ink-earth sm:text-lg">
            Kéo chiếc kính lúp đồng đặt trên trang sách để soi cận cảnh từng thớ
            nan cọ phơi nắng, đường chỉ thắt nhịp và phụ kiện Decor nổi 3D thủ công.
          </p>
        </div>

        {/* Open Two-Page Sketchbook Container */}
        <div className="relative mx-auto mt-10 max-w-5xl">
          {/* Soft ambient shadow under the physical sketchbook */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-8 -bottom-5 h-10 rounded-full bg-[#2B2721]/18 blur-xl"
          />

          <div className="relative grid overflow-hidden rounded-2xl border border-ink-wood/20 bg-[#FAF7F0] shadow-card3d md:grid-cols-12">
            {/* Realistic Central Book Spine Gutter Shadow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-1/2 z-10 hidden w-10 -translate-x-1/2 bg-[linear-gradient(90deg,rgba(43,39,33,0),rgba(43,39,33,0.09)_48%,rgba(43,39,33,0.14)_50%,rgba(43,39,33,0.06)_54%,rgba(43,39,33,0))] md:block"
            />

            {/* LEFT PAGE: Illustrated Blind Plate + Interactive Draggable Brass Magnifying Loupe */}
            <div className="relative flex flex-col justify-between border-b border-ink-wood/15 bg-[#F8F4EA] p-5 sm:p-8 md:col-span-6 md:border-b-0 md:border-r">
              <div className="mb-3 flex items-center justify-between text-xs text-ink-earth">
                <span className="font-serif italic">
                  Bản vẽ số 0{plateIdx + 1} / 0{HERO_SHOWCASE_PRESETS.length}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setZoomScale((z) => (z === 2.2 ? 3 : 2.2))}
                    className="inline-flex items-center gap-1 rounded-full border border-ink-wood/20 bg-paper px-2.5 py-1 text-[11px] font-semibold text-ink-wood hover:border-seal-red/40"
                  >
                    <ZoomIn className="h-3 w-3 text-seal-red" />
                    {zoomScale}×
                  </button>
                  <button
                    type="button"
                    onClick={() => setLoupeEnabled((v) => !v)}
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                      loupeEnabled
                        ? "border-ink-wood bg-ink-wood text-paper"
                        : "border-ink-wood/20 bg-paper text-ink-earth"
                    }`}
                  >
                    <Search className="h-3 w-3" />
                    {loupeEnabled ? "Đang soi kính lúp" : "Bật kính lúp"}
                  </button>
                </div>
              </div>

              {/* Plate Artwork Viewport with Curled Page Turn & Draggable Loupe */}
              <div
                ref={plateBoxRef}
                onPointerMove={(e) => {
                  if (isDragging) updateLoupeFromPointer(e.clientX, e.clientY);
                }}
                onPointerUp={() => setIsDragging(false)}
                onPointerLeave={() => setIsDragging(false)}
                className="relative mx-auto aspect-[3/4] w-full max-w-[360px] select-none overflow-hidden rounded-md border border-ink-wood/15 bg-linen shadow-heritage"
              >
                <AnimatePresence mode="wait" custom={flipDir}>
                  <motion.div
                    key={currentPreset.id}
                    custom={flipDir}
                    initial={{
                      opacity: 0,
                      rotateY: flipDir > 0 ? 22 : -22,
                      transformOrigin: flipDir > 0 ? "left center" : "right center",
                    }}
                    animate={{ opacity: 1, rotateY: 0 }}
                    exit={{
                      opacity: 0,
                      rotateY: flipDir > 0 ? -18 : 18,
                    }}
                    transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                    className="h-full w-full"
                  >
                    <img
                      src={currentImg}
                      alt={currentPreset.name}
                      draggable={false}
                      className="h-full w-full object-cover"
                    />
                  </motion.div>
                </AnimatePresence>

                {/* Brass-Rim Draggable Magnifying Loupe (MengToSketchbook style) */}
                {loupeEnabled && (
                  <div
                    role="slider"
                    aria-label="Kính lúp kéo soi nan cọ"
                    aria-valuenow={Math.round(loupePos.x * 100)}
                    tabIndex={0}
                    onPointerDown={(e) => {
                      e.preventDefault();
                      e.currentTarget.setPointerCapture(e.pointerId);
                      setIsDragging(true);
                      updateLoupeFromPointer(e.clientX, e.clientY);
                    }}
                    onPointerMove={(e) => {
                      if (isDragging) {
                        updateLoupeFromPointer(e.clientX, e.clientY);
                      }
                    }}
                    onPointerUp={(e) => {
                      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                        e.currentTarget.releasePointerCapture(e.pointerId);
                      }
                      setIsDragging(false);
                    }}
                    style={{
                      left: `${loupePos.x * 100}%`,
                      top: `${loupePos.y * 100}%`,
                      transform: "translate(-50%, -50%)",
                    }}
                    className={`absolute z-20 h-36 w-36 touch-none rounded-full transition-shadow sm:h-40 sm:w-40 ${
                      isDragging ? "cursor-grabbing scale-105" : "cursor-grab"
                    }`}
                  >
                    {/* Brass Bezel Ring */}
                    <div
                      className="h-full w-full rounded-full p-[6px]"
                      style={{
                        background:
                          "linear-gradient(146deg, #FDF7E9 0%, #D6C38B 22%, #9A7D4A 52%, #E6D7B4 78%, #7D6740 100%)",
                        boxShadow:
                          "0 14px 28px rgba(43,39,33,0.34), inset 0 1px 2px rgba(255,255,255,0.8)",
                      }}
                    >
                      {/* Magnified Glass Lens showing zoomed-in plate texture */}
                      <div
                        className="relative h-full w-full overflow-hidden rounded-full border border-ink-wood/40"
                        style={{
                          backgroundImage: `url("${currentImg}")`,
                          backgroundRepeat: "no-repeat",
                          backgroundSize: `${zoomScale * 100}% ${zoomScale * 100}%`,
                          backgroundPosition: `${loupePos.x * 100}% ${loupePos.y * 100}%`,
                        }}
                      >
                        {/* Specular Dome Highlight */}
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 rounded-full bg-[radial-gradient(circle_at_30%_25%,rgba(255,255,255,0.34),transparent_52%),radial-gradient(circle,transparent_58%,rgba(43,39,33,0.22)_100%)]"
                        />
                      </div>
                    </div>

                    {/* Wooden Magnifier Handle */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute left-[78%] top-[78%] h-4 w-16 origin-left rotate-45 rounded-full border border-[#3D2B1F]/40 bg-[linear-gradient(90deg,#C8AC6B_0%,#6D4C2B_30%,#4A321F_100%)] shadow-md"
                    />
                  </div>
                )}
              </div>

              <div className="mt-3 text-center text-[11px] text-ink-earth">
                Mẹo: Chạm giữ &amp; kéo vòng kính lúp trên bức tranh để soi từng sợi nan cọ
              </div>
            </div>

            {/* RIGHT PAGE: Editorial Story, Specs & Plate Index */}
            <div className="flex flex-col justify-between bg-[#FAF7F0] p-6 sm:p-9 md:col-span-6">
              <div>
                <div className="flex items-center justify-between border-b border-ink-wood/15 pb-3 text-xs text-ink-earth">
                  <span className="font-serif italic">Hồ sơ mỹ thuật Đồng Thịnh</span>
                  <span className="tabular-nums font-medium">
                    {currentPreset.widthCm} × {currentPreset.heightCm} cm
                  </span>
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentPreset.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.28 }}
                    className="mt-5 space-y-3"
                  >
                    <div className="text-xs font-semibold text-seal-red">
                      {currentPreset.craftOrigin}
                    </div>
                    <h3 className="font-display text-2xl font-bold text-ink-wood sm:text-3xl">
                      {currentPreset.name}
                    </h3>
                    <p className="font-serif text-base italic text-palm-deep">
                      {currentPreset.subtitle}
                    </p>
                    <p className="text-sm leading-relaxed text-ink-earth sm:text-base">
                      {currentPreset.summary}
                    </p>
                  </motion.div>
                </AnimatePresence>

                {/* Editorial Plate Index Switcher */}
                <div className="mt-7 space-y-2">
                  <div className="text-xs font-bold uppercase tracking-wider text-ink-earth">
                    Mục lục bản vẽ trong tập:
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {HERO_SHOWCASE_PRESETS.map((item, idx) => {
                      const active = idx === plateIdx;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => goPlate(idx)}
                          className={`rounded-lg border px-3 py-2 text-left text-xs transition-all ${
                            active
                              ? "border-seal-red bg-seal-red/8 font-bold text-ink-wood shadow-sm"
                              : "border-ink-wood/15 bg-paper/70 text-ink-earth hover:border-ink-wood/35 hover:text-ink-wood"
                          }`}
                        >
                          <div className="text-[10px] text-seal-red">
                            Tờ 0{idx + 1}
                          </div>
                          <div className="truncate">{item.name}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Page Turn Controls + Open in Studio */}
              <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-ink-wood/15 pt-5">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      goPlate(
                        (plateIdx - 1 + HERO_SHOWCASE_PRESETS.length) %
                          HERO_SHOWCASE_PRESETS.length
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-md border border-ink-wood/20 bg-paper px-3 py-2 text-xs font-semibold text-ink-wood hover:bg-linen"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Trang trước
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      goPlate((plateIdx + 1) % HERO_SHOWCASE_PRESETS.length)
                    }
                    className="inline-flex items-center gap-1 rounded-md border border-ink-wood/20 bg-paper px-3 py-2 text-xs font-semibold text-ink-wood hover:bg-linen"
                  >
                    Trang sau
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>

                <TransitionLink
                  href={`/studio?showcase=${currentPreset.id}`}
                  direction="nav-forward"
                  className="inline-flex items-center gap-2 rounded-md bg-ink-wood px-4 py-2.5 text-xs font-bold text-paper transition-colors hover:bg-seal-red"
                >
                  Dùng tranh này trong Studio
                  <ArrowRight className="h-3.5 w-3.5" />
                </TransitionLink>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.section>
  );
}

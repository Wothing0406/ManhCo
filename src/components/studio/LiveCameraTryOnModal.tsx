"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Camera, Image as ImageIcon, Check, X, RotateCcw, SwitchCamera } from "lucide-react";

export function LiveCameraTryOnModal({
  open,
  previewDataUrl,
  widthCm,
  heightCm,
  onClose,
  onCaptureMockup,
}: {
  open: boolean;
  previewDataUrl: string | null;
  widthCm: number;
  heightCm: number;
  onClose: () => void;
  onCaptureMockup: (mockupDataUrl: string) => void;
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const [mode, setMode] = useState<"camera" | "fallback">("camera");
  const [facingMode, setFacingMode] = useState<"environment" | "user">("environment");
  const [camError, setCamError] = useState<string | null>(null);
  const [fallbackBg, setFallbackBg] = useState<string>("");

  // Placement transform state
  const [posX, setPosX] = useState(50);
  const [posY, setPosY] = useState(46);
  const [scalePct, setScalePct] = useState(38);
  const [tiltY, setTiltY] = useState(0);
  const [brightness, setBrightness] = useState(100);
  const [dragging, setDragging] = useState(false);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  }, []);

  const startCamera = useCallback(
    async (targetFacing: "environment" | "user" = "environment") => {
      setCamError(null);
      stopCamera();
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          throw new Error("Trình duyệt không hỗ trợ Camera trực tiếp.");
        }

        let stream: MediaStream | null = null;
        try {
          // Force rear camera ("environment") on phones/tablets first
          stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: { exact: targetFacing } },
            audio: false,
          });
        } catch {
          try {
            stream = await navigator.mediaDevices.getUserMedia({
              video: { facingMode: { ideal: targetFacing } },
              audio: false,
            });
          } catch {
            stream = await navigator.mediaDevices.getUserMedia({
              video: true,
              audio: false,
            });
          }
        }

        streamRef.current = stream;
        setFacingMode(targetFacing);
        setMode("camera");
        setTimeout(() => {
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            videoRef.current.play().catch(() => {});
          }
        }, 60);
      } catch {
        setCamError(
          "Chưa mở được Camera (do chưa cấp quyền hoặc thiết bị không có camera). Bạn có thể bấm \"Tải ảnh tường nhà bạn\" để ướm thử."
        );
        setMode("fallback");
      }
    },
    [stopCamera]
  );

  useEffect(() => {
    if (open) {
      startCamera("environment");
    } else {
      stopCamera();
    }
    return () => stopCamera();
  }, [open, startCamera, stopCamera]);

  if (!open || !previewDataUrl) return null;

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!dragging || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 100;
    const ny = ((e.clientY - rect.top) / rect.height) * 100;
    setPosX(Math.max(15, Math.min(85, nx)));
    setPosY(Math.max(15, Math.min(85, ny)));
  }

  function handleUploadCustomWall(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        stopCamera();
        setCamError(null);
        setMode("fallback");
        setFallbackBg(reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  async function handleCaptureComposite() {
    const outCanvas = document.createElement("canvas");
    outCanvas.width = 960;
    outCanvas.height = 640;
    const ctx = outCanvas.getContext("2d");
    if (!ctx) return;

    // 1. Draw camera frame (cover-crop to keep natural mobile aspect ratio) or wall photo
    if (mode === "camera" && videoRef.current && videoRef.current.videoWidth > 0) {
      const vw = videoRef.current.videoWidth;
      const vh = videoRef.current.videoHeight;
      const ratio = Math.max(outCanvas.width / vw, outCanvas.height / vh);
      const dw = vw * ratio;
      const dh = vh * ratio;
      ctx.drawImage(
        videoRef.current,
        (outCanvas.width - dw) / 2,
        (outCanvas.height - dh) / 2,
        dw,
        dh
      );
    } else if (fallbackBg) {
      const bgImg = new Image();
      bgImg.crossOrigin = "anonymous";
      await new Promise<void>((resolve) => {
        bgImg.onload = () => resolve();
        bgImg.onerror = () => resolve();
        bgImg.src = fallbackBg;
      });
      if (bgImg.width > 0) {
        const ratio = Math.max(
          outCanvas.width / bgImg.width,
          outCanvas.height / bgImg.height
        );
        const w = bgImg.width * ratio;
        const h = bgImg.height * ratio;
        ctx.drawImage(
          bgImg,
          (outCanvas.width - w) / 2,
          (outCanvas.height - h) / 2,
          w,
          h
        );
      } else {
        ctx.fillStyle = "#EFE7D3";
        ctx.fillRect(0, 0, outCanvas.width, outCanvas.height);
      }
    } else {
      ctx.fillStyle = "#EFE7D3";
      ctx.fillRect(0, 0, outCanvas.width, outCanvas.height);
    }

    // 2. Draw blind overlay at chosen position & scale
    const blindImg = new Image();
    await new Promise<void>((resolve) => {
      blindImg.onload = () => resolve();
      blindImg.src = previewDataUrl!;
    });

    const targetW = (scalePct / 100) * outCanvas.width;
    const aspect = heightCm / widthCm;
    const targetH = targetW * aspect;
    const drawX = (posX / 100) * outCanvas.width - targetW / 2;
    const drawY = (posY / 100) * outCanvas.height - targetH / 2;

    ctx.save();
    ctx.shadowColor = "rgba(30, 20, 10, 0.42)";
    ctx.shadowBlur = 24;
    ctx.shadowOffsetX = 6;
    ctx.shadowOffsetY = 14;
    ctx.filter = `brightness(${brightness}%)`;
    ctx.drawImage(blindImg, drawX, drawY, targetW, targetH);
    ctx.restore();

    // Watermark badge
    ctx.fillStyle = "rgba(61, 43, 31, 0.8)";
    ctx.fillRect(16, outCanvas.height - 44, 400, 28);
    ctx.fillStyle = "#F6F1E3";
    ctx.font = "600 13px sans-serif";
    ctx.fillText(
      `Ướm thực tế Mành Cọ Đồng Thịnh · ${widthCm}×${heightCm} cm`,
      26,
      outCanvas.height - 25
    );

    const dataUrl = outCanvas.toDataURL("image/jpeg", 0.9);
    onCaptureMockup(dataUrl);
    onClose();
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Ướm Cam Thực Tế Lên Tường"
      className="fixed inset-0 z-50 flex items-center justify-center overscroll-contain bg-ink-wood/75 p-3 backdrop-blur-sm sm:p-6"
    >
      <div className="flex max-h-[94vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-ink-wood/25 bg-paper shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-ink-wood/15 bg-linen px-5 py-3.5">
          <div>
            <h3 className="font-display text-lg font-bold text-ink-wood sm:text-xl">
              Ướm Camera Sau Lên Tường ({widthCm}×{heightCm} cm)
            </h3>
            <p className="text-xs text-ink-earth">
              Đưa camera sau về phía tường hoặc cửa sổ, kéo tấm mành để chọn vị trí và chụp ảnh gửi xưởng.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-ink-wood hover:bg-paper"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Interactive Stage */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          <div className="mb-3 flex flex-wrap items-center gap-2 text-xs">
            <button
              type="button"
              onClick={() => startCamera("environment")}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 font-semibold ${
                mode === "camera"
                  ? "bg-seal-red text-paper"
                  : "border border-ink-wood/25 bg-paper text-ink-wood hover:bg-linen"
              }`}
            >
              <Camera className="h-4 w-4" />
              Bật Camera sau
            </button>

            {mode === "camera" && (
              <button
                type="button"
                onClick={() =>
                  startCamera(facingMode === "environment" ? "user" : "environment")
                }
                className="inline-flex items-center gap-1.5 rounded-full border border-ink-wood/25 bg-paper px-3.5 py-2 font-semibold text-ink-wood hover:bg-linen"
              >
                <SwitchCamera className="h-4 w-4" />
                {facingMode === "environment" ? "Đang dùng Cam sau" : "Đang dùng Cam trước"}
              </button>
            )}

            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-palm-green/40 bg-palm-green/10 px-3.5 py-2 font-semibold text-palm-deep hover:bg-palm-green/20">
              <ImageIcon className="h-4 w-4" />
              <span>Tải ảnh tường nhà bạn</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleUploadCustomWall}
                className="hidden"
              />
            </label>
          </div>

          {camError && (
            <div className="mb-3 rounded-xl border border-bronze/40 bg-palm-gold/25 px-3 py-2 text-xs text-ink-wood">
              {camError}
            </div>
          )}

          {/* Scene Stage */}
          <div
            ref={stageRef}
            onPointerMove={handlePointerMove}
            onPointerUp={() => setDragging(false)}
            onPointerLeave={() => setDragging(false)}
            className="perspective-1200 relative aspect-[4/3] w-full cursor-move select-none overflow-hidden rounded-2xl border border-ink-wood/20 bg-linen sm:aspect-[3/2]"
          >
            {mode === "camera" ? (
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="h-full w-full object-cover"
              />
            ) : fallbackBg ? (
              <img
                src={fallbackBg}
                alt="Ảnh tường của bạn"
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-6 text-center text-xs text-ink-earth">
                <Camera className="h-8 w-8 text-seal-red/70" />
                <p className="max-w-xs font-medium">
                  Chưa có hình ảnh nền. Bấm <strong>&ldquo;Bật Camera sau&rdquo;</strong> hoặc{" "}
                  <strong>&ldquo;Tải ảnh tường nhà bạn&rdquo;</strong> để bắt đầu ướm thử.
                </p>
              </div>
            )}

            {/* Draggable Blind Overlay */}
            <div
              onPointerDown={() => setDragging(true)}
              style={{
                left: `${posX}%`,
                top: `${posY}%`,
                width: `${scalePct}%`,
                transform: `translate(-50%, -50%) rotateY(${tiltY}deg)`,
                filter: `brightness(${brightness}%) drop-shadow(0 18px 24px rgba(25,15,5,0.45))`,
              }}
              className="absolute touch-none transition-shadow"
            >
              <img
                src={previewDataUrl}
                alt="Mành cọ đang ướm thử"
                draggable={false}
                className="w-full rounded-sm border border-paper/30"
              />
            </div>
          </div>

          {/* Controls */}
          <div className="mt-4 grid gap-3 rounded-2xl bg-linen/80 p-3.5 text-xs sm:grid-cols-3">
            <label className="flex flex-col gap-1 font-semibold text-ink-wood">
              Kích thước ướm trên tường ({scalePct}%)
              <input
                type="range"
                min={16}
                max={75}
                value={scalePct}
                onChange={(e) => setScalePct(Number(e.target.value))}
                className="accent-seal-red"
              />
            </label>
            <label className="flex flex-col gap-1 font-semibold text-ink-wood">
              Xoay góc tường ({tiltY}°)
              <input
                type="range"
                min={-30}
                max={30}
                value={tiltY}
                onChange={(e) => setTiltY(Number(e.target.value))}
                className="accent-seal-red"
              />
            </label>
            <label className="flex flex-col gap-1 font-semibold text-ink-wood">
              Ánh sáng phòng ({brightness}%)
              <input
                type="range"
                min={65}
                max={135}
                value={brightness}
                onChange={(e) => setBrightness(Number(e.target.value))}
                className="accent-seal-red"
              />
            </label>
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ink-wood/15 bg-linen px-5 py-3.5">
          <button
            type="button"
            onClick={() => {
              setPosX(50);
              setPosY(46);
              setScalePct(38);
              setTiltY(0);
              setBrightness(100);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-ink-wood/25 bg-paper px-3.5 py-2 text-xs font-semibold text-ink-wood hover:bg-linen"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Đặt lại vị trí
          </button>

          <button
            type="button"
            onClick={handleCaptureComposite}
            className="inline-flex items-center gap-2 rounded-xl bg-seal-red px-5 py-2.5 text-sm font-bold text-paper shadow-md hover:bg-ink-wood"
          >
            <Check className="h-4 w-4" />
            Chụp Ảnh Phối Cảnh Này
          </button>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { X, CalendarCheck } from "lucide-react";

export function VisitRequestModal({
  open,
  workshopId,
  onClose,
}: {
  open: boolean;
  workshopId?: string | null;
  onClose: () => void;
}) {
  const [visitorName, setVisitorName] = useState("");
  const [visitorPhone, setVisitorPhone] = useState("");
  const [groupSize, setGroupSize] = useState(2);
  const [preferredDate, setPreferredDate] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setSuccessMsg(null);
    try {
      const res = await fetch("/api/visit-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workshopId: workshopId || null,
          visitorName,
          visitorPhone,
          groupSize,
          preferredDate,
          note,
          companyFax: "",
        }),
      });
      const data = await res.json();
      if (!data.success) {
        setError(data.error?.message || "Không thể gửi lịch hẹn.");
      } else {
        setSuccessMsg(
          "Đã gửi đăng ký trải nghiệm làng nghề Đồng Thịnh! Ban quản lý sẽ gọi xác nhận lịch cùng cô chú nghệ nhân."
        );
      }
    } catch {
      setError("Lỗi kết nối máy chủ.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Đặt lịch Trải nghiệm Đồng Thịnh"
      className="fixed inset-0 z-50 flex items-center justify-center overscroll-contain bg-ink-wood/60 p-4 backdrop-blur-sm"
    >
      <div className="w-full max-w-md rounded-2xl border border-ink-wood/20 bg-paper p-6 shadow-2xl">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="font-display text-xl font-bold text-ink-wood">
              Đặt lịch Trải nghiệm Đồng Thịnh
            </h3>
            <p className="mt-1 text-xs text-ink-earth">
              Ghé Làng Bầng — Định Hóa, tự tay vót nan & hoàn thiện tấm mành cùng
              cô chú nghệ nhân.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-ink-earth hover:bg-linen"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {successMsg ? (
          <div className="mt-4 space-y-4">
            <div className="rounded-xl border border-palm-deep/30 bg-palm-green/15 p-4 text-sm text-palm-deep">
              {successMsg}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-full rounded-full bg-ink-wood py-2.5 text-sm font-semibold text-paper"
            >
              Đóng
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-3 text-sm">
            {error && (
              <div className="rounded-xl bg-seal-red/10 p-3 text-xs font-medium text-seal-red">
                {error}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-ink-wood">
                Họ tên trưởng đoàn / khách *
              </label>
              <input
                required
                value={visitorName}
                onChange={(e) => setVisitorName(e.target.value)}
                placeholder="Nguyễn Văn An"
                className="mt-1 w-full rounded-xl border border-ink-wood/20 bg-linen/50 px-3 py-2"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-ink-wood">
                  Số điện thoại VN *
                </label>
                <input
                  required
                  value={visitorPhone}
                  onChange={(e) => setVisitorPhone(e.target.value)}
                  placeholder="0912345679"
                  className="mt-1 w-full rounded-xl border border-ink-wood/20 bg-linen/50 px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink-wood">
                  Số lượng khách
                </label>
                <input
                  type="number"
                  min={1}
                  max={40}
                  value={groupSize}
                  onChange={(e) => setGroupSize(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-ink-wood/20 bg-linen/50 px-3 py-2"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink-wood">
                Ngày dự kiến ghé *
              </label>
              <input
                required
                type="date"
                value={preferredDate}
                onChange={(e) => setPreferredDate(e.target.value)}
                className="mt-1 w-full rounded-xl border border-ink-wood/20 bg-linen/50 px-3 py-2"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink-wood">
                Ghi chú trải nghiệm
              </label>
              <textarea
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Muốn tự đan khổ A4 và chụp ảnh lưu niệm tại Làng Bầng..."
                className="mt-1 w-full rounded-xl border border-ink-wood/20 bg-linen/50 px-3 py-2"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-full bg-seal-red py-3 text-sm font-bold text-paper hover:bg-ink-wood disabled:opacity-50"
            >
              <CalendarCheck className="h-4 w-4" />
              {submitting ? "Đang gửi..." : "Gửi đăng ký ghé làng nghề"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

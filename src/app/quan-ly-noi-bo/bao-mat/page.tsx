"use client";

import { useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { ShieldBan, ShieldCheck, Trash2, CheckCircle2, Plus } from "lucide-react";

interface BlockedItem {
  id: string;
  type: "PHONE" | "IP_HASH";
  value: string;
  reason: string;
  createdAt: string;
}

export default function PrivateAdminSecurityPage() {
  const [blockedList, setBlockedList] = useState<BlockedItem[]>([]);
  const [wordsText, setWordsText] = useState("");
  const [blockType, setBlockType] = useState<"PHONE" | "IP_HASH">("PHONE");
  const [blockValue, setBlockValue] = useState("");
  const [blockReason, setBlockReason] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  async function loadSecurityData() {
    const [rb, rs] = await Promise.all([
      fetch("/api/admin/security/block"),
      fetch("/api/admin/settings"),
    ]);
    const jb = await rb.json();
    const js = await rs.json();
    if (jb.success) setBlockedList(jb.data.blocked || []);
    if (js.success && js.data.settings?.blocked_words?.words) {
      setWordsText((js.data.settings.blocked_words.words as string[]).join(", "));
    }
  }

  useEffect(() => {
    loadSecurityData();
  }, []);

  async function handleSaveWords(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    setErr(null);
    const words = wordsText
      .split(",")
      .map((w) => w.trim().toLowerCase())
      .filter((w) => w.length >= 2);
    const r = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        key: "blocked_words",
        valueJson: { words },
      }),
    });
    const j = await r.json();
    if (j.success) {
      setMsg(`Đã lưu bộ lọc ${words.length} từ khóa bổ sung áp dụng cho Studio, Đơn hàng & Đánh giá.`);
    } else {
      setErr(j.error?.message || "Không thể lưu danh sách từ cấm.");
    }
  }

  async function handleBlockAdd(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    setErr(null);
    const r = await fetch("/api/admin/security/block", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: blockType,
        value: blockValue,
        reason: blockReason || "Admin chặn thủ công từ bảng an ninh",
      }),
    });
    const j = await r.json();
    if (j.success) {
      setMsg("Đã thêm vào danh sách chặn spam.");
      setBlockValue("");
      setBlockReason("");
      loadSecurityData();
    } else {
      setErr(j.error?.message || "Dữ liệu chặn chưa hợp lệ.");
    }
  }

  async function handleUnblock(id: string) {
    const r = await fetch(`/api/admin/security/block?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (r.ok) {
      setMsg("Đã gỡ chặn khỏi danh sách.");
      loadSecurityData();
    }
  }

  return (
    <AdminShell
      title="An Ninh Hệ Thống & Kiểm Duyệt Ngôn Từ"
      subtitle="Quản lý từ ngữ bị chặn trên chữ thư pháp/đánh giá/ghi chú và danh sách SĐT/IP spam"
    >
      {msg && (
        <div className="mb-4 flex items-center gap-2 rounded-xl bg-palm-green/15 p-3 text-sm font-semibold text-palm-deep">
          <CheckCircle2 className="h-4 w-4" /> {msg}
        </div>
      )}
      {err && (
        <div className="mb-4 rounded-xl bg-seal-red/10 p-3 text-sm font-semibold text-seal-red">
          {err}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleSaveWords}
          className="space-y-4 rounded-2xl border border-ink-wood/15 bg-paper p-5 lg:col-span-6"
        >
          <div className="flex items-center gap-2 font-display text-lg font-bold text-ink-wood">
            <ShieldCheck className="h-5 w-5 text-palm-deep" />
            Bộ Lọc Từ Ngữ Không Phù Hợp (Thuần Phong Mỹ Tục)
          </div>
          <p className="text-xs leading-relaxed text-ink-earth">
            Hệ thống đã bật sẵn lớp chặn từ ngữ thô tục, mã độc HTML/Script và quảng cáo rác ở mọi API
            (Studio viết chữ, AI Refine, Đặt lịch, Tạo đơn và Đánh giá). Bạn có thể bổ sung thêm
            từ/cụm từ cấm riêng bên dưới (cách nhau bởi dấu phẩy):
          </p>
          <textarea
            rows={5}
            value={wordsText}
            onChange={(e) => setWordsText(e.target.value)}
            placeholder="cá độ, tài xỉu, nhà cái, cho vay nặng lãi..."
            className="w-full rounded-xl border border-ink-wood/20 bg-linen/50 p-3 text-sm text-ink-wood"
          />
          <button
            type="submit"
            className="rounded-full bg-ink-wood px-5 py-2.5 text-xs font-bold text-paper hover:bg-seal-red"
          >
            Cập Nhật Danh Sách Từ Cấm
          </button>
        </form>

        <div className="space-y-4 rounded-2xl border border-ink-wood/15 bg-paper p-5 lg:col-span-6">
          <div className="flex items-center gap-2 font-display text-lg font-bold text-ink-wood">
            <ShieldBan className="h-5 w-5 text-seal-red" />
            Danh Sách Chặn SĐT / IP Hash
          </div>

          <form onSubmit={handleBlockAdd} className="grid gap-2 text-xs sm:grid-cols-12">
            <select
              value={blockType}
              onChange={(e) => setBlockType(e.target.value as "PHONE" | "IP_HASH")}
              className="rounded-xl border border-ink-wood/20 bg-linen/50 px-3 py-2 sm:col-span-4"
            >
              <option value="PHONE">Số ĐT</option>
              <option value="IP_HASH">IP Hash</option>
            </select>
            <input
              required
              value={blockValue}
              onChange={(e) => setBlockValue(e.target.value)}
              placeholder="09... hoặc mã hash"
              className="rounded-xl border border-ink-wood/20 bg-linen/50 px-3 py-2 sm:col-span-8"
            />
            <input
              value={blockReason}
              onChange={(e) => setBlockReason(e.target.value)}
              placeholder="Lý do chặn..."
              className="rounded-xl border border-ink-wood/20 bg-linen/50 px-3 py-2 sm:col-span-8"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1 rounded-full bg-seal-red px-4 py-2 font-bold text-paper hover:bg-ink-wood sm:col-span-4"
            >
              <Plus className="h-3.5 w-3.5" /> Chặn
            </button>
          </form>

          <div className="space-y-2">
            {blockedList.length === 0 ? (
              <p className="text-xs text-ink-earth">Chưa có SĐT hoặc IP nào bị chặn.</p>
            ) : (
              blockedList.map((b) => (
                <div
                  key={b.id}
                  className="flex items-center justify-between rounded-xl border border-ink-wood/10 bg-linen/50 px-3 py-2 text-xs"
                >
                  <div>
                    <span className="mr-2 rounded bg-seal-red px-1.5 py-0.5 text-[10px] font-bold text-paper">
                      {b.type}
                    </span>
                    <strong className="text-ink-wood">{b.value}</strong>
                    <div className="text-[11px] text-ink-earth">{b.reason}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleUnblock(b.id)}
                    aria-label="Gỡ chặn"
                    className="rounded-lg p-1.5 text-ink-earth hover:bg-seal-red/10 hover:text-seal-red"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </AdminShell>
  );
}

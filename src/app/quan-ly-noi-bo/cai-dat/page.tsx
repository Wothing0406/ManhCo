"use client";

import { useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { formatVnd } from "@/lib/domain";
import { CheckCircle2, Mail, AlertCircle } from "lucide-react";

interface MaterialItem {
  id: string;
  type: string;
  code: string;
  name: string;
  referencePrice: number;
  isActive: boolean;
}

export default function PrivateAdminSettingsPage() {
  const [materials, setMaterials] = useState<MaterialItem[]>([]);
  const [hubName, setHubName] = useState("");
  const [hubLat, setHubLat] = useState(21.9082);
  const [hubLng, setHubLng] = useState(105.6432);

  // Gmail SMTP notification config
  const [gmailEnabled, setGmailEnabled] = useState(false);
  const [adminNotifyEmail, setAdminNotifyEmail] = useState("");
  const [smtpUser, setSmtpUser] = useState("");
  const [smtpPass, setSmtpPass] = useState("");
  const [hasSavedPass, setHasSavedPass] = useState(false);
  const [testEmailTo, setTestEmailTo] = useState("");
  const [testTemplateType, setTestTemplateType] = useState<"CUSTOMER" | "ADMIN" | "WORKSHOP">("ADMIN");
  const [testingEmail, setTestingEmail] = useState(false);

  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  async function loadAll() {
    const [rMat, rs] = await Promise.all([
      fetch("/api/admin/materials"),
      fetch("/api/admin/settings"),
    ]);
    const js = await rs.json();
    if (js.success && js.data.settings) {
      const hub = js.data.settings.origin_hub;
      if (hub) {
        setHubName(hub.name || "");
        setHubLat(hub.lat || 21.9082);
        setHubLng(hub.lng || 105.6432);
      }
      const gm = js.data.settings.gmail_notify;
      if (gm) {
        setGmailEnabled(Boolean(gm.enabled));
        setAdminNotifyEmail(gm.adminNotifyEmail || "");
        setSmtpUser(gm.smtpUser || "");
        setHasSavedPass(Boolean(gm.hasPassword));
      }
    }
    const jm = await rMat.json();
    if (jm.success) setMaterials(jm.data.materials || []);
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function saveHub(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    const r = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        key: "origin_hub",
        valueJson: {
          name: hubName,
          address: "Xã Đồng Thịnh, huyện Định Hóa, tỉnh Thái Nguyên",
          lat: hubLat,
          lng: hubLng,
        },
      }),
    });
    const j = await r.json();
    if (j.success) setMsg("Đã lưu tọa độ điểm gốc Làng nghề Đồng Thịnh!");
  }

  async function saveGmailConfig(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setMsg(null);
    const r = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        key: "gmail_notify",
        valueJson: {
          enabled: gmailEnabled,
          smtpHost: "smtp.gmail.com",
          smtpPort: 587,
          adminNotifyEmail: adminNotifyEmail.trim(),
          smtpUser: smtpUser.trim() || "manhcodongthinh@gmail.com",
          smtpPass: smtpPass.trim(),
        },
      }),
    });
    const j = await r.json();
    if (j.success) {
      setMsg("Đã lưu cấu hình gửi Gmail tự động cho Admin, Xưởng & Khách!");
      setSmtpPass("");
      loadAll();
    } else {
      setErr(j.error?.message || "Không lưu được cấu hình Gmail.");
    }
  }

  async function sendTestGmail() {
    const to = (testEmailTo || adminNotifyEmail || smtpUser).trim();
    if (!to) {
      setErr("Nhập địa chỉ Gmail để gửi thử.");
      return;
    }
    setTestingEmail(true);
    setErr(null);
    setMsg(null);
    const r = await fetch("/api/admin/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ testTo: to, templateType: testTemplateType }),
    });
    const j = await r.json();
    setTestingEmail(false);
    if (j.success) {
      setMsg(`Đã gửi Gmail thử nghiệm thành công tới ${j.data.sentTo}!`);
    } else {
      setErr(j.error?.message || "Chưa gửi được Gmail. Kiểm tra lại App Password 16 ký tự.");
    }
  }

  async function toggleMaterial(m: MaterialItem) {
    const r = await fetch(`/api/admin/materials/${m.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !m.isActive }),
    });
    if (r.ok) {
      setMsg(`Đã cập nhật trạng thái ${m.name}`);
      loadAll();
    }
  }

  return (
    <AdminShell
      title="Kho Nguyên Liệu, Tọa Độ Hub & Gửi Gmail Tự Động"
      subtitle="Cấu hình tọa độ tâm Làng Bầng, vật liệu Studio và thông số SMTP Gmail gửi báo đơn cho Admin/Xưởng/Khách"
    >
      {msg && (
        <div className="mb-4 flex items-center gap-2 rounded-xl bg-palm-green/15 p-3 text-sm font-semibold text-palm-deep">
          <CheckCircle2 className="h-4 w-4" /> {msg}
        </div>
      )}
      {err && (
        <div className="mb-4 flex items-center gap-2 rounded-xl bg-seal-red/10 p-3 text-sm font-semibold text-seal-red">
          <AlertCircle className="h-4 w-4" /> {err}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-5">
          {/* Gmail SMTP Card */}
          <form
            onSubmit={saveGmailConfig}
            className="space-y-3 rounded-2xl border border-ink-wood/15 bg-paper p-6 text-xs"
          >
            <h2 className="flex items-center gap-1.5 font-display text-lg font-bold text-ink-wood">
              <Mail className="h-4 w-4 text-seal-red" /> Gửi Gmail Tự Động 24/7
            </h2>
            <p className="text-[11px] leading-relaxed text-ink-earth">
              Khi có đơn mới, hệ thống tự động gửi hoá đơn tới <strong>Gmail nhận thông báo</strong>,{" "}
              <strong>Xưởng</strong> và <strong>Khách hàng</strong>. Tài khoản gửi mặc định:{" "}
              <span className="font-semibold text-ink-wood">{smtpUser || "manhcodongthinh@gmail.com"}</span>.
            </p>
            <label className="flex items-center gap-2 font-bold text-ink-wood">
              <input
                type="checkbox"
                checked={gmailEnabled}
                onChange={(e) => setGmailEnabled(e.target.checked)}
                className="accent-seal-red"
              />
              Bật gửi Gmail tự động 24/7
            </label>
            <label className="block font-semibold">
              Gmail nhận thông báo đơn mới
              <input
                type="email"
                required
                value={adminNotifyEmail}
                onChange={(e) => setAdminNotifyEmail(e.target.value)}
                placeholder="manhcodongthinh@gmail.com"
                className="mt-1 w-full rounded-xl border border-ink-wood/20 bg-linen/50 px-3 py-2"
              />
            </label>
            <details className="rounded-xl border border-ink-wood/15 bg-linen/30 px-3 py-2">
              <summary className="cursor-pointer font-semibold text-ink-wood">
                Cài đặt tài khoản gửi & Mật khẩu ứng dụng (App Password)
              </summary>
              <div className="mt-3 space-y-2.5">
                <label className="block font-semibold">
                  Gmail gửi đi (mặc định)
                  <input
                    type="email"
                    value={smtpUser}
                    onChange={(e) => setSmtpUser(e.target.value)}
                    placeholder="manhcodongthinh@gmail.com"
                    className="mt-1 w-full rounded-xl border border-ink-wood/20 bg-paper px-3 py-2"
                  />
                </label>
                <label className="block font-semibold">
                  Mật khẩu ứng dụng Gmail (16 ký tự từ myaccount.google.com/apppasswords)
                  <input
                    type="password"
                    value={smtpPass}
                    onChange={(e) => setSmtpPass(e.target.value)}
                    placeholder={
                      hasSavedPass
                        ? "Đã lưu mật khẩu (bỏ trống nếu giữ nguyên)"
                        : "xxxx xxxx xxxx xxxx"
                    }
                    className="mt-1 w-full rounded-xl border border-ink-wood/20 bg-paper px-3 py-2"
                  />
                </label>
              </div>
            </details>
            <button
              type="submit"
              className="w-full rounded-full bg-seal-red py-2.5 font-bold text-paper hover:bg-ink-wood"
            >
              Lưu Cấu Hình Gmail
            </button>

            <div className="space-y-2 border-t border-ink-wood/10 pt-3">
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: "ADMIN", label: "Mẫu Admin điều phối" },
                  { id: "WORKSHOP", label: "Mẫu Xưởng cô chú" },
                  { id: "CUSTOMER", label: "Mẫu Hoá đơn khách" },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      setTestTemplateType(opt.id as "CUSTOMER" | "ADMIN" | "WORKSHOP")
                    }
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                      testTemplateType === opt.id
                        ? "bg-ink-wood text-paper"
                        : "bg-linen/70 text-ink-earth hover:bg-linen"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="email"
                  value={testEmailTo}
                  onChange={(e) => setTestEmailTo(e.target.value)}
                  placeholder="Email nhận thử (để trống = Gmail Admin)"
                  className="flex-1 rounded-xl border border-ink-wood/20 bg-linen/40 px-2.5 py-2"
                />
                <button
                  type="button"
                  disabled={testingEmail}
                  onClick={sendTestGmail}
                  className="rounded-xl bg-ink-wood px-3 py-2 font-bold text-paper hover:bg-seal-red disabled:opacity-60"
                >
                  {testingEmail ? "Đang gửi..." : "Gửi thử"}
                </button>
              </div>
            </div>
          </form>

          {/* Origin Hub Card */}
          <form
            onSubmit={saveHub}
            className="space-y-3 rounded-2xl border border-ink-wood/15 bg-paper p-6 text-xs"
          >
            <h2 className="font-display text-lg font-bold text-ink-wood">
              Điểm gốc tính khoảng cách (Hub Đồng Thịnh)
            </h2>
            <label className="block font-semibold">
              Tên điểm gốc
              <input
                value={hubName}
                onChange={(e) => setHubName(e.target.value)}
                className="mt-1 w-full rounded-xl border border-ink-wood/20 bg-linen/50 px-3 py-2"
              />
            </label>
            <div className="grid grid-cols-2 gap-2">
              <label className="font-semibold">
                Vĩ độ (Lat)
                <input
                  type="number"
                  step="0.0001"
                  value={hubLat}
                  onChange={(e) => setHubLat(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-ink-wood/20 bg-linen/50 px-3 py-2"
                />
              </label>
              <label className="font-semibold">
                Kinh độ (Lng)
                <input
                  type="number"
                  step="0.0001"
                  value={hubLng}
                  onChange={(e) => setHubLng(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-ink-wood/20 bg-linen/50 px-3 py-2"
                />
              </label>
            </div>
            <button
              type="submit"
              className="w-full rounded-full bg-ink-wood py-2.5 font-bold text-paper hover:bg-seal-red"
            >
              Lưu Tọa Độ Hub
            </button>
          </form>
        </div>

        <div className="space-y-2 rounded-2xl border border-ink-wood/15 bg-paper p-6 text-xs lg:col-span-7">
          <h2 className="font-display text-lg font-bold text-ink-wood">
            Kho Khổ Mẫu, Màu Nan &amp; Họa Tiết ATK
          </h2>
          {materials.map((m) => (
            <div
              key={m.id}
              className="flex items-center justify-between rounded-xl border border-ink-wood/10 bg-linen/50 px-3 py-2.5"
            >
              <div>
                <span className="mr-2 rounded bg-ink-wood px-1.5 py-0.5 text-[10px] font-bold text-paper">
                  {m.type}
                </span>
                <strong className="text-ink-wood">{m.name}</strong>
                <span className="ml-2 text-ink-earth">({formatVnd(m.referencePrice)})</span>
              </div>
              <button
                type="button"
                onClick={() => toggleMaterial(m)}
                className={`rounded-full px-3 py-1 font-bold ${
                  m.isActive ? "bg-palm-deep text-paper" : "bg-ink-earth/20 text-ink-earth"
                }`}
              >
                {m.isActive ? "Đang bật" : "Đã ẩn"}
              </button>
            </div>
          ))}
        </div>
      </div>
    </AdminShell>
  );
}

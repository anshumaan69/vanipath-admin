"use client";
import { useState } from "react";
import AdminLayout from "@/components/AdminLayout";
import { apiFetch } from "@/lib/api";
import { Bell, Send, Users, User, CheckCircle, AlertCircle } from "lucide-react";

export default function BroadcastPage() {
  const [mode, setMode] = useState<"broadcast" | "single">("broadcast");
  const [title, setTitle] = useState("");
  const [body, setBody]   = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [userId, setUserId]     = useState("");
  const [sending, setSending]   = useState(false);
  const [result, setResult]     = useState<{ ok: boolean; msg: string } | null>(null);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    setSending(true); setResult(null);
    try {
      const payload: Record<string, string> = { title, body };
      if (imageUrl) payload.imageUrl = imageUrl;
      if (mode === "single") payload.userId = userId;
      else payload.recipientType = "all";

      const data = await apiFetch<{ success: boolean; message: string }>("/api/admin/send-notification", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      setResult({ ok: true, msg: data.message });
      setTitle(""); setBody(""); setImageUrl(""); setUserId("");
    } catch (err: unknown) {
      setResult({ ok: false, msg: err instanceof Error ? err.message : "Failed to send" });
    } finally {
      setSending(false);
    }
  }

  return (
    <AdminLayout title="Broadcast Notifications">
      <div className="page-header">
        <h1>🔔 Notification Broadcast</h1>
        <p>Send push notifications to users or individual accounts</p>
      </div>

      <div style={{ maxWidth: 600 }}>
        {/* Mode toggle */}
        <div className="tab-nav mb-6">
          <button className={`tab-btn${mode === "broadcast" ? " active" : ""}`} onClick={() => setMode("broadcast")}>
            <Users size={13} style={{ display: "inline", marginRight: 5 }} /> Broadcast All
          </button>
          <button className={`tab-btn${mode === "single" ? " active" : ""}`} onClick={() => setMode("single")}>
            <User size={13} style={{ display: "inline", marginRight: 5 }} /> Single User
          </button>
        </div>

        <div className="card">
          <form onSubmit={send} style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            {mode === "single" && (
              <div className="form-group">
                <label className="form-label">User ID</label>
                <input id="notif-userId" className="input" placeholder="MongoDB ObjectId of target user" value={userId} onChange={e => setUserId(e.target.value)} required />
              </div>
            )}
            <div className="form-group">
              <label className="form-label">Notification Title *</label>
              <input id="notif-title" className="input" placeholder="e.g. 🌟 Special Offer for You!" value={title} onChange={e => setTitle(e.target.value)} required />
            </div>
            <div className="form-group">
              <label className="form-label">Message Body *</label>
              <textarea id="notif-body" className="input" rows={4} placeholder="Enter the notification body text…" value={body} onChange={e => setBody(e.target.value)} required
                style={{ resize: "vertical", fontFamily: "inherit" }} />
            </div>
            <div className="form-group">
              <label className="form-label">Image URL (optional)</label>
              <input id="notif-imageUrl" className="input" type="url" placeholder="https://example.com/banner.jpg" value={imageUrl} onChange={e => setImageUrl(e.target.value)} />
            </div>

            {result && (
              <div style={{ background: result.ok ? "rgba(16,185,129,.1)" : "rgba(244,63,94,.1)", border: `1px solid ${result.ok ? "rgba(16,185,129,.3)" : "rgba(244,63,94,.3)"}`, borderRadius: 10, padding: "12px 16px", display: "flex", gap: 10, alignItems: "center", color: result.ok ? "var(--emerald)" : "var(--rose)" }}>
                {result.ok ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
                {result.msg}
              </div>
            )}

            <button id="notif-send" className="btn btn-primary" type="submit" disabled={sending} style={{ justifyContent: "center" }}>
              <Send size={15} />
              {sending ? "Sending…" : mode === "broadcast" ? "Broadcast to All Users" : "Send to User"}
            </button>
          </form>
        </div>

        {/* Info card */}
        <div style={{ marginTop: 20, background: "rgba(245,158,11,.06)", border: "1px solid rgba(245,158,11,.2)", borderRadius: 14, padding: "16px 20px" }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: "var(--gold)", marginBottom: 8, display: "flex", alignItems: "center", gap: 6 }}>
            <Bell size={14} /> About Push Notifications
          </div>
          <ul style={{ fontSize: 12.5, color: "var(--text-secondary)", display: "flex", flexDirection: "column", gap: 4, paddingLeft: 16 }}>
            <li>Broadcast mode sends to ALL users with registered FCM tokens.</li>
            <li>Single mode targets one user by their MongoDB User ID.</li>
            <li>In development, FCM sends may be simulated if credentials are not fully configured.</li>
          </ul>
        </div>
      </div>
    </AdminLayout>
  );
}

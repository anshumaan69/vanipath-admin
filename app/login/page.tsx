"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, Eye, EyeOff, ShieldCheck, AlertCircle } from "lucide-react";
import { apiFetch, setToken } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const [tab, setTab] = useState<"credentials" | "bypass">("credentials");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [bypassToken, setBypassToken] = useState(process.env.NEXT_PUBLIC_ADMIN_TOKEN || "");
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleCredentials(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true); setError("");
    try {
      const data = await apiFetch<{ success: boolean; token: string; user: { role: string } }>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      if (data.user.role !== "admin") throw new Error("Access denied: not an admin account.");
      setToken(data.token);
      router.push("/dashboard");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  }

  function handleBypass(e: React.FormEvent) {
    e.preventDefault();
    if (!bypassToken.trim()) { setError("Enter a bypass token"); return; }
    setToken(bypassToken.trim());
    router.push("/dashboard");
  }

  return (
    <div className="login-page">
      {/* Background orbs */}
      <div className="login-bg-orb" style={{ width: 500, height: 500, top: -150, left: -150, background: "var(--purple-deep)", opacity: .2 }} />
      <div className="login-bg-orb" style={{ width: 350, height: 350, bottom: -100, right: -100, background: "var(--gold)", opacity: .08 }} />

      <div className="login-card">
        {/* Header */}
        <div className="text-center mb-6" style={{ marginBottom: 28 }}>
          <div style={{ width: 56, height: 56, background: "var(--grad-primary)", borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", boxShadow: "var(--shadow-glow)" }}>
            <Sparkles size={26} color="white" />
          </div>
          <h1 style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: 24, fontWeight: 700, color: "var(--text-primary)", marginBottom: 6 }}>VaaniPath Admin</h1>
          <p style={{ fontSize: 13.5, color: "var(--text-secondary)" }}>Secure administrative control portal</p>
        </div>

        {/* Tab switch */}
        <div className="tab-nav" style={{ marginBottom: 24, width: "100%" }}>
          <button className={`tab-btn${tab === "credentials" ? " active" : ""}`} onClick={() => setTab("credentials")} style={{ flex: 1 }}>Email Login</button>
          <button className={`tab-btn${tab === "bypass" ? " active" : ""}`} onClick={() => setTab("bypass")} style={{ flex: 1 }}>Dev Bypass</button>
        </div>

        {/* Error */}
        {error && (
          <div style={{ background: "rgba(244,63,94,.12)", border: "1px solid rgba(244,63,94,.3)", borderRadius: 10, padding: "10px 14px", marginBottom: 16, display: "flex", alignItems: "center", gap: 8, fontSize: 13 }}>
            <AlertCircle size={15} color="var(--rose)" />
            <span style={{ color: "var(--rose)" }}>{error}</span>
          </div>
        )}

        {/* Credentials form */}
        {tab === "credentials" && (
          <form onSubmit={handleCredentials} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div className="form-group">
              <label className="form-label">Email address</label>
              <input id="login-email" className="input" type="email" placeholder="admin@vanipath.com" value={email} onChange={e => setEmail(e.target.value)} required />
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <div style={{ position: "relative" }}>
                <input id="login-password" className="input" type={showPwd ? "text" : "password"} placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} required style={{ paddingRight: 40 }} />
                <button type="button" onClick={() => setShowPwd(!showPwd)} style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)" }}>
                  {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <button id="login-submit" className="btn btn-primary w-full" type="submit" disabled={loading} style={{ marginTop: 4, justifyContent: "center" }}>
              {loading ? "Signing in…" : "Sign in to Admin Portal"}
            </button>
          </form>
        )}

        {/* Bypass form */}
        {tab === "bypass" && (
          <form onSubmit={handleBypass} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={{ background: "rgba(245,158,11,.08)", border: "1px solid rgba(245,158,11,.25)", borderRadius: 10, padding: "10px 14px", fontSize: 12.5, color: "var(--gold-soft)" }}>
              ⚡ Development mode: enter your ADMIN_BYPASS_TOKEN to skip authentication.
            </div>
            <div className="form-group">
              <label className="form-label">Bypass Token</label>
              <input id="bypass-token" className="input" type="text" placeholder="dev-token-secret" value={bypassToken} onChange={e => setBypassToken(e.target.value)} />
            </div>
            <button id="bypass-submit" className="btn btn-primary w-full" type="submit" style={{ justifyContent: "center" }}>
              <ShieldCheck size={15} /> Enter Admin Portal
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

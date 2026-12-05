export default function HeroSection({ openSignup }) {
  return (
    <header style={{ padding: "70px 6% 65px", background: "radial-gradient(circle at 20% 10%, rgba(16,185,129,0.14), transparent 45%), radial-gradient(circle at 85% 20%, rgba(56,189,248,0.14), transparent 45%)" }}>
      <div style={{ maxWidth: "1200px", margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "42px", alignItems: "center" }}>
        {/* Left Clean Copy */}
        <div>
          <div style={{ display: "inline-flex", alignItems: "center", gap: "8px", background: "rgba(16, 185, 129, 0.12)", border: "1px solid rgba(16, 185, 129, 0.35)", color: "#34d399", padding: "6px 14px", borderRadius: "99px", fontSize: "12px", fontWeight: "700", marginBottom: "20px" }}>
            <span>●</span> ADMISSIONS OPEN — 2026 COHORT
          </div>

          <h1 style={{ fontSize: "clamp(34px, 4.4vw, 54px)", fontWeight: "800", lineHeight: "1.12", margin: "0 0 18px", letterSpacing: "-1px", color: "white" }}>
            Master Modern Tech with <span className="gradient-text">24/7 AI Mentorship</span>
          </h1>

          <p style={{ color: "#94a3b8", fontSize: "16px", lineHeight: "1.65", margin: "0 0 28px", maxWidth: "540px" }}>
            Project-based bootcamps led by industry engineers. Build real production apps, debug code with our built-in AI Mentor, and graduate with QR-verified credentials.
          </p>

          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", marginBottom: "32px" }}>
            <button onClick={() => openSignup("MERN Stack")} className="glow-btn" style={{ padding: "14px 28px", fontSize: "15px" }}>
              Start Online Admission →
            </button>
            <a href="#courses" style={{ padding: "14px 24px", borderRadius: "12px", border: "1px solid rgba(255,255,255,0.16)", color: "#e2e8f0", textDecoration: "none", fontWeight: "700", fontSize: "15px", background: "rgba(255,255,255,0.04)" }}>
              Explore Programs
            </a>
          </div>

          <div style={{ display: "flex", gap: "28px", borderTop: "1px solid rgba(255,255,255,0.08)", paddingTop: "20px", flexWrap: "wrap" }}>
            {[
              { num: "5+", label: "Career Tracks" },
              { num: "24/7", label: "AI Code Mentor" },
              { num: "100%", label: "QR Verified Certs" },
            ].map((stat, i) => (
              <div key={i}>
                <div style={{ fontSize: "22px", fontWeight: "800", color: "white" }}>{stat.num}</div>
                <div style={{ fontSize: "12px", color: "#64748b", fontWeight: "600" }}>{stat.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Interactive Preview Card */}
        <div className="modern-card" style={{ padding: "24px", background: "linear-gradient(145deg, rgba(15,23,42,0.95), rgba(6,9,17,0.98))", border: "1px solid rgba(56,189,248,0.28)", boxShadow: "0 20px 50px rgba(0,0,0,0.55)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid rgba(255,255,255,0.08)", paddingBottom: "12px", marginBottom: "16px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <span style={{ width: "10px", height: "10px", borderRadius: "50%", background: "#ef4444" }} />
              <span style={{ width: "10px", height: "10px", borderRadius: "50%", background: "#facc15" }} />
              <span style={{ width: "10px", height: "10px", borderRadius: "50%", background: "#10b981" }} />
              <span style={{ fontSize: "12px", color: "#94a3b8", marginLeft: "6px", fontWeight: "600" }}>Student LMS + AI Workspace</span>
            </div>
            <span style={{ fontSize: "10px", background: "rgba(16,185,129,0.18)", color: "#34d399", padding: "3px 8px", borderRadius: "99px", fontWeight: "800" }}>LIVE</span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "12px", fontSize: "13px" }}>
            <div style={{ alignSelf: "flex-end", background: "rgba(56,189,248,0.18)", border: "1px solid rgba(56,189,248,0.35)", padding: "10px 14px", borderRadius: "12px 12px 2px 12px", color: "white", maxWidth: "85%" }}>
              How do I protect my Express API routes with JWT?
            </div>
            <div style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", padding: "12px 14px", borderRadius: "12px 12px 12px 2px", color: "#cbd5e1", lineHeight: "1.55" }}>
              <div style={{ fontSize: "11px", color: "#34d399", fontWeight: "800", marginBottom: "4px" }}>🤖 BRIGHTFUTURE AI MENTOR</div>
              Use an <strong style={{ color: "#38bdf8" }}>authMiddleware</strong> to verify the Bearer token header before passing control to your route handler.
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", marginTop: "6px" }}>
              <div style={{ background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.25)", padding: "10px", borderRadius: "10px" }}>
                <div style={{ fontSize: "11px", color: "#94a3b8" }}>Live Classes & LMS</div>
                <div style={{ fontSize: "13px", fontWeight: "700", color: "#34d399" }}>HD Video + Quizzes</div>
              </div>
              <div style={{ background: "rgba(56,189,248,0.1)", border: "1px solid rgba(56,189,248,0.25)", padding: "10px", borderRadius: "10px" }}>
                <div style={{ fontSize: "11px", color: "#94a3b8" }}>Recruiter Network</div>
                <div style={{ fontSize: "13px", fontWeight: "700", color: "#38bdf8" }}>Direct Job Placement</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

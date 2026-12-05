export default function Navbar({ notices, openLogin, openSignup }) {
  return (
    <>
      {notices.length > 0 && (
        <div style={{ background: "linear-gradient(90deg, #059669, #0284c7, #6d28d9)", padding: "9px 16px", textAlign: "center", fontSize: "13px", fontWeight: "700", color: "white", letterSpacing: "0.2px" }}>
          <span style={{ background: "rgba(0,0,0,0.35)", padding: "2px 9px", borderRadius: "99px", marginRight: "8px", fontSize: "11px" }}>
            {notices[0].tag}
          </span>
          {notices[0].title}
        </div>
      )}

      <nav style={{ position: "sticky", top: 0, zIndex: 50, background: "rgba(6, 9, 17, 0.85)", backdropFilter: "blur(16px)", borderBottom: "1px solid rgba(255,255,255,0.08)", padding: "14px 6%", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "14px" }}>
        <a href="#" style={{ display: "flex", alignItems: "center", gap: "10px", textDecoration: "none", color: "white" }}>
          <div style={{ width: "38px", height: "38px", borderRadius: "11px", background: "linear-gradient(135deg, #10b981, #38bdf8)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "900", fontSize: "16px", color: "#060911", boxShadow: "0 4px 15px rgba(16,185,129,0.35)" }}>
            BF
          </div>
          <div>
            <div style={{ fontSize: "19px", fontWeight: "800", letterSpacing: "-0.4px", lineHeight: "1.1" }}>
              BrightFuture <span className="gradient-text">Tech</span>
            </div>
            <div style={{ fontSize: "10px", color: "#64748b", fontWeight: "600", letterSpacing: "0.8px" }}>ACADEMY & AI LABS</div>
          </div>
        </a>

        <div style={{ display: "flex", alignItems: "center", gap: "22px", fontSize: "14px", fontWeight: "600", flexWrap: "wrap" }}>
          <a href="#courses" style={{ color: "#cbd5e1", textDecoration: "none" }}>Programs</a>
          <a href="#talent" style={{ color: "#34d399", textDecoration: "none" }}>Hire Grads</a>
          <a href="#verify" style={{ color: "#38bdf8", textDecoration: "none" }}>Verify Cert</a>
          <a href="#contact" style={{ color: "#cbd5e1", textDecoration: "none" }}>Contact</a>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <button
            onClick={openLogin}
            style={{ background: "rgba(255,255,255,0.06)", color: "white", border: "1px solid rgba(255,255,255,0.14)", padding: "9px 16px", borderRadius: "10px", cursor: "pointer", fontWeight: "600", fontSize: "13px" }}
          >
            Portal Login
          </button>
          <button onClick={() => openSignup("MERN Stack")} className="glow-btn" style={{ padding: "9px 18px", fontSize: "13px" }}>
            Apply Now →
          </button>
        </div>
      </nav>
    </>
  );
}

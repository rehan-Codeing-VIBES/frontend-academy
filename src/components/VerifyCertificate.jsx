import { useState } from "react";

export default function VerifyCertificate({ talentPool, API_URL }) {
  const [verifyRoll, setVerifyRoll] = useState("");
  const [verifyResult, setVerifyResult] = useState(null);
  const [verifyLoading, setVerifyLoading] = useState(false);

  const handleVerifyCert = async (e) => {
    e.preventDefault();
    if (!verifyRoll.trim()) return;
    setVerifyLoading(true);
    setVerifyResult(null);
    try {
      const res = await fetch(API_URL + "/verify/" + encodeURIComponent(verifyRoll.trim()));
      const data = await res.json();
      setVerifyResult(data);
    } catch {
      setVerifyResult({ valid: false, message: "Server connection error." });
    }
    setVerifyLoading(false);
  };

  return (
    <>
      {/* Hire Our Certified Graduates */}
      <section id="talent" style={{ padding: "30px 6% 65px", maxWidth: "1200px", margin: "0 auto" }}>
        <div className="modern-card" style={{ padding: "34px 28px", border: "1px solid rgba(16,185,129,0.3)", background: "linear-gradient(135deg, rgba(16,185,129,0.07), rgba(15,23,42,0.92))" }}>
          <div style={{ textAlign: "center", marginBottom: "28px" }}>
            <span style={{ background: "rgba(16,185,129,0.16)", color: "#34d399", padding: "4px 12px", borderRadius: "99px", fontSize: "11px", fontWeight: "800" }}>
              💼 RECRUITER TALENT POOL
            </span>
            <h2 style={{ fontSize: "28px", fontWeight: "800", margin: "10px 0 6px" }}>
              Hire Our <span className="gradient-text">Certified Graduates</span>
            </h2>
            <p style={{ color: "#94a3b8", fontSize: "13.5px", margin: 0 }}>
              Top-performing graduates (75%+ verified score) ready for internships and full-time roles:
            </p>
          </div>

          {talentPool.length === 0 ? (
            <p style={{ textAlign: "center", color: "#94a3b8", fontSize: "13px" }}>
              New cohort graduates will appear here upon final capstone evaluation.
            </p>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "16px" }}>
              {talentPool.map((grad) => (
                <div key={grad._id} style={{ background: "rgba(6,9,17,0.85)", border: "1px solid rgba(56,189,248,0.22)", borderRadius: "14px", padding: "18px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                    <span style={{ fontSize: "11px", fontWeight: "800", color: "#38bdf8" }}>{grad.rollNo}</span>
                    <span style={{ background: "rgba(250,204,21,0.16)", color: "#facc15", padding: "2px 8px", borderRadius: "99px", fontSize: "10px", fontWeight: "800" }}>
                      ★ VERIFIED
                    </span>
                  </div>
                  <h4 style={{ margin: "4px 0", fontSize: "16px", color: "white" }}>{grad.name}</h4>
                  <div style={{ fontSize: "12px", color: "#34d399", fontWeight: "700", marginBottom: "12px" }}>
                    {grad.course} • Score: {grad.marks}%
                  </div>
                  <a href="#contact" style={{ display: "block", textAlign: "center", padding: "8px", borderRadius: "8px", background: "rgba(56,189,248,0.14)", color: "#38bdf8", fontSize: "12px", fontWeight: "700", textDecoration: "none" }}>
                    Request Interview →
                  </a>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Public Certificate Verification */}
      <section id="verify" style={{ padding: "10px 6% 70px", maxWidth: "740px", margin: "0 auto" }}>
        <div className="modern-card" style={{ padding: "34px 28px", border: "1px solid rgba(56,189,248,0.32)", textAlign: "center" }}>
          <span style={{ background: "rgba(56,189,248,0.15)", color: "#38bdf8", padding: "4px 12px", borderRadius: "99px", fontSize: "11px", fontWeight: "800" }}>
            🛡️ EMPLOYER & PUBLIC VERIFICATION
          </span>
          <h2 style={{ fontSize: "26px", fontWeight: "800", margin: "10px 0 8px" }}>
            Verify Student <span className="gradient-text">Certificate</span>
          </h2>
          <p style={{ color: "#94a3b8", fontSize: "13.5px", marginBottom: "22px" }}>
            Enter Student Roll Number (e.g. <strong style={{ color: "#cbd5e1" }}>BFT-4821</strong>) to verify official graduation status:
          </p>

          <form onSubmit={handleVerifyCert} style={{ display: "flex", gap: "10px", maxWidth: "460px", margin: "0 auto", flexWrap: "wrap" }}>
            <input
              type="text"
              required
              placeholder="Enter Roll No (e.g. BFT-4821)"
              value={verifyRoll}
              onChange={(e) => setVerifyRoll(e.target.value)}
              style={{ flex: 1, minWidth: "200px", padding: "12px 14px", borderRadius: "10px", border: "1px solid rgba(255,255,255,0.18)", background: "rgba(6,9,17,0.9)", color: "white", fontSize: "14px" }}
            />
            <button type="submit" disabled={verifyLoading} className="glow-btn" style={{ padding: "12px 22px", fontSize: "14px" }}>
              {verifyLoading ? "Checking..." : "Verify Now"}
            </button>
          </form>

          {verifyResult && (
            <div style={{ marginTop: "20px", textAlign: "left", padding: "18px", borderRadius: "12px", background: verifyResult.valid ? "rgba(16,185,129,0.14)" : "rgba(239,68,68,0.14)", border: verifyResult.valid ? "1px solid #10b981" : "1px solid #ef4444" }}>
              {verifyResult.valid ? (
                <div>
                  <div style={{ color: "#34d399", fontWeight: "800", fontSize: "15px", marginBottom: "6px" }}>
                    ✅ Authentic Verified Graduate
                  </div>
                  <div style={{ fontSize: "13px", color: "#e2e8f0", lineHeight: "1.7" }}>
                    <strong>Name:</strong> {verifyResult.student.name} <br />
                    <strong>Roll No:</strong> {verifyResult.student.rollNo} <br />
                    <strong>Program:</strong> {verifyResult.student.course} <br />
                    <strong>Final Score:</strong> {verifyResult.student.marks}% (Attendance: {verifyResult.student.attendance}%)
                  </div>
                </div>
              ) : (
                <div style={{ color: "#fca5a5", fontSize: "13px", fontWeight: "700" }}>
                  ❌ {verifyResult.message || "Invalid Roll Number or Certificate not yet issued."}
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </>
  );
}

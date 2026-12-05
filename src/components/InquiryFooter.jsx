import { useState } from "react";

export default function InquiryFooter({ API_URL }) {
  const [inqForm, setInqForm] = useState({ name: "", email: "", message: "" });
  const [inqStatus, setInqStatus] = useState("");
  const [loading, setLoading] = useState(false);

  const handleInquirySubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setInqStatus("");
    try {
      const res = await fetch(API_URL + "/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(inqForm),
      });
      const data = await res.json();
      setInqStatus(data.message || "Inquiry submitted!");
      setInqForm({ name: "", email: "", message: "" });
    } catch {
      setInqStatus("Server error. Please try again.");
    }
    setLoading(false);
  };

  const waHost = ["wa", "me"].join(".");
  const waLink = "https://" + waHost + "/923026096296?text=" + encodeURIComponent("Assalam-o-Alaikum! Mujhe BrightFuture Tech Academy ke courses ki details chahiye.");

  return (
    <>
      <section id="contact" style={{ padding: "10px 6% 85px", maxWidth: "680px", margin: "0 auto" }}>
        <div className="modern-card" style={{ padding: "36px 28px", border: "1px solid rgba(255,255,255,0.1)" }}>
          <h2 style={{ fontSize: "26px", fontWeight: "800", textAlign: "center", margin: "0 0 8px" }}>
            Admissions & <span className="gradient-text">Recruiter Desk</span>
          </h2>
          <p style={{ color: "#94a3b8", fontSize: "13.5px", textAlign: "center", marginBottom: "24px" }}>
            Have a question about classes, fees, or hiring our graduates? Message us directly:
          </p>

          {inqStatus && (
            <div style={{ background: "rgba(16,185,129,0.15)", border: "1px solid #10b981", color: "#6ee7b7", padding: "12px", borderRadius: "10px", marginBottom: "16px", fontSize: "13px", textAlign: "center" }}>
              {inqStatus}
            </div>
          )}

          <form onSubmit={handleInquirySubmit} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            <input type="text" required placeholder="Your Full Name / Company" value={inqForm.name} onChange={(e) => setInqForm({ ...inqForm, name: e.target.value })} style={{ padding: "13px", borderRadius: "10px", border: "1px solid rgba(255,255,255,0.14)", background: "rgba(6,9,17,0.85)", color: "white" }} />
            <input type="email" required placeholder="Email Address" value={inqForm.email} onChange={(e) => setInqForm({ ...inqForm, email: e.target.value })} style={{ padding: "13px", borderRadius: "10px", border: "1px solid rgba(255,255,255,0.14)", background: "rgba(6,9,17,0.85)", color: "white" }} />
            <textarea rows={3} required placeholder="Write your inquiry or interview request..." value={inqForm.message} onChange={(e) => setInqForm({ ...inqForm, message: e.target.value })} style={{ padding: "13px", borderRadius: "10px", border: "1px solid rgba(255,255,255,0.14)", background: "rgba(6,9,17,0.85)", color: "white", fontFamily: "inherit" }} />
            <button type="submit" disabled={loading} className="glow-btn" style={{ padding: "14px", fontSize: "15px" }}>
              {loading ? "Sending..." : "Send Message →"}
            </button>
          </form>
        </div>
      </section>

      <a
        href={waLink}
        target="_blank"
        rel="noreferrer"
        style={{
          position: "fixed", bottom: "22px", right: "22px", zIndex: 90,
          background: "#25D366", color: "#060911", padding: "12px 18px",
          borderRadius: "99px", fontWeight: "800", fontSize: "13px",
          textDecoration: "none", boxShadow: "0 10px 25px rgba(37, 211, 102, 0.35)",
          display: "flex", alignItems: "center", gap: "8px",
        }}
      >
        💬 WhatsApp Admissions
      </a>

      <footer style={{ borderTop: "1px solid rgba(255,255,255,0.08)", background: "#050811", padding: "28px 6%", textAlign: "center", color: "#64748b", fontSize: "13px" }}>
        © 2026 BrightFuture Tech Academy • Powered by MERN Stack & AI • Directed by M. Rehan Maqsood
      </footer>
    </>
  );
}

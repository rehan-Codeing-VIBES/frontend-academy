import { useState } from "react";

export default function CoursesSection({ openSignup }) {
  const [selectedCourse, setSelectedCourse] = useState(null);

  const courses = [
    {
      title: "MERN Stack",
      duration: "4 Months",
      fee: "15,000 PKR",
      level: "Job-Ready Bootcamp",
      icon: "⚡",
      tags: ["React", "Node.js", "MongoDB"],
      desc: "Build full-stack web applications with authentication, REST APIs, and live cloud deployment.",
      roadmap: ["Week 1-3: Modern JS & React Hooks", "Week 4-7: Node.js, Express & REST APIs", "Week 8-11: MongoDB, JWT Auth & Payments", "Week 12-16: Full-Stack Capstone & Deployment"],
    },
    {
      title: "Web Development",
      duration: "3 Months",
      fee: "12,000 PKR",
      level: "Frontend & Backend Core",
      icon: "🌐",
      tags: ["HTML5", "CSS3", "JavaScript"],
      desc: "Master responsive UI engineering, ES6+ JavaScript, and dynamic API integration.",
      roadmap: ["Week 1-3: Responsive HTML5 & Modern CSS", "Week 4-6: JavaScript DOM & Async APIs", "Week 7-9: React Component Architecture", "Week 10-12: Portfolio & Live Hosting"],
    },
    {
      title: "Python & AI",
      duration: "3 Months",
      fee: "14,000 PKR",
      level: "AI & Automation",
      icon: "🧠",
      tags: ["Python", "FastAPI", "LLMs"],
      desc: "Learn Python programming, data workflows, and build real Generative AI applications.",
      roadmap: ["Week 1-3: Python Core & Data Structures", "Week 4-6: Pandas, NumPy & APIs", "Week 7-9: Machine Learning & LLMs", "Week 10-12: AI Chatbot Capstone"],
    },
    {
      title: "App Development",
      duration: "4 Months",
      fee: "16,000 PKR",
      level: "iOS & Android",
      icon: "📱",
      tags: ["React Native", "Firebase", "APIs"],
      desc: "Create cross-platform Android & iOS mobile apps from a single JavaScript codebase.",
      roadmap: ["Week 1-4: React Native UI & Navigation", "Week 5-8: Native APIs, Camera & Maps", "Week 9-12: Push Notifications & Auth", "Week 13-16: Play Store Release"],
    },
    {
      title: "UI/UX Design",
      duration: "2 Months",
      fee: "10,000 PKR",
      level: "Product Design",
      icon: "🎨",
      tags: ["Figma", "Prototyping", "Design Systems"],
      desc: "Design modern mobile & web interfaces, wireframes, and interactive Figma prototypes.",
      roadmap: ["Week 1-2: UX Research & User Flows", "Week 3-4: Figma Components & Auto-Layout", "Week 5-6: Mobile & Web Design Systems", "Week 7-8: Interactive Prototype Portfolio"],
    },
  ];

  return (
    <section id="courses" style={{ padding: "50px 6% 70px", maxWidth: "1200px", margin: "0 auto" }}>
      <div style={{ textAlign: "center", marginBottom: "42px" }}>
        <span style={{ background: "rgba(56,189,248,0.12)", color: "#38bdf8", padding: "4px 12px", borderRadius: "99px", fontSize: "11px", fontWeight: "800" }}>
          CAREER TRACKS
        </span>
        <h2 style={{ fontSize: "34px", fontWeight: "800", margin: "10px 0 8px" }}>
          Industry-Leading <span className="gradient-text">Programs</span>
        </h2>
        <p style={{ color: "#94a3b8", fontSize: "14px", margin: 0 }}>
          Inspect the week-by-week roadmap or enroll directly into your preferred cohort:
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(270px, 1fr))", gap: "22px" }}>
        {courses.map((c, idx) => (
          <div key={idx} className="modern-card" style={{ padding: "24px", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "18px", border: "1px solid rgba(255,255,255,0.08)" }}>
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
                <span style={{ fontSize: "28px", background: "rgba(255,255,255,0.05)", padding: "8px 12px", borderRadius: "12px" }}>{c.icon}</span>
                <span style={{ background: "rgba(56,189,248,0.12)", color: "#38bdf8", padding: "4px 10px", borderRadius: "99px", fontSize: "11px", fontWeight: "700" }}>{c.duration}</span>
              </div>
              <div style={{ fontSize: "11px", color: "#64748b", fontWeight: "700", textTransform: "uppercase", marginBottom: "4px" }}>{c.level}</div>
              <h3 style={{ fontSize: "20px", fontWeight: "800", margin: "0 0 8px", color: "white" }}>{c.title}</h3>
              <p style={{ color: "#94a3b8", fontSize: "13px", lineHeight: "1.6", margin: "0 0 14px" }}>{c.desc}</p>

              <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginBottom: "14px" }}>
                {c.tags.map((t) => (
                  <span key={t} style={{ fontSize: "11px", background: "rgba(255,255,255,0.06)", color: "#cbd5e1", padding: "3px 8px", borderRadius: "6px" }}>{t}</span>
                ))}
              </div>
              <div style={{ fontSize: "13px", color: "#34d399", fontWeight: "800" }}>Tuition Fee: {c.fee}</div>
            </div>

            <div style={{ display: "flex", gap: "10px" }}>
              <button onClick={() => setSelectedCourse(c)} style={{ flex: 1, padding: "10px", background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.14)", color: "#e2e8f0", borderRadius: "10px", fontWeight: "600", cursor: "pointer", fontSize: "12.5px" }}>
                Syllabus
              </button>
              <button onClick={() => openSignup(c.title)} className="glow-btn" style={{ flex: 1, padding: "10px", fontSize: "12.5px" }}>
                Enroll →
              </button>
            </div>
          </div>
        ))}
      </div>

      {selectedCourse && (
        <div onClick={() => setSelectedCourse(null)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.8)", backdropFilter: "blur(6px)", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center", padding: "20px" }}>
          <div onClick={(e) => e.stopPropagation()} className="modern-card" style={{ maxWidth: "480px", width: "100%", padding: "28px", border: "1px solid #38bdf8", background: "#0b1120" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
              <span style={{ fontSize: "28px" }}>{selectedCourse.icon}</span>
              <button onClick={() => setSelectedCourse(null)} style={{ background: "none", border: "none", color: "#94a3b8", fontSize: "20px", cursor: "pointer" }}>✕</button>
            </div>
            <h3 style={{ margin: "0 0 6px", fontSize: "22px", fontWeight: "800" }}>{selectedCourse.title}</h3>
            <p style={{ color: "#34d399", fontSize: "13px", fontWeight: "700", margin: "0 0 16px" }}>
              {selectedCourse.duration} • Tuition: {selectedCourse.fee}
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginBottom: "22px" }}>
              {selectedCourse.roadmap.map((step, i) => (
                <div key={i} style={{ background: "rgba(255,255,255,0.04)", padding: "10px 14px", borderRadius: "10px", fontSize: "13px", color: "#e2e8f0", borderLeft: "3px solid #10b981" }}>
                  {step}
                </div>
              ))}
            </div>
            <button onClick={() => { const title = selectedCourse.title; setSelectedCourse(null); openSignup(title); }} className="glow-btn" style={{ width: "100%", padding: "12px", fontSize: "14px" }}>
              Enroll in {selectedCourse.title} →
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

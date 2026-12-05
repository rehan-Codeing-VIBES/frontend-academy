import { useState, useEffect } from "react";
import AiMentor from "./components/AiMentor";

export default function StudentPortal({ myProfile: initialStudent, handleLogout }) {
  const [student, setStudent] = useState(initialStudent || null);
  const [loading, setLoading] = useState(!initialStudent);
  const [tab, setTab] = useState("home");
  const [notices, setNotices] = useState([]);
  const [lectures, setLectures] = useState([]);
  const [activeLecture, setActiveLecture] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [completedIds, setCompletedIds] = useState(() =>
    JSON.parse(localStorage.getItem("bft_completed_lecs") || "[]")
  );

  const [projectTitle, setProjectTitle] = useState("");
  const [projectLink, setProjectLink] = useState("");
  const [liveLink, setLiveLink] = useState("");
  const [projectMsg, setProjectMsg] = useState("");
  const [mySubmissions, setMySubmissions] = useState([]);

  const [quizzes, setQuizzes] = useState([]);
  const [answers, setAnswers] = useState({});
  const [quizResult, setQuizResult] = useState(null);
  const [submittingQuiz, setSubmittingQuiz] = useState(false);

  const [liveClass, setLiveClass] = useState(null);
  const [feeMethod, setFeeMethod] = useState("JazzCash");
  const [feeTid, setFeeTid] = useState("");
  const [feeMsg, setFeeMsg] = useState("");

  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";
  const token = localStorage.getItem("token");
  const authHeader = { "Content-Type": "application/json", Authorization: "Bearer " + token };

  const getEmbedUrl = (url) => {
    if (!url || typeof url !== "string") return null;
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|shorts\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
  return match && match[2].length === 11 ? ["https://youtube.com", "embed", match[2]].join("/") : null;
  };

  useEffect(() => {
    if (initialStudent) {
      setStudent(initialStudent);
      setLoading(false);
    }
  }, [initialStudent]);

  useEffect(() => {
    fetch(API_URL + "/notices").then((r) => r.json()).then((d) => setNotices(d.notices || [])).catch(() => {});
    fetch(API_URL + "/live-class").then((r) => r.json()).then((d) => setLiveClass(d.liveClass || null)).catch(() => {});

    if (token) {
      fetch(API_URL + "/students/leaderboard", { headers: authHeader }).then((r) => r.json()).then((d) => setLeaderboard(d.topStudents || [])).catch(() => {});
      fetch(API_URL + "/submissions/my", { headers: authHeader }).then((r) => r.json()).then((d) => setMySubmissions(d.submissions || [])).catch(() => {});
    }

    if (!initialStudent && token) {
      fetch(API_URL + "/students/my-profile", { headers: authHeader })
        .then((r) => r.json())
        .then((d) => {
          const found = d.student || (d._id ? d : null);
          if (found) setStudent(found);
          setLoading(false);
        })
        .catch(() => setLoading(false));
    }
  }, []);

  useEffect(() => {
    if (student?.course && token) {
      const c = encodeURIComponent(student.course);
      fetch(API_URL + "/lectures?course=" + c, { headers: authHeader }).then((r) => r.json()).then((d) => setLectures(d.lectures || [])).catch(() => {});
      fetch(API_URL + "/quizzes?course=" + c, { headers: authHeader }).then((r) => r.json()).then((d) => setQuizzes(d.quizzes || [])).catch(() => {});
    }
  }, [student]);

  const toggleLectureDone = (id) => {
    const updated = completedIds.includes(id) ? completedIds.filter((x) => x !== id) : [...completedIds, id];
    setCompletedIds(updated);
    localStorage.setItem("bft_completed_lecs", JSON.stringify(updated));
  };

  const handleProjectSubmit = async (e) => {
    e.preventDefault();
    setProjectMsg("");
    try {
      const res = await fetch(API_URL + "/submissions", {
        method: "POST",
        headers: authHeader,
        body: JSON.stringify({ title: projectTitle, githubUrl: projectLink, liveUrl: liveLink }),
      });
      const data = await res.json();
      if (res.ok) {
        setProjectMsg("✅ Project submitted to Admin!");
        setProjectTitle(""); setProjectLink(""); setLiveLink("");
        if (data.submission) setMySubmissions((prev) => [data.submission, ...prev]);
      } else setProjectMsg("⚠️ " + (data.message || "Failed"));
    } catch { setProjectMsg("⚠️ Network error."); }
  };

  const handleQuizSubmit = async (e) => {
    e.preventDefault();
    if (submittingQuiz) return;
    setSubmittingQuiz(true);
    try {
      const res = await fetch(API_URL + "/quizzes/submit", {
        method: "POST",
        headers: authHeader,
        body: JSON.stringify({ course: student.course, answers }),
      });
      const data = await res.json();
      if (res.ok) {
        setQuizResult(data);
        if (data.score !== undefined) setStudent((prev) => ({ ...prev, marks: data.score }));
      }
    } catch {}
    setSubmittingQuiz(false);
  };

  const handleFeeSubmit = async (e) => {
    e.preventDefault();
    setFeeMsg("");
    try {
      const res = await fetch(API_URL + "/fees/submit", {
        method: "POST",
        headers: authHeader,
        body: JSON.stringify({ method: feeMethod, transactionId: feeTid }),
      });
      const data = await res.json();
      if (res.ok) { setFeeMsg("✅ " + data.message); setFeeTid(""); }
      else setFeeMsg("⚠️ " + (data.message || "Failed"));
    } catch { setFeeMsg("⚠️ Network error."); }
  };
  if (loading) {
    return (
      <div style={{ minHeight: "100vh", background: "#090d16", color: "#38bdf8", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <h3>Loading Student Portal...</h3>
      </div>
    );
  }

  if (!student) {
    return (
      <div style={{ minHeight: "100vh", background: "#090d16", color: "#f8fafc", display: "flex", alignItems: "center", justifyContent: "center", padding: "20px" }}>
        <div className="modern-card" style={{ padding: "35px", textAlign: "center", maxWidth: "440px" }}>
          <div style={{ fontSize: "42px", marginBottom: "10px" }}>⏳</div>
          <h3 style={{ color: "#38bdf8", margin: "0 0 8px" }}>Admission Under Review</h3>
          <p style={{ color: "#94a3b8", fontSize: "14px", lineHeight: "1.6" }}>Admin approval ke baad aap ka Student Portal unlock ho jayega.</p>
          <button onClick={handleLogout} className="glow-btn" style={{ marginTop: "18px", padding: "11px 26px" }}>Back to Home</button>
        </div>
      </div>
    );
  }

  const grade = student.marks >= 85 ? "A+" : student.marks >= 70 ? "A" : student.marks >= 50 ? "B" : "Needs Improvement";
  const isCertified = student.courseCompleted === true && (student.marks || 0) >= 50 && student.feeStatus === "Paid";
  const doneCount = lectures.filter((l) => completedIds.includes(l._id)).length;
  const progressPct = lectures.length ? Math.round((doneCount / lectures.length) * 100) : 0;
  const inp = { padding: "11px", borderRadius: "10px", border: "1px solid rgba(255,255,255,0.15)", background: "rgba(15,23,42,0.85)", color: "white", width: "100%" };
  const qrHost = ["api", "qrserver", "com"].join(".");
  const qrImgSrc = "https://" + qrHost + "/v1/create-qr-code/?size=100x100&data=BFT-VERIFY-" + (student.rollNo || "BFT-2026");

  return (
    <div style={{ minHeight: "100vh", background: "#090d16", color: "#f8fafc", display: "flex", flexWrap: "wrap" }}>
      <aside style={{ width: "240px", flexShrink: 0, background: "#060911", borderRight: "1px solid rgba(255,255,255,0.08)", padding: "24px 16px", display: "flex", flexDirection: "column", justifyContent: "space-between", minHeight: "100vh" }}>
        <div>
          <div style={{ padding: "0 10px 18px", borderBottom: "1px solid rgba(255,255,255,0.08)", marginBottom: "18px" }}>
            <span style={{ background: "rgba(56,189,248,0.15)", color: "#38bdf8", padding: "3px 10px", borderRadius: "99px", fontSize: "11px", fontWeight: "800" }}>{student.rollNo || "BFT-2026"}</span>
            <h3 style={{ margin: "8px 0 2px", fontSize: "17px", fontWeight: "800" }}>{student.name}</h3>
            <p style={{ margin: 0, fontSize: "12px", color: "#34d399", fontWeight: "600" }}>{student.course}</p>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {[
              { id: "home", label: "🏠 Learning Hub" },
              { id: "classroom", label: "🎬 Classroom (" + lectures.length + ")" },
              { id: "ai", label: "🤖 AI Coding Tutor" },
              { id: "quiz", label: "🧠 Skill Quiz (" + quizzes.length + ")" },
              { id: "grades", label: "💳 Fees & Grades" },
              { id: "certificate", label: "🏆 Certificate" },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                style={{
                  textAlign: "left", padding: "11px 14px", borderRadius: "10px", fontWeight: "700", fontSize: "13px", cursor: "pointer",
                  border: tab === item.id ? "1px solid #38bdf8" : "1px solid transparent",
                  background: tab === item.id ? "rgba(56,189,248,0.16)" : "transparent",
                  color: tab === item.id ? "#38bdf8" : "#cbd5e1",
                }}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
        <button onClick={handleLogout} style={{ width: "100%", padding: "11px", background: "rgba(239,68,68,0.15)", color: "#f87171", border: "1px solid rgba(239,68,68,0.4)", borderRadius: "10px", fontWeight: "700", cursor: "pointer", marginTop: "20px" }}>
          Logout
        </button>
      </aside>

      <main style={{ flex: 1, minWidth: "300px", padding: "28px 24px", maxWidth: "1050px" }}>
        {tab === "home" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            <div className="modern-card" style={{ padding: "24px", background: "linear-gradient(135deg, rgba(16,185,129,0.16), rgba(37,99,235,0.16))" }}>
              <h2 style={{ margin: "0 0 6px", fontSize: "24px", fontWeight: "800" }}>Welcome back, {student.name} 👋</h2>
              <p style={{ margin: "0 0 16px", color: "#cbd5e1", fontSize: "13px" }}>
                Track: <strong style={{ color: "#38bdf8" }}>{student.course}</strong> • Lectures: <strong>{doneCount}/{lectures.length}</strong> ({progressPct}%)
              </p>
              <div style={{ height: "10px", background: "rgba(255,255,255,0.12)", borderRadius: "99px", overflow: "hidden" }}>
                <div style={{ width: progressPct + "%", height: "100%", background: "linear-gradient(90deg, #10b981, #38bdf8)" }} />
              </div>
            </div>

            {liveClass && liveClass.isLive && (
              <div style={{ background: "rgba(239,68,68,0.15)", border: "1px solid #ef4444", padding: "16px 20px", borderRadius: "14px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px" }}>
                <div>
                  <span style={{ background: "#ef4444", color: "white", padding: "3px 8px", borderRadius: "6px", fontSize: "10px", fontWeight: "800", marginRight: "8px" }}>🔴 LIVE NOW</span>
                  <strong style={{ color: "white", fontSize: "14px" }}>{liveClass.topic || "Live Mentor Session"}</strong>
                </div>
                <a href={liveClass.meetUrl} target="_blank" rel="noreferrer" className="glow-btn" style={{ padding: "8px 16px", fontSize: "12px", textDecoration: "none" }}>Join Class ↗</a>
              </div>
            )}

            {notices.length > 0 && (
              <div style={{ background: "rgba(56,189,248,0.12)", border: "1px solid rgba(56,189,248,0.35)", padding: "14px 18px", borderRadius: "12px", fontSize: "13px" }}>
                <strong style={{ color: "#facc15" }}>📢 {notices[0].tag}:</strong> {notices[0].title}
              </div>
            )}

            <div className="modern-card" style={{ padding: "22px" }}>
              <h3 style={{ margin: "0 0 14px", fontSize: "18px", color: "#facc15" }}>🏆 Batch Toppers Wall of Fame</h3>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "14px" }}>
                {leaderboard.map((top, idx) => (
                  <div key={top._id} style={{ background: "rgba(15,23,42,0.8)", border: idx === 0 ? "1px solid #facc15" : "1px solid rgba(255,255,255,0.1)", borderRadius: "12px", padding: "16px" }}>
                    <div style={{ fontSize: "20px", marginBottom: "6px" }}>{idx === 0 ? "🥇 #1" : idx === 1 ? "🥈 #2" : "🥉 #3"}</div>
                    <div style={{ fontWeight: "800", color: "white", fontSize: "15px" }}>{top.name}</div>
                    <div style={{ fontSize: "12px", color: "#38bdf8", marginBottom: "6px" }}>{top.course}</div>
                    <div style={{ fontSize: "12px", color: "#34d399", fontWeight: "700" }}>Score: {top.marks}% • Att: {top.attendance}%</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
        {tab === "classroom" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            {activeLecture && (() => {
              const embedSrc = getEmbedUrl(activeLecture.videoUrl);
              return (
                <div className="modern-card" style={{ padding: "20px", border: "1px solid #38bdf8" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
                    <h4 style={{ margin: 0, color: "#38bdf8" }}>▶ {activeLecture.title}</h4>
                    <div style={{ display: "flex", gap: "8px" }}>
                      {activeLecture.videoUrl?.startsWith("http") && (
                        <a href={activeLecture.videoUrl} target="_blank" rel="noreferrer" style={{ background: "rgba(56,189,248,0.2)", color: "#38bdf8", borderRadius: "8px", padding: "5px 10px", fontSize: "12px", fontWeight: "700", textDecoration: "none" }}>↗ YouTube</a>
                      )}
                      <button onClick={() => setActiveLecture(null)} style={{ background: "rgba(239,68,68,0.2)", color: "#f87171", border: "none", borderRadius: "8px", padding: "5px 10px", cursor: "pointer", fontWeight: "700" }}>✕ Close</button>
                    </div>
                  </div>
                  {embedSrc ? (
                    <div style={{ position: "relative", paddingBottom: "56.25%", height: 0, borderRadius: "12px", overflow: "hidden", background: "#000" }}>
                      <iframe src={embedSrc} title={activeLecture.title} referrerPolicy="strict-origin-when-cross-origin" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", border: 0 }} />
                    </div>
                  ) : (
                    <div style={{ background: "rgba(15,23,42,0.85)", padding: "24px", borderRadius: "12px", textAlign: "center" }}>
                      <p style={{ color: "#facc15", fontSize: "13px", margin: 0 }}>⚠️ Is lecture ka YouTube link valid nahi hai ({activeLecture.videoUrl}).</p>
                    </div>
                  )}
                </div>
              );
            })()}

            <div className="modern-card" style={{ padding: "22px" }}>
              <h3 style={{ margin: "0 0 14px", fontSize: "18px", color: "#38bdf8" }}>🎬 {student.course} Lectures ({lectures.length})</h3>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "14px" }}>
                {lectures.map((lec) => {
                  const isDone = completedIds.includes(lec._id);
                  return (
                    <div key={lec._id} style={{ background: "rgba(9,13,22,0.85)", border: isDone ? "1px solid #10b981" : "1px solid rgba(255,255,255,0.1)", borderRadius: "12px", padding: "16px", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "12px" }}>
                      <div>
                        <div style={{ fontWeight: "700", color: "white", marginBottom: "6px" }}>{lec.title}</div>
                        {lec.notes && <p style={{ margin: 0, fontSize: "12px", color: "#94a3b8" }}>{lec.notes}</p>}
                      </div>
                      <div style={{ display: "flex", gap: "8px" }}>
                        <button onClick={() => setActiveLecture(lec)} className="glow-btn" style={{ flex: 1, padding: "8px", fontSize: "12px" }}>▶ Play</button>
                        <button onClick={() => toggleLectureDone(lec._id)} style={{ padding: "8px 12px", borderRadius: "10px", fontSize: "12px", fontWeight: "700", cursor: "pointer", border: "1px solid #10b981", background: isDone ? "#10b981" : "transparent", color: isDone ? "#090d16" : "#34d399" }}>
                          {isDone ? "✓ Done" : "Mark Done"}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="modern-card" style={{ padding: "22px" }}>
              <h3 style={{ margin: "0 0 10px", fontSize: "17px", color: "#c084fc" }}>🚀 Submit GitHub Project</h3>
              {projectMsg && <div style={{ color: "#34d399", fontSize: "13px", marginBottom: "10px", fontWeight: "700" }}>{projectMsg}</div>}
              <form onSubmit={handleProjectSubmit} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "10px", marginBottom: "14px" }}>
                <input type="text" required placeholder="Project Title" value={projectTitle} onChange={(e) => setProjectTitle(e.target.value)} style={inp} />
                <input type="url" required placeholder="GitHub Repo URL" value={projectLink} onChange={(e) => setProjectLink(e.target.value)} style={inp} />
                <input type="url" placeholder="Live Demo URL (Optional)" value={liveLink} onChange={(e) => setLiveLink(e.target.value)} style={inp} />
                <button type="submit" className="glow-btn" style={{ padding: "11px", fontSize: "13px" }}>Submit</button>
              </form>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                {mySubmissions.map((sub) => (
                  <div key={sub._id} style={{ background: "rgba(15,23,42,0.8)", padding: "12px", borderRadius: "10px", display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "13px" }}>
                    <div>
                      <strong>{sub.title}</strong>
                      <div style={{ fontSize: "12px", color: "#38bdf8" }}>{sub.githubUrl}</div>
                      {sub.feedback && <div style={{ fontSize: "12px", color: "#34d399" }}>Note: {sub.feedback}</div>}
                    </div>
                    <span style={{ padding: "4px 10px", borderRadius: "99px", fontSize: "11px", fontWeight: "800", background: sub.marks != null ? "rgba(16,185,129,0.2)" : "rgba(250,204,21,0.2)", color: sub.marks != null ? "#34d399" : "#facc15" }}>
                      {sub.marks != null ? "Graded: " + sub.marks + "/100" : "Pending"}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === "ai" && <AiMentor student={student} API_URL={API_URL} authHeader={authHeader} />}
        {tab === "quiz" && (
          <div className="modern-card" style={{ padding: "22px" }}>
            <h3 style={{ margin: "0 0 14px", fontSize: "18px", color: "#34d399" }}>🧠 {student.course} Quiz ({quizzes.length} Questions)</h3>
            {quizResult && (
              <div style={{ background: "rgba(16,185,129,0.18)", border: "1px solid #10b981", padding: "14px", borderRadius: "12px", marginBottom: "16px", color: "#6ee7b7", fontWeight: "700" }}>
                🎉 Score: {quizResult.score}% ({quizResult.correct}/{quizResult.total} Correct) — Marks Updated!
              </div>
            )}
            <form onSubmit={handleQuizSubmit} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              {quizzes.map((q, qIdx) => (
                <div key={q._id} style={{ background: "rgba(15,23,42,0.8)", padding: "16px", borderRadius: "12px" }}>
                  <div style={{ fontWeight: "700", marginBottom: "10px" }}>{qIdx + 1}. {q.question}</div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "8px" }}>
                    {q.options.map((opt, optIdx) => (
                      <label key={optIdx} style={{ padding: "9px 12px", borderRadius: "8px", cursor: "pointer", fontSize: "13px", background: answers[q._id] === optIdx ? "rgba(56,189,248,0.2)" : "rgba(255,255,255,0.04)", border: answers[q._id] === optIdx ? "1px solid #38bdf8" : "1px solid rgba(255,255,255,0.1)" }}>
                        <input type="radio" name={q._id} required checked={answers[q._id] === optIdx} onChange={() => setAnswers({ ...answers, [q._id]: optIdx })} style={{ marginRight: "8px" }} />
                        {opt}
                      </label>
                    ))}
                  </div>
                </div>
              ))}
              {quizzes.length > 0 && (
                <button type="submit" disabled={submittingQuiz} className="glow-btn" style={{ padding: "12px 24px", alignSelf: "flex-start" }}>
                  {submittingQuiz ? "Grading..." : "Submit Quiz 🚀"}
                </button>
              )}
            </form>
          </div>
        )}

        {tab === "grades" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            <div className="modern-card" style={{ padding: "24px" }}>
              <h3 style={{ margin: "0 0 18px", fontSize: "20px" }}>📊 Academic & Fee Report</h3>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "16px" }}>
                <div style={{ background: "rgba(15,23,42,0.7)", padding: "20px", borderRadius: "14px" }}>
                  <div style={{ fontSize: "12px", color: "#94a3b8" }}>Attendance</div>
                  <div style={{ fontSize: "28px", fontWeight: "800", color: "#38bdf8" }}>{student.attendance ?? 0}%</div>
                </div>
                <div style={{ background: "rgba(15,23,42,0.7)", padding: "20px", borderRadius: "14px" }}>
                  <div style={{ fontSize: "12px", color: "#94a3b8" }}>Exam Score</div>
                  <div style={{ fontSize: "28px", fontWeight: "800", color: "#c084fc" }}>{student.marks ?? 0}% ({grade})</div>
                </div>
                <div style={{ background: "rgba(15,23,42,0.7)", padding: "20px", borderRadius: "14px" }}>
                  <div style={{ fontSize: "12px", color: "#94a3b8" }}>Fee Status</div>
                  <div style={{ fontSize: "26px", fontWeight: "800", color: student.feeStatus === "Paid" ? "#34d399" : "#f87171" }}>{student.feeStatus || "Unpaid"}</div>
                </div>
              </div>
            </div>

            {student.feeStatus !== "Paid" && (
              <div className="modern-card" style={{ padding: "22px" }}>
                <h4 style={{ margin: "0 0 10px", color: "#facc15", fontSize: "16px" }}>💳 Submit Fee Payment Receipt (JazzCash / EasyPaisa / Bank)</h4>
                {feeMsg && <div style={{ color: "#34d399", fontSize: "13px", marginBottom: "10px", fontWeight: "700" }}>{feeMsg}</div>}
                <form onSubmit={handleFeeSubmit} style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                  <select value={feeMethod} onChange={(e) => setFeeMethod(e.target.value)} style={{ ...inp, width: "160px" }}>
                    <option value="JazzCash">JazzCash</option>
                    <option value="EasyPaisa">EasyPaisa</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                  </select>
                  <input type="text" required placeholder="Enter Transaction ID (TID)..." value={feeTid} onChange={(e) => setFeeTid(e.target.value)} style={{ ...inp, flex: 1, minWidth: "200px" }} />
                  <button type="submit" className="glow-btn" style={{ padding: "11px 20px", fontSize: "13px" }}>Submit Receipt</button>
                </form>
              </div>
            )}
          </div>
        )}

        {tab === "certificate" && (
          isCertified ? (
            <div>
              <div style={{ marginBottom: "14px", textAlign: "right" }}>
                <button onClick={() => window.print()} className="glow-btn" style={{ padding: "10px 20px", fontSize: "13px" }}>🖨️ Print / Save PDF</button>
              </div>
              <div className="print-certificate" style={{ background: "linear-gradient(135deg, #0f172a, #1e1b4b, #0f172a)", border: "3px solid #facc15", borderRadius: "18px", padding: "32px 24px", textAlign: "center" }}>
                <div style={{ display: "inline-block", background: "rgba(250,204,21,0.15)", border: "1px solid #facc15", color: "#facc15", padding: "4px 14px", borderRadius: "99px", fontSize: "11px", fontWeight: "800", marginBottom: "12px" }}>
                  🏆 OFFICIAL VERIFIED CREDENTIAL
                </div>
                <h2 style={{ fontSize: "28px", fontWeight: "900", color: "#facc15", margin: "0 0 6px" }}>CERTIFICATE OF COMPLETION</h2>
                <p style={{ color: "#94a3b8", fontSize: "13px", margin: "0 0 18px" }}>BrightFuture Tech Academy proudly certifies that</p>
                <div style={{ fontSize: "30px", fontWeight: "800", color: "white", borderBottom: "2px solid rgba(56,189,248,0.5)", display: "inline-block", padding: "0 24px 6px", marginBottom: "16px" }}>{student.name}</div>
                <p style={{ color: "#cbd5e1", fontSize: "14px", maxWidth: "540px", margin: "0 auto 18px" }}>
                  has completed <strong style={{ color: "#38bdf8" }}>{student.course}</strong> with <strong style={{ color: "#34d399" }}>{student.marks}% (Grade {grade})</strong>.
                </p>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "6px", marginBottom: "18px" }}>
                  <div style={{ background: "white", padding: "6px", borderRadius: "8px" }}>
                    <img src={qrImgSrc} alt="QR Code" style={{ width: "90px", height: "90px", display: "block" }} />
                  </div>
                  <span style={{ fontSize: "10px", color: "#94a3b8" }}>Scan QR to Verify</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "1px solid rgba(255,255,255,0.12)", paddingTop: "16px", fontSize: "12px", color: "#94a3b8", flexWrap: "wrap", gap: "10px" }}>
                  <span>Verify ID: <strong style={{ color: "#38bdf8" }}>{student.rollNo || "BFT-2026"}-CERT</strong></span>
                  <span style={{ background: "#facc15", color: "#090d16", padding: "5px 14px", borderRadius: "99px", fontWeight: "800" }}>★ GOLD SEAL VERIFIED</span>
                  <span>Director: <strong style={{ color: "white" }}>M. Rehan Maqsood</strong></span>
                </div>
              </div>
            </div>
          ) : (
            <div className="modern-card" style={{ padding: "32px", textAlign: "center" }}>
              <h4 style={{ margin: "0 0 8px", color: "#facc15", fontSize: "18px" }}>🔒 Certificate Locked</h4>
              <p style={{ margin: 0, color: "#94a3b8", fontSize: "13px" }}>Requires Admin Approval, 50%+ Marks, and Paid Fee Status.</p>
            </div>
          )
        )}
      </main>
    </div>
  );
}

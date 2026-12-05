import { useState, useEffect } from "react";

export default function AdminDashboard({
  students,
  formData,
  setFormData,
  editId,
  setEditId,
  errorMsg,
  successMsg,
  handleStudentSubmit,
  handleEdit,
  handleDelete,
  handleLogout,
  onRefreshStudents,
}) {
  const [adminTab, setAdminTab] = useState("admissions");
  const [search, setSearch] = useState("");
  const [pendingUsers, setPendingUsers] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [replyText, setReplyText] = useState({});
  const [notices, setNotices] = useState([]);
  const [noticeTitle, setNoticeTitle] = useState("");
  const [noticeTag, setNoticeTag] = useState("NEW BATCH");
  const [lectures, setLectures] = useState([]);
  const [lecForm, setLecForm] = useState({
    course: "MERN Stack",
    title: "",
    videoUrl: "",
    notes: "",
  });

  // Submissions & Quizzes State
  const [submissions, setSubmissions] = useState([]);
  const [gradeInputs, setGradeInputs] = useState({});
  const [quizzes, setQuizzes] = useState([]);
  const [quizForm, setQuizForm] = useState({
    course: "MERN Stack",
    question: "",
    opt0: "",
    opt1: "",
    opt2: "",
    opt3: "",
    correctIndex: 0,
  });

  // Live Class & Fee Receipts State
  const [liveForm, setLiveForm] = useState({ isLive: false, topic: "", meetUrl: "" });
  const [feeSlips, setFeeSlips] = useState([]);

  const [toast, setToast] = useState("");
  const [busy, setBusy] = useState(false);

  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";
  const token = localStorage.getItem("token");
  const authHeader = {
    "Content-Type": "application/json",
    Authorization: "Bearer " + token,
  };

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3200);
  };

  const fetchAll = async () => {
    try {
      const [pendRes, inqRes, notRes, lecRes, subRes, quizRes, liveRes, feeRes] = await Promise.all([
        fetch(API_URL + "/students/pending", { headers: authHeader }),
        fetch(API_URL + "/inquiries", { headers: authHeader }),
        fetch(API_URL + "/notices"),
        fetch(API_URL + "/lectures", { headers: authHeader }),
        fetch(API_URL + "/submissions", { headers: authHeader }),
        fetch(API_URL + "/quizzes", { headers: authHeader }),
        fetch(API_URL + "/live-class"),
        fetch(API_URL + "/fees", { headers: authHeader }),
      ]);
      if (pendRes.ok) setPendingUsers((await pendRes.json()).pendingUsers || []);
      if (inqRes.ok) setInquiries((await inqRes.json()).inquiries || []);
      if (notRes.ok) setNotices((await notRes.json()).notices || []);
      if (lecRes.ok) setLectures((await lecRes.json()).lectures || []);
      if (subRes.ok) setSubmissions((await subRes.json()).submissions || []);
      if (quizRes.ok) setQuizzes((await quizRes.json()).quizzes || []);
      if (liveRes.ok) {
        const ld = await liveRes.json();
        if (ld.liveClass) setLiveForm(ld.liveClass);
      }
      if (feeRes.ok) setFeeSlips((await feeRes.json()).fees || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const handleApproveApplicant = async (userId, selectedCourse) => {
    if (busy) return;
    setBusy(true);
    try {
      const res = await fetch(API_URL + "/students/approve/" + userId, {
        method: "POST",
        headers: authHeader,
        body: JSON.stringify({ course: selectedCourse }),
      });
      const data = await res.json();
      if (res.ok) {
        showToast(data.message || "Student Approved & Email Sent!");
        fetchAll();
        if (onRefreshStudents) onRefreshStudents();
      } else {
        showToast(data.message || "Approval failed");
      }
    } catch {
      showToast("Network error while approving");
    }
    setBusy(false);
  };

  const apiAction = async (url, method, body, successText, resetFn) => {
    if (busy) return;
    setBusy(true);
    try {
      const res = await fetch(API_URL + url, {
        method,
        headers: authHeader,
        body: body ? JSON.stringify(body) : undefined,
      });
      const data = await res.json();
      if (res.ok) {
        if (resetFn) resetFn();
        fetchAll();
        if (onRefreshStudents) onRefreshStudents();
        showToast(successText || data.message || "Done!");
      } else {
        showToast(data.message || "Action failed");
      }
    } catch {
      showToast("Network error.");
    }
    setBusy(false);
  };

  const handleGradeSubmission = (subId) => {
    const entry = gradeInputs[subId] || {};
    apiAction(
      "/submissions/" + subId + "/grade",
      "PUT",
      {
        marks: Number(entry.marks || 0),
        feedback: entry.feedback || "Good work!",
      },
      "✅ Assignment graded & marks updated!"
    );
  };

  const handleAddQuiz = (e) => {
    e.preventDefault();
    if (!quizForm.question.trim()) return;
    apiAction(
      "/quizzes",
      "POST",
      {
        course: quizForm.course,
        question: quizForm.question,
        options: [quizForm.opt0, quizForm.opt1, quizForm.opt2, quizForm.opt3],
        correctIndex: Number(quizForm.correctIndex),
      },
      "🧠 Quiz question added!",
      () =>
        setQuizForm({
          ...quizForm,
          question: "",
          opt0: "",
          opt1: "",
          opt2: "",
          opt3: "",
          correctIndex: 0,
        })
    );
  };

  const inp = {
    padding: "11px",
    borderRadius: "10px",
    border: "1px solid rgba(255,255,255,0.15)",
    fontSize: "14px",
    backgroundColor: "rgba(15, 23, 42, 0.85)",
    color: "white",
    width: "100%",
  };

  const filteredStudents = students.filter((s) =>
    [s.name, s.course, s.rollNo].some(
      (v) => v && v.toLowerCase().includes(search.toLowerCase())
    )
  );
  const paidCount = students.filter((s) => s.feeStatus === "Paid").length;
  const feePercent = students.length ? Math.round((paidCount / students.length) * 100) : 0;
  const avgMarks = students.length
    ? Math.round(students.reduce((acc, s) => acc + (s.marks || 0), 0) / students.length)
    : 0;
  return (
    <div style={{ minHeight: "100vh", background: "#090d16", color: "#f8fafc", display: "flex", flexWrap: "wrap" }}>
      {toast && <div className="toast-banner">{toast}</div>}

      {/* Left Clean Sidebar */}
      <aside style={{ width: "250px", flexGrow: 0, flexShrink: 0, background: "#060911", borderRight: "1px solid rgba(255,255,255,0.08)", padding: "24px 16px", display: "flex", flexDirection: "column", justifyContent: "space-between", minHeight: "100vh" }}>
        <div>
          <div style={{ padding: "0 10px 20px", borderBottom: "1px solid rgba(255,255,255,0.08)", marginBottom: "20px" }}>
            <h2 style={{ margin: 0, fontSize: "20px", fontWeight: "800" }}>
              🎓 Admin <span style={{ color: "#38bdf8" }}>Workspace</span>
            </h2>
            <span style={{ fontSize: "11px", color: "#34d399", fontWeight: "600" }}>● BrightFuture Control</span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {[
              { id: "admissions", label: "⏳ Pending Admissions (" + pendingUsers.length + ")" },
              { id: "overview", label: "📊 Analytics Overview" },
              { id: "students", label: "👨‍🎓 Students (" + students.length + ")" },
              { id: "submissions", label: "💻 Projects & Quizzes (" + submissions.length + ")" },
              { id: "fees", label: "💳 Fee Receipts (" + feeSlips.length + ")" },
              { id: "content", label: "🎬 Classroom & Inbox (" + inquiries.length + ")" },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setAdminTab(item.id)}
                style={{
                  textAlign: "left",
                  padding: "12px 14px",
                  borderRadius: "10px",
                  fontWeight: "700",
                  fontSize: "13px",
                  cursor: "pointer",
                  border: adminTab === item.id ? "1px solid #38bdf8" : "1px solid transparent",
                  background: adminTab === item.id ? "rgba(56, 189, 248, 0.16)" : "transparent",
                  color: adminTab === item.id ? "#38bdf8" : "#cbd5e1",
                }}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={handleLogout}
          style={{ width: "100%", padding: "11px", background: "rgba(239,68,68,0.15)", color: "#f87171", border: "1px solid rgba(239,68,68,0.4)", borderRadius: "10px", fontWeight: "700", cursor: "pointer", marginTop: "20px" }}
        >
          Logout Admin
        </button>
      </aside>

      {/* Right Main Content Area */}
      <main style={{ flex: 1, minWidth: "300px", padding: "28px 24px", maxWidth: "1050px" }}>
        {/* TAB 1: PENDING ADMISSIONS */}
        {adminTab === "admissions" && (
          <div className="modern-card" style={{ padding: "24px" }}>
            <h3 style={{ margin: "0 0 6px", fontSize: "22px", fontWeight: "800" }}>
              ⏳ New Admission Requests ({pendingUsers.length})
            </h3>
            <p style={{ color: "#94a3b8", fontSize: "13px", marginBottom: "20px" }}>
              Website par "Apply Now" karne wale students ko 1 click mein approve karein aur Roll No issue karein:
            </p>

            {pendingUsers.length === 0 ? (
              <div style={{ background: "rgba(15,23,42,0.6)", padding: "30px", borderRadius: "14px", textAlign: "center", color: "#94a3b8", fontSize: "14px" }}>
                ✅ Koi pending admission request nahi hai! Sab applicants approve ho chuke hain.
              </div>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "16px" }}>
                {pendingUsers.map((u) => (
                  <div key={u._id} style={{ background: "rgba(15,23,42,0.8)", border: "1px solid rgba(56,189,248,0.3)", borderRadius: "14px", padding: "18px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                      <span style={{ background: "rgba(250,204,21,0.18)", color: "#facc15", padding: "3px 10px", borderRadius: "99px", fontSize: "11px", fontWeight: "800" }}>
                        NEW APPLICANT
                      </span>
                      <span style={{ fontSize: "12px", color: "#94a3b8" }}>Age: {u.age || 18}</span>
                    </div>
                    <h4 style={{ margin: "6px 0 2px", fontSize: "17px", fontWeight: "800", color: "white" }}>{u.name}</h4>
                    <p style={{ margin: "0 0 10px", fontSize: "12px", color: "#94a3b8" }}>{u.email}</p>
                    <div style={{ fontSize: "12px", color: "#38bdf8", fontWeight: "700", marginBottom: "14px" }}>
                      Applied Track: {u.course || "MERN Stack"}
                    </div>
                    <button
                      disabled={busy}
                      onClick={() => handleApproveApplicant(u._id, u.course || "MERN Stack")}
                      className="glow-btn"
                      style={{ width: "100%", padding: "10px", fontSize: "13px" }}
                    >
                      ✅ Approve & Assign Roll No
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: ANALYTICS OVERVIEW */}
        {adminTab === "overview" && (
          <div className="modern-card" style={{ padding: "24px" }}>
            <h3 style={{ margin: "0 0 18px", fontSize: "22px", fontWeight: "800" }}>📊 Academy Analytics Overview</h3>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "16px", marginBottom: "24px" }}>
              <div style={{ background: "linear-gradient(135deg, rgba(16,185,129,0.2), rgba(5,150,105,0.1))", padding: "18px", borderRadius: "14px", border: "1px solid rgba(16,185,129,0.35)" }}>
                <div style={{ fontSize: "12px", color: "#94a3b8", fontWeight: "600" }}>Total Enrolled Students</div>
                <div style={{ fontSize: "28px", fontWeight: "800", color: "#34d399", marginTop: "4px" }}>{students.length}</div>
              </div>
              <div style={{ background: "linear-gradient(135deg, rgba(56,189,248,0.2), rgba(37,99,235,0.1))", padding: "18px", borderRadius: "14px", border: "1px solid rgba(56,189,248,0.35)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", color: "#94a3b8", fontWeight: "600" }}>
                  <span>Fee Collection</span>
                  <span style={{ color: "#38bdf8" }}>{feePercent}%</span>
                </div>
                <div style={{ fontSize: "24px", fontWeight: "800", color: "#38bdf8", margin: "4px 0 8px" }}>{paidCount} / {students.length} Paid</div>
                <div style={{ height: "7px", background: "rgba(255,255,255,0.1)", borderRadius: "99px", overflow: "hidden" }}>
                  <div style={{ width: feePercent + "%", height: "100%", background: "linear-gradient(90deg, #10b981, #38bdf8)" }} />
                </div>
              </div>
              <div style={{ background: "linear-gradient(135deg, rgba(168,85,247,0.2), rgba(124,58,237,0.1))", padding: "18px", borderRadius: "14px", border: "1px solid rgba(168,85,247,0.35)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", color: "#94a3b8", fontWeight: "600" }}>
                  <span>Class Avg Score</span>
                  <span style={{ color: "#c084fc" }}>{avgMarks}%</span>
                </div>
                <div style={{ fontSize: "24px", fontWeight: "800", color: "#c084fc", margin: "4px 0 8px" }}>{avgMarks}% Overall</div>
                <div style={{ height: "7px", background: "rgba(255,255,255,0.1)", borderRadius: "99px", overflow: "hidden" }}>
                  <div style={{ width: avgMarks + "%", height: "100%", background: "linear-gradient(90deg, #a855f7, #ec4899)" }} />
                </div>
              </div>
            </div>

            <div style={{ background: "rgba(15,23,42,0.65)", padding: "18px", borderRadius: "14px", border: "1px solid rgba(168,85,247,0.25)" }}>
              <h4 style={{ margin: "0 0 12px", color: "#c084fc", fontSize: "15px" }}>Course Enrollment Breakdown</h4>
              {["MERN Stack", "Python & AI", "Web Development", "App Development", "UI/UX Design"].map((cName, idx) => {
                const count = students.filter((s) => s.course === cName).length;
                const pct = students.length ? Math.round((count / students.length) * 100) : 0;
                const colors = ["#10b981", "#38bdf8", "#a855f7", "#f59e0b", "#ec4899"];
                return (
                  <div key={cName} style={{ marginBottom: "8px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", marginBottom: "3px" }}>
                      <span style={{ color: "#cbd5e1" }}>{cName}</span>
                      <span style={{ color: colors[idx], fontWeight: "700" }}>{count} ({pct}%)</span>
                    </div>
                    <div style={{ height: "6px", background: "rgba(255,255,255,0.08)", borderRadius: "99px", overflow: "hidden" }}>
                      <div style={{ width: pct + "%", height: "100%", background: colors[idx] }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
        {/* TAB 3: STUDENTS DIRECTORY */}
        {adminTab === "students" && (
          <div className="modern-card" style={{ padding: "24px" }}>
            {errorMsg && <div style={{ background: "rgba(239,68,68,0.15)", border: "1px solid #ef4444", color: "#fca5a5", padding: "12px", borderRadius: "10px", marginBottom: "16px", fontSize: "14px" }}>⚠️ {errorMsg}</div>}
            {successMsg && <div style={{ background: "rgba(16,185,129,0.15)", border: "1px solid #10b981", color: "#6ee7b7", padding: "12px", borderRadius: "10px", marginBottom: "16px", fontSize: "14px" }}>✅ {successMsg}</div>}

            <form onSubmit={handleStudentSubmit} style={{ background: "rgba(15,23,42,0.55)", padding: "20px", borderRadius: "14px", border: "1px solid rgba(255,255,255,0.08)", marginBottom: "26px" }}>
              <h4 style={{ margin: "0 0 14px", color: "#38bdf8", fontSize: "16px" }}>{editId ? "✏️ Edit Student Record" : "➕ Direct Enroll New Student"}</h4>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(175px, 1fr))", gap: "12px" }}>
                <input type="text" placeholder="Student Name" required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} style={inp} />
                <input type="email" placeholder="Email (@gmail.com)" required value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} style={inp} />
                <input type="number" placeholder="Age (18-60)" required value={formData.age} onChange={(e) => setFormData({ ...formData, age: e.target.value })} style={inp} />
                <select required value={formData.course} onChange={(e) => setFormData({ ...formData, course: e.target.value })} style={inp}>
                  <option value="">-- Select Course --</option>
                  {["MERN Stack", "Web Development", "Python & AI", "App Development", "UI/UX Design"].map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                {!editId && <input type="text" placeholder="Password (default: student123)" value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} style={inp} />}
                <input type="number" placeholder="Attendance % (0-100)" min={0} max={100} value={formData.attendance} onChange={(e) => setFormData({ ...formData, attendance: e.target.value })} style={inp} />
                <input type="number" placeholder="Marks % (0-100)" min={0} max={100} value={formData.marks} onChange={(e) => setFormData({ ...formData, marks: e.target.value })} style={inp} />
                <select value={formData.feeStatus} onChange={(e) => setFormData({ ...formData, feeStatus: e.target.value })} style={inp}>
                  <option value="Unpaid">Fee: Unpaid</option>
                  <option value="Paid">Fee: Paid</option>
                </select>
                <select value={formData.courseCompleted ? "true" : "false"} onChange={(e) => setFormData({ ...formData, courseCompleted: e.target.value === "true" })} style={inp}>
                  <option value="false">Course: In Progress</option>
                  <option value="true">Course: Completed (Issue Cert)</option>
                </select>
              </div>
              <div style={{ marginTop: "14px", display: "flex", gap: "10px" }}>
                <button type="submit" className="glow-btn" style={{ padding: "11px 24px", fontSize: "14px" }}>{editId ? "Save Changes" : "+ Enroll Student"}</button>
                {editId && <button type="button" onClick={() => { setEditId(null); setFormData({ name: "", email: "", age: "", course: "", password: "", attendance: "", marks: "", feeStatus: "Unpaid", courseCompleted: false }); }} style={{ padding: "11px 18px", background: "rgba(255,255,255,0.1)", color: "#cbd5e1", border: "none", borderRadius: "10px", cursor: "pointer", fontWeight: "600" }}>Cancel</button>}
              </div>
            </form>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px", flexWrap: "wrap", gap: "10px" }}>
              <h4 style={{ margin: 0, fontSize: "17px" }}>Approved Students ({filteredStudents.length})</h4>
              <input type="text" placeholder="🔍 Search Name, Roll No, Course..." value={search} onChange={(e) => setSearch(e.target.value)} style={{ ...inp, width: "280px" }} />
            </div>

            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "14px" }}>
                <thead>
                  <tr style={{ background: "rgba(255,255,255,0.05)", textAlign: "left", borderBottom: "1px solid rgba(255,255,255,0.1)", color: "#94a3b8" }}>
                    {["Roll No", "Student", "Course", "Attendance", "Marks", "Fee", "Cert Status", "Actions"].map((h) => <th key={h} style={{ padding: "12px" }}>{h}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {filteredStudents.map((st) => (
                    <tr key={st._id} style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                      <td style={{ padding: "12px", fontWeight: "700", color: "#34d399" }}>{st.rollNo || "N/A"}</td>
                      <td style={{ padding: "12px" }}><div style={{ fontWeight: "700", color: "white" }}>{st.name}</div><div style={{ fontSize: "12px", color: "#94a3b8" }}>{st.email} • Age {st.age}</div></td>
                      <td style={{ padding: "12px", color: "#cbd5e1" }}>{st.course}</td>
                      <td style={{ padding: "12px", color: "#38bdf8", fontWeight: "600" }}>{st.attendance ?? 0}%</td>
                      <td style={{ padding: "12px", color: "#c084fc", fontWeight: "600" }}>{st.marks ?? 0}%</td>
                      <td style={{ padding: "12px" }}><span style={{ padding: "4px 10px", borderRadius: "99px", fontSize: "12px", fontWeight: "700", background: st.feeStatus === "Paid" ? "rgba(16,185,129,0.2)" : "rgba(239,68,68,0.2)", color: st.feeStatus === "Paid" ? "#34d399" : "#f87171" }}>{st.feeStatus || "Unpaid"}</span></td>
                      <td style={{ padding: "12px" }}><span style={{ padding: "4px 10px", borderRadius: "99px", fontSize: "12px", fontWeight: "700", background: st.courseCompleted ? "rgba(250,204,21,0.2)" : "rgba(148,163,184,0.15)", color: st.courseCompleted ? "#facc15" : "#94a3b8" }}>{st.courseCompleted ? "Completed" : "In Progress"}</span></td>
                      <td style={{ padding: "12px", display: "flex", gap: "8px" }}>
                        <button onClick={() => handleEdit(st)} style={{ padding: "6px 12px", background: "rgba(56,189,248,0.2)", color: "#38bdf8", border: "1px solid rgba(56,189,248,0.4)", borderRadius: "6px", cursor: "pointer", fontSize: "12px", fontWeight: "700" }}>Edit</button>
                        <button onClick={() => handleDelete(st._id)} style={{ padding: "6px 12px", background: "rgba(239,68,68,0.2)", color: "#f87171", border: "1px solid rgba(239,68,68,0.4)", borderRadius: "6px", cursor: "pointer", fontSize: "12px", fontWeight: "700" }}>Delete</button>
                      </td>
                    </tr>
                  ))}
                  {filteredStudents.length === 0 && <tr><td colSpan="8" style={{ textAlign: "center", padding: "24px", color: "#64748b" }}>No student records found.</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        )}
        {/* TAB 4: GITHUB SUBMISSIONS GRADING & QUIZ BUILDER */}
        {adminTab === "submissions" && (
          <div className="modern-card" style={{ padding: "24px", display: "flex", flexDirection: "column", gap: "22px" }}>
            <div style={{ background: "rgba(15,23,42,0.65)", padding: "18px", borderRadius: "14px", border: "1px solid rgba(192,132,252,0.3)" }}>
              <h4 style={{ margin: "0 0 12px", color: "#c084fc", fontSize: "16px" }}>
                💻 Student Project Submissions ({submissions.length})
              </h4>
              {submissions.length === 0 ? (
                <p style={{ color: "#94a3b8", fontSize: "13px" }}>Abhi kisi student ne project submit nahi kiya.</p>
              ) : (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))", gap: "14px" }}>
                  {submissions.map((sub) => (
                    <div key={sub._id} style={{ background: "rgba(9,13,22,0.85)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "12px", padding: "16px" }}>
                      <div style={{ fontWeight: "800", color: "white", fontSize: "15px" }}>{sub.title}</div>
                      <div style={{ fontSize: "12px", color: "#94a3b8", marginBottom: "8px" }}>
                        By: <strong style={{ color: "#34d399" }}>{sub.studentName}</strong> ({sub.rollNo})
                      </div>
                      <div style={{ display: "flex", gap: "10px", marginBottom: "12px" }}>
                        <a href={sub.githubUrl} target="_blank" rel="noreferrer" style={{ fontSize: "12px", color: "#38bdf8", fontWeight: "700" }}>🔗 GitHub</a>
                        {sub.liveUrl && <a href={sub.liveUrl} target="_blank" rel="noreferrer" style={{ fontSize: "12px", color: "#facc15", fontWeight: "700" }}>🌐 Live</a>}
                      </div>
                      <div style={{ display: "flex", gap: "6px" }}>
                        <input
                          type="number"
                          min={0}
                          max={100}
                          placeholder="Marks"
                          value={gradeInputs[sub._id]?.marks ?? sub.marks ?? ""}
                          onChange={(e) => setGradeInputs({ ...gradeInputs, [sub._id]: { ...gradeInputs[sub._id], marks: e.target.value } })}
                          style={{ ...inp, width: "80px", padding: "8px", fontSize: "12px" }}
                        />
                        <input
                          type="text"
                          placeholder="Feedback..."
                          value={gradeInputs[sub._id]?.feedback ?? sub.feedback ?? ""}
                          onChange={(e) => setGradeInputs({ ...gradeInputs, [sub._id]: { ...gradeInputs[sub._id], feedback: e.target.value } })}
                          style={{ ...inp, padding: "8px", fontSize: "12px" }}
                        />
                        <button type="button" disabled={busy} onClick={() => handleGradeSubmission(sub._id)} className="glow-btn" style={{ padding: "8px 12px", fontSize: "12px" }}>
                          Save
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div style={{ background: "rgba(15,23,42,0.65)", padding: "18px", borderRadius: "14px", border: "1px solid rgba(16,185,129,0.3)" }}>
              <h4 style={{ margin: "0 0 12px", color: "#34d399", fontSize: "16px" }}>
                🧠 Add Course Quiz MCQ ({quizzes.length})
              </h4>
              <form onSubmit={handleAddQuiz} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "10px", marginBottom: "14px" }}>
                <select value={quizForm.course} onChange={(e) => setQuizForm({ ...quizForm, course: e.target.value })} style={inp}>
                  {["MERN Stack", "Web Development", "Python & AI", "App Development", "UI/UX Design"].map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                <input type="text" placeholder="Question text..." required value={quizForm.question} onChange={(e) => setQuizForm({ ...quizForm, question: e.target.value })} style={inp} />
                <input type="text" placeholder="Option 1" required value={quizForm.opt0} onChange={(e) => setQuizForm({ ...quizForm, opt0: e.target.value })} style={inp} />
                <input type="text" placeholder="Option 2" required value={quizForm.opt1} onChange={(e) => setQuizForm({ ...quizForm, opt1: e.target.value })} style={inp} />
                <input type="text" placeholder="Option 3" required value={quizForm.opt2} onChange={(e) => setQuizForm({ ...quizForm, opt2: e.target.value })} style={inp} />
                <input type="text" placeholder="Option 4" required value={quizForm.opt3} onChange={(e) => setQuizForm({ ...quizForm, opt3: e.target.value })} style={inp} />
                <select value={quizForm.correctIndex} onChange={(e) => setQuizForm({ ...quizForm, correctIndex: e.target.value })} style={inp}>
                  <option value={0}>Correct: Option 1</option>
                  <option value={1}>Correct: Option 2</option>
                  <option value={2}>Correct: Option 3</option>
                  <option value={3}>Correct: Option 4</option>
                </select>
                <button type="submit" disabled={busy} className="glow-btn" style={{ padding: "10px 16px" }}>+ Add MCQ</button>
              </form>
              <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                {quizzes.map((q) => (
                  <div key={q._id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "rgba(255,255,255,0.04)", padding: "8px 12px", borderRadius: "8px", fontSize: "12px" }}>
                    <span><strong style={{ color: "#38bdf8" }}>[{q.course}]</strong> {q.question}</span>
                    <button type="button" onClick={() => apiAction("/quizzes/" + q._id, "DELETE", null, "🗑️ MCQ deleted.")} style={{ background: "none", border: "none", color: "#f87171", cursor: "pointer", fontWeight: "700" }}>✕</button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
        {/* TAB 5: FEE RECEIPTS APPROVAL */}
        {adminTab === "fees" && (
          <div className="modern-card" style={{ padding: "24px" }}>
            <h3 style={{ margin: "0 0 6px", fontSize: "20px", fontWeight: "800", color: "#facc15" }}>
              💳 Submitted Fee Receipts ({feeSlips.length})
            </h3>
            <p style={{ color: "#94a3b8", fontSize: "13px", marginBottom: "18px" }}>
              Students ki JazzCash / EasyPaisa / Bank TID verify karke 1 click mein Fee Paid mark karein:
            </p>

            {feeSlips.length === 0 ? (
              <div style={{ background: "rgba(15,23,42,0.6)", padding: "28px", borderRadius: "14px", textAlign: "center", color: "#94a3b8", fontSize: "14px" }}>
                Abhi koi fee receipt submit nahi hui.
              </div>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "14px" }}>
                {feeSlips.map((slip) => (
                  <div key={slip._id} style={{ background: "rgba(15,23,42,0.8)", border: "1px solid rgba(250,204,21,0.3)", borderRadius: "14px", padding: "16px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                      <span style={{ background: "rgba(56,189,248,0.18)", color: "#38bdf8", padding: "3px 10px", borderRadius: "99px", fontSize: "11px", fontWeight: "800" }}>
                        {slip.method}
                      </span>
                      <span style={{ fontSize: "11px", fontWeight: "800", color: slip.status === "Approved" ? "#34d399" : "#facc15" }}>
                        {slip.status || "Pending"}
                      </span>
                    </div>
                    <div style={{ fontWeight: "800", color: "white", fontSize: "15px" }}>{slip.studentName}</div>
                    <div style={{ fontSize: "12px", color: "#94a3b8", marginBottom: "6px" }}>{slip.rollNo} • {slip.studentEmail}</div>
                    <div style={{ background: "rgba(9,13,22,0.8)", padding: "8px 10px", borderRadius: "8px", fontSize: "12px", color: "#34d399", fontWeight: "700", marginBottom: "12px" }}>
                      TID: {slip.transactionId}
                    </div>
                    {slip.status !== "Approved" && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => apiAction("/fees/" + slip._id + "/approve", "PUT", null, "✅ Fee Approved & Student Marked Paid!")}
                        className="glow-btn"
                        style={{ width: "100%", padding: "9px", fontSize: "12px" }}
                      >
                        ✅ Verify & Mark Fee Paid
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
        {/* TAB 6: LIVE CLASS, CLASSROOM & INBOX */}
        {adminTab === "content" && (
          <div className="modern-card" style={{ padding: "24px", display: "flex", flexDirection: "column", gap: "20px" }}>
            <div style={{ background: "rgba(15,23,42,0.65)", padding: "18px", borderRadius: "14px", border: "1px solid rgba(239,68,68,0.35)" }}>
              <h4 style={{ margin: "0 0 12px", color: "#f87171", fontSize: "15px" }}>🔴 Live Class Broadcast (Zoom / Google Meet)</h4>
              <form onSubmit={(e) => { e.preventDefault(); apiAction("/live-class", "POST", liveForm, "🔴 Live Class status updated!"); }} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "10px" }}>
                <input type="text" placeholder="Session Topic (e.g. React Hooks Live)" value={liveForm.topic} onChange={(e) => setLiveForm({ ...liveForm, topic: e.target.value })} style={inp} />
                <input type="url" placeholder="Google Meet / Zoom URL" value={liveForm.meetUrl} onChange={(e) => setLiveForm({ ...liveForm, meetUrl: e.target.value })} style={inp} />
                <select value={liveForm.isLive ? "true" : "false"} onChange={(e) => setLiveForm({ ...liveForm, isLive: e.target.value === "true" })} style={inp}>
                  <option value="false">Status: Offline</option>
                  <option value="true">Status: 🔴 LIVE NOW</option>
                </select>
                <button type="submit" disabled={busy} className="glow-btn" style={{ padding: "10px 16px" }}>Save Live Status</button>
              </form>
            </div>

            <div style={{ background: "rgba(15,23,42,0.65)", padding: "18px", borderRadius: "14px", border: "1px solid rgba(56,189,248,0.25)" }}>
              <h4 style={{ margin: "0 0 12px", color: "#38bdf8", fontSize: "15px" }}>📢 Publish Live Website Notice</h4>
              <form onSubmit={(e) => { e.preventDefault(); if (noticeTitle.trim()) apiAction("/notices", "POST", { title: noticeTitle, tag: noticeTag }, "Notice published!", () => setNoticeTitle("")); }} style={{ display: "flex", gap: "8px", marginBottom: "12px", flexWrap: "wrap" }}>
                <select value={noticeTag} onChange={(e) => setNoticeTag(e.target.value)} style={{ ...inp, width: "140px" }}>
                  {["NEW BATCH", "EXAM ALERT", "HOLIDAY", "UPDATE"].map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
                <input type="text" placeholder="Write announcement..." value={noticeTitle} onChange={(e) => setNoticeTitle(e.target.value)} style={{ ...inp, flex: 1, minWidth: "200px" }} />
                <button type="submit" disabled={busy} className="glow-btn" style={{ padding: "10px 18px" }}>Post</button>
              </form>
              <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                {notices.map((n) => (
                  <div key={n._id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "rgba(255,255,255,0.04)", padding: "8px 12px", borderRadius: "8px", fontSize: "13px" }}>
                    <span><strong style={{ color: "#facc15" }}>[{n.tag}]</strong> {n.title}</span>
                    <button type="button" onClick={() => apiAction("/notices/" + n._id, "DELETE", null, "Notice deleted.")} style={{ background: "none", border: "none", color: "#f87171", cursor: "pointer", fontWeight: "700" }}>✕</button>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ background: "rgba(15,23,42,0.65)", padding: "18px", borderRadius: "14px", border: "1px solid rgba(16,185,129,0.3)" }}>
              <h4 style={{ margin: "0 0 12px", color: "#34d399", fontSize: "15px" }}>🎬 Upload Course Video Lecture & Study Notes</h4>
              <form onSubmit={(e) => { e.preventDefault(); if (lecForm.title.trim() && lecForm.videoUrl.trim()) apiAction("/lectures", "POST", lecForm, "Lecture added!", () => setLecForm({ ...lecForm, title: "", videoUrl: "", notes: "" })); }} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "10px", marginBottom: "14px" }}>
                <select value={lecForm.course} onChange={(e) => setLecForm({ ...lecForm, course: e.target.value })} style={inp}>
                  {["MERN Stack", "Web Development", "Python & AI", "App Development", "UI/UX Design"].map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                <input type="text" placeholder="Lecture Title" required value={lecForm.title} onChange={(e) => setLecForm({ ...lecForm, title: e.target.value })} style={inp} />
                <input type="text" placeholder="YouTube / Video Link" required value={lecForm.videoUrl} onChange={(e) => setLecForm({ ...lecForm, videoUrl: e.target.value })} style={inp} />
                <input type="text" placeholder="Short Notes" value={lecForm.notes} onChange={(e) => setLecForm({ ...lecForm, notes: e.target.value })} style={inp} />
                <button type="submit" disabled={busy} className="glow-btn" style={{ padding: "10px 16px" }}>+ Add Lecture</button>
              </form>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                {lectures.map((lec) => (
                  <div key={lec._id} style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", padding: "6px 12px", borderRadius: "8px", fontSize: "12px", display: "flex", alignItems: "center", gap: "8px" }}>
                    <span style={{ color: "#34d399", fontWeight: "700" }}>[{lec.course}]</span><span>{lec.title}</span>
                    <button type="button" onClick={() => apiAction("/lectures/" + lec._id, "DELETE", null, "Lecture removed.")} style={{ background: "none", border: "none", color: "#f87171", cursor: "pointer", fontWeight: "700" }}>✕</button>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 style={{ margin: "0 0 14px", fontSize: "16px", color: "#c084fc" }}>📩 Student Inquiries ({inquiries.length})</h4>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "14px" }}>
                {inquiries.map((inq) => (
                  <div key={inq._id} style={{ background: "rgba(15,23,42,0.75)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "12px", padding: "16px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", marginBottom: "8px" }}>
                      <div><div style={{ fontWeight: "700", color: "white" }}>{inq.name}</div><div style={{ fontSize: "12px", color: "#38bdf8" }}>{inq.email}</div></div>
                      <button type="button" onClick={() => apiAction("/inquiries/" + inq._id, "DELETE", null, "Inquiry deleted.")} style={{ background: "rgba(239,68,68,0.15)", color: "#f87171", border: "none", borderRadius: "6px", padding: "4px 8px", fontSize: "11px", cursor: "pointer", fontWeight: "700" }}>Delete</button>
                    </div>
                    <p style={{ color: "#cbd5e1", fontSize: "13px", marginBottom: "10px" }}>{inq.message}</p>
                    {inq.reply && <div style={{ background: "rgba(16,185,129,0.15)", borderLeft: "3px solid #10b981", padding: "8px 10px", borderRadius: "6px", marginBottom: "10px", fontSize: "12px", color: "#6ee7b7" }}><strong>Reply:</strong> {inq.reply}</div>}
                    <div style={{ display: "flex", gap: "6px" }}>
                      <input type="text" placeholder="Write a reply..." value={replyText[inq._id] || ""} onChange={(e) => setReplyText({ ...replyText, [inq._id]: e.target.value })} style={{ ...inp, padding: "8px 10px", fontSize: "12px" }} />
                      <button type="button" disabled={busy} onClick={() => { if (replyText[inq._id]?.trim()) apiAction("/inquiries/" + inq._id + "/reply", "PUT", { reply: replyText[inq._id] }, "Reply sent!", () => setReplyText({ ...replyText, [inq._id]: "" })); }} style={{ padding: "8px 12px", background: "#10b981", color: "white", border: "none", borderRadius: "8px", fontSize: "12px", fontWeight: "700", cursor: "pointer" }}>Reply</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

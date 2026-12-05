import { useState, useEffect } from "react";
import PublicWebsite from "./PublicWebsite";
import StudentPortal from "./StudentPortal";
import AdminDashboard from "./AdminDashboard";


const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

function App() {
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [role, setRole] = useState(localStorage.getItem("role") || "user");
  const [page, setPage] = useState(localStorage.getItem("token") ? "dashboard" : "home");
  const [isLogin, setIsLogin] = useState(true);
  const [authData, setAuthData] = useState({
    name: "",
    email: "",
    password: "",
    age: "",
    course: "MERN Stack",
  });
  const [students, setStudents] = useState([]);
  const [myProfile, setMyProfile] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    age: "",
    course: "",
    password: "",
    attendance: "",
    marks: "",
    feeStatus: "Unpaid",
    courseCompleted: false,
  });
  const [editId, setEditId] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const isAdmin = role === "admin";
  const authHeaders = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };

  const fetchData = async () => {
    try {
      const endpoint = isAdmin
        ? `${API_URL}/students`
        : `${API_URL}/students/my-profile`;
      const res = await fetch(endpoint, { headers: authHeaders });
      if (res.status === 401) return handleLogout();
      const data = await res.json();
      if (isAdmin) {
        setStudents(data.students || []);
      } else if (!res.ok) {
        setErrorMsg(data.message);
      } else {
        setMyProfile(data.student);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (token) {
      setPage("dashboard");
      fetchData();
    }
  }, [token, role]);

  const isValidEmail = (email) =>
    /^[a-zA-Z0-9._%+-]+@(gmail\.com|yahoo\.com|outlook\.com|hotmail\.com)$/i.test(email);

  const handleAuth = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (!isValidEmail(authData.email)) {
      return setErrorMsg("Please enter a valid @gmail.com, @yahoo.com, or @outlook.com address.");
    }

    if (!isLogin && (Number(authData.age) < 18 || Number(authData.age) > 60)) {
      return setErrorMsg("Admission ke liye Age 18 se 60 ke darmiyan honi chahiye.");
    }

    const res = await fetch(`${API_URL}${isLogin ? "/auth/login" : "/auth/register"}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(authData),
    });
    const data = await res.json();
    if (!res.ok) return setErrorMsg(data.message);

    if (isLogin) {
      localStorage.setItem("token", data.token);
      localStorage.setItem("role", data.user.role);
      setToken(data.token);
      setRole(data.user.role);
      setPage("dashboard");
    } else {
      setSuccessMsg(data.message);
      setIsLogin(true);
    }
    setAuthData({ name: "", email: "", password: "", age: "", course: "MERN Stack" });
  };
  const handleStudentSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (formData.name.trim().length < 3 || !/^[a-zA-Z\s]+$/.test(formData.name)) {
      return setErrorMsg("Invalid Name: Please enter at least 3 alphabetic characters.");
    }
    if (!isValidEmail(formData.email)) {
      return setErrorMsg("Invalid Email: Please use a valid @gmail.com, @yahoo.com, or @outlook.com address.");
    }
    if (Number(formData.age) < 18 || Number(formData.age) > 60) {
      return setErrorMsg("Age Restriction: Student age must be between 18 and 60.");
    }
    if (!formData.course) {
      return setErrorMsg("Course Required: Please select a program from the dropdown.");
    }

    const payload = {
      ...formData,
      age: Number(formData.age),
      attendance: Number(formData.attendance || 0),
      marks: Number(formData.marks || 0),
    };

    const res = await fetch(editId ? `${API_URL}/students/${editId}` : `${API_URL}/students`, {
      method: editId ? "PUT" : "POST",
      headers: authHeaders,
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) return setErrorMsg(data.message);

    setSuccessMsg(data.message);
    setFormData({
      name: "",
      email: "",
      age: "",
      course: "",
      password: "",
      attendance: "",
      marks: "",
      feeStatus: "Unpaid",
      courseCompleted: false,
    });
    setEditId(null);
    fetchData();
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to permanently delete this student and their login account?")) return;
    await fetch(`${API_URL}/students/${id}`, { method: "DELETE", headers: authHeaders });
    fetchData();
  };

  const handleEdit = (st) => {
    setErrorMsg("");
    setSuccessMsg("");
    setEditId(st._id);
    setFormData({
      name: st.name,
      email: st.email,
      age: st.age,
      course: st.course,
      password: "",
      attendance: st.attendance ?? 0,
      marks: st.marks ?? 0,
      feeStatus: st.feeStatus || "Unpaid",
      courseCompleted: st.courseCompleted || false,
    });
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    setToken("");
    setRole("user");
    setStudents([]);
    setMyProfile(null);
    setErrorMsg("");
    setSuccessMsg("");
    setPage("home");
  };

  const inp = {
    padding: "12px",
    borderRadius: "10px",
    border: "1px solid rgba(255,255,255,0.15)",
    fontSize: "14px",
    backgroundColor: "rgba(15, 23, 42, 0.85)",
    color: "white",
    width: "100%",
  };

  if (!token && page === "home") {
    return (
      <PublicWebsite
        onOpenAuth={(loginMode, preselectedCourse = "MERN Stack") => {
          setIsLogin(loginMode);
          setAuthData((prev) => ({ ...prev, course: preselectedCourse }));
          setPage("auth");
        }}
      />
    );
  }

  if (!token && page === "auth") {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "radial-gradient(circle at top right, #1e3a8a, #090d16 65%, #064e3b)", padding: "15px" }}>
        <div className="modern-card" style={{ width: "420px", padding: "34px" }}>
          <button onClick={() => { setErrorMsg(""); setSuccessMsg(""); setPage("home"); }} style={{ background: "none", border: "none", color: "#94a3b8", cursor: "pointer", fontSize: "13px", padding: 0, marginBottom: "14px", fontWeight: "600" }}>
            ← Back to Website
          </button>
          <h2 style={{ textAlign: "center", marginBottom: "6px", fontSize: "26px", fontWeight: "800", color: "white" }}>
            {isLogin ? "🚀 Portal Login" : "✨ Online Admission"}
          </h2>
          <p style={{ textAlign: "center", color: "#94a3b8", fontSize: "13px", marginBottom: "22px" }}>
            {isLogin ? "Sign in to your Student or Admin portal" : "Select your career track & apply in 30 seconds"}
          </p>

          {errorMsg && <div style={{ background: "rgba(239,68,68,0.15)", border: "1px solid #ef4444", color: "#fca5a5", padding: "10px", borderRadius: "8px", marginBottom: "14px", fontSize: "13px" }}>⚠️ {errorMsg}</div>}
          {successMsg && <div style={{ background: "rgba(16,185,129,0.15)", border: "1px solid #10b981", color: "#6ee7b7", padding: "10px", borderRadius: "8px", marginBottom: "14px", fontSize: "13px" }}>✅ {successMsg}</div>}

          <form onSubmit={handleAuth} style={{ display: "flex", flexDirection: "column", gap: "13px" }}>
            {!isLogin && (
              <>
                <input type="text" placeholder="Full Name" required value={authData.name} onChange={(e) => setAuthData({ ...authData, name: e.target.value })} style={inp} />
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1.6fr", gap: "10px" }}>
                  <input type="number" placeholder="Age (18-60)" min={18} max={60} required value={authData.age} onChange={(e) => setAuthData({ ...authData, age: e.target.value })} style={inp} />
                  <select value={authData.course} onChange={(e) => setAuthData({ ...authData, course: e.target.value })} style={inp}>
                    {["MERN Stack", "Web Development", "Python & AI", "App Development", "UI/UX Design"].map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </>
            )}
            <input type="email" placeholder="Email (@gmail.com)" required value={authData.email} onChange={(e) => setAuthData({ ...authData, email: e.target.value })} style={inp} />
            <input type="password" placeholder="Password (min 6 chars)" minLength={6} required value={authData.password} onChange={(e) => setAuthData({ ...authData, password: e.target.value })} style={inp} />
            <button type="submit" className="glow-btn" style={{ padding: "13px", fontSize: "15px", marginTop: "4px" }}>
              {isLogin ? "Login to Dashboard →" : "Submit Admission Application ✨"}
            </button>
          </form>

          <p onClick={() => { setIsLogin(!isLogin); setErrorMsg(""); setSuccessMsg(""); }} style={{ marginTop: "18px", textAlign: "center", color: "#38bdf8", cursor: "pointer", fontSize: "14px", fontWeight: "600" }}>
            {isLogin ? "New Student? Apply for Admission" : "Already enrolled? Sign In"}
          </p>
        </div>
      </div>
    );
  }

  if (token && !isAdmin) {
    return <StudentPortal myProfile={myProfile} handleLogout={handleLogout} />;
  }

  return (
    <AdminDashboard
      students={students}
      formData={formData}
      setFormData={setFormData}
      editId={editId}
      setEditId={setEditId}
      errorMsg={errorMsg}
      successMsg={successMsg}
      handleStudentSubmit={handleStudentSubmit}
      handleEdit={handleEdit}
      handleDelete={handleDelete}
      handleLogout={handleLogout}
      onRefreshStudents={fetchData}
    />
  );
}

export default App;

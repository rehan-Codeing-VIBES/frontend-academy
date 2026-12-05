import { useState, useEffect } from "react";
import Navbar from "./components/Navbar";
import HeroSection from "./components/HeroSection";
import CoursesSection from "./components/CoursesSection";
import VerifyCertificate from "./components/VerifyCertificate";
import InquiryFooter from "./components/InquiryFooter";

export default function PublicWebsite({ onOpenAuth }) {
  const openLogin = () => onOpenAuth && onOpenAuth(true);
  const openSignup = (course = "MERN Stack") =>
    onOpenAuth && onOpenAuth(false, typeof course === "string" ? course : "MERN Stack");

  const [notices, setNotices] = useState([]);
  const [talentPool, setTalentPool] = useState([]);
  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

  useEffect(() => {
    fetch(API_URL + "/notices")
      .then((res) => res.json())
      .then((data) => setNotices(data.notices || []))
      .catch(() => {});

    fetch(API_URL + "/talent-pool")
      .then((res) => res.json())
      .then((data) => setTalentPool(data.grads || []))
      .catch(() => {});
  }, []);

  return (
    <div style={{ backgroundColor: "#060911", color: "#f8fafc", minHeight: "100vh", overflowX: "hidden" }}>
      <Navbar notices={notices} openLogin={openLogin} openSignup={openSignup} />
      <HeroSection openSignup={openSignup} />
      <CoursesSection openSignup={openSignup} />
      <VerifyCertificate talentPool={talentPool} API_URL={API_URL} />
      <InquiryFooter API_URL={API_URL} />
    </div>
  );
}

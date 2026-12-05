import React from "react";

export const theme: { [key: string]: React.CSSProperties } = {
  page: { minHeight: "100vh", background: "#f8fafc", color: "#0f172a", fontFamily: "system-ui, -apple-system, sans-serif" },
  hero: { position: "relative", backgroundImage: "linear-gradient(to bottom, rgba(15, 23, 42, 0.55), rgba(15, 23, 42, 0.92)), url('https://unsplash.com')", backgroundSize: "cover", backgroundPosition: "center 35%", color: "#ffffff", padding: "44px 24px 64px" },
  heroContainer: { maxWidth: "1100px", margin: "0 auto" },
  pillBadge: { display: "inline-flex", alignItems: "center", gap: "6px", background: "rgba(255, 255, 255, 0.14)", backdropFilter: "blur(10px)", border: "1px solid rgba(255, 255, 255, 0.22)", padding: "6px 14px", borderRadius: "999px", fontSize: "12px", fontWeight: 700, textTransform: "uppercase" },
  countdownRow: { display: "flex", gap: "12px", marginTop: "24px", flexWrap: "wrap" },
  countdownBox: { background: "rgba(15, 23, 42, 0.6)", backdropFilter: "blur(12px)", border: "1px solid rgba(255, 255, 255, 0.15)", borderRadius: "16px", padding: "12px 18px", minWidth: "68px", textAlign: "center" },
  floatingNavWrapper: { maxWidth: "1100px", margin: "-28px auto 28px", padding: "0 20px", position: "relative", zIndex: 10 },
  floatingNav: { background: "#ffffff", borderRadius: "20px", padding: "8px", display: "flex", gap: "6px", boxShadow: "0 12px 30px -5px rgba(15, 23, 42, 0.12)", border: "1px solid #e2e8f0", overflowX: "auto" },
  navBtn: { border: "none", padding: "11px 18px", borderRadius: "14px", fontSize: "14px", fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: "8px", whiteSpace: "nowrap" },
  main: { maxWidth: "1100px", margin: "0 auto", padding: "0 20px 80px" },
  sectionHeading: { fontSize: "22px", fontWeight: 800, color: "#0f172a", margin: "0 0 20px" },
  boardingPass: { background: "#ffffff", borderRadius: "22px", boxShadow: "0 10px 25px -5px rgba(15, 23, 42, 0.06)", border: "1px solid #e2e8f0", overflow: "hidden", display: "flex", flexDirection: "column" },
  boardingTop: { padding: "22px 24px" },
  boardingDivider: { borderTop: "2px dashed #cbd5e1", margin: "0 20px" },
  boardingBottom: { background: "#f8fafc", padding: "16px 24px", fontSize: "13px", color: "#475569", lineHeight: 1.6 },
  card: { background: "#ffffff", borderRadius: "22px", padding: "24px", boxShadow: "0 10px 25px -5px rgba(15, 23, 42, 0.05)", border: "1px solid #e2e8f0" },
  tag: { background: "#eff6ff", color: "#1d4ed8", fontSize: "11px", fontWeight: 800, padding: "5px 12px", borderRadius: "999px", textTransform: "uppercase" },
  codePill: { display: "inline-block", background: "#0f172a", color: "#38bdf8", fontFamily: "monospace", fontSize: "14px", fontWeight: 700, padding: "6px 14px", borderRadius: "10px", marginTop: "10px" },
  input: { width: "100%", boxSizing: "border-box", padding: "13px 16px", borderRadius: "12px", border: "1px solid #cbd5e1", fontSize: "14px", background: "#ffffff" },
  primaryBtn: { background: "linear-gradient(135deg, #0284c7 0%, #2563eb 100%)", color: "#ffffff", border: "none", borderRadius: "12px", padding: "13px 22px", fontWeight: 700, fontSize: "14px", cursor: "pointer", whiteSpace: "nowrap" },
};

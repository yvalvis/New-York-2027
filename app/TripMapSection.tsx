"use client";
import React, { useState, useRef } from "react";
import { theme } from "./styles";

function latLngToTile(lat: number, lng: number, zoom: number) {
  const n = Math.pow(2, zoom);
  const x = ((lng + 180) / 360) * n;
  const latRad = (lat * Math.PI) / 180;
  const y = ((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n;
  return { x, y };
}

function tileToLatLng(x: number, y: number, zoom: number) {
  const n = Math.pow(2, zoom);
  const lng = (x / n) * 360 - 180;
  const latRad = Math.atan(Math.sinh(Math.PI * (1 - (2 * y) / n)));
  const lat = (latRad * 180) / Math.PI;
  return { lat, lng };
}

export function TripMapTab({ restaurants = [], ideas = [], shopping = [], isDesktop }: any) {
  const [zoom, setZoom] = useState(13);
  const [center, setCenter] = useState({ lat: 40.742, lng: -74.006 });
  const [selectedPin, setSelectedPin] = useState<any>(null);
  const [showHome, setShowHome] = useState(true);
  const [showRest, setShowRest] = useState(true);
  const [showEvents, setShowEvents] = useState(true);
  const [showShop, setShowShop] = useState(true);
const shortlistedShop = shopping.filter((s: any) => s.is_shortlisted && s.lat && s.lng);

  const dragRef = useRef<{ startX: number; startY: number; startTileX: number; startTileY: number } | null>(null);

  const handlePointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).tagName === "BUTTON") return;
    const ct = latLngToTile(center.lat, center.lng, zoom);
    dragRef.current = { startX: e.clientX, startY: e.clientY, startTileX: ct.x, startTileY: ct.y };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragRef.current) return;
    const dx = (e.clientX - dragRef.current.startX) / 256;
    const dy = (e.clientY - dragRef.current.startY) / 256;
    setCenter(tileToLatLng(dragRef.current.startTileX - dx, dragRef.current.startTileY - dy, zoom));
  };

  const handlePointerUp = () => {
    dragRef.current = null;
  };

  const shortlistedRests = restaurants.filter((r: any) => r.is_shortlisted && r.lat && r.lng);
  const confirmedEvents = ideas.filter((i: any) => i.is_confirmed && i.lat && i.lng);

  const pins: any[] = [];
  if (showHome) {
    pins.push({
      id: "home",
      type: "home",
      icon: "🏠",
      color: "#dc2626",
      title: "Διαμονή (Hoboken)",
      subtitle: "103 Garden Street, Hoboken, NJ 07030",
      url: "https://google.com",
      lat: 40.7383,
      lng: -74.0315,
    });
  }
  if (showRest) {
    shortlistedRests.forEach((r: any) => {
      pins.push({
        id: "rest-" + r.id,
        type: "rest",
        icon: "🍽️",
        color: "#0284c7",
        title: r.name,
        subtitle: (r.neighborhood || "") + " " + (r.price_level || "") + (r.rating ? " ⭐ " + r.rating : ""),
        address: r.address,
        url: r.website_url,
        lat: r.lat,
        lng: r.lng,
      });
    });
  }
  if (showEvents) {
    confirmedEvents.forEach((ev: any) => {
      pins.push({
        id: "ev-" + ev.id,
        type: "event",
        icon: "🎟️",
        color: "#7c3aed",
        title: ev.title,
        subtitle: ev.note,
        address: ev.address,
        lat: ev.lat,
        lng: ev.lng,
      });
    });
  }
if (showShop) {
  shortlistedShop.forEach((s: any) => {
    pins.push({
      id: "shop-" + s.id,
      type: "shop",
      icon: "🛍️",
      color: "#db2777",
      title: s.name,
      subtitle: (s.category || "") + (s.neighborhood ? " • " + s.neighborhood : ""),
      address: s.address,
      url: s.website_url,
      lat: s.lat,
      lng: s.lng,
    });
  });
}
  
  const centerTile = latLngToTile(center.lat, center.lng, zoom);
  const baseTileX = Math.floor(centerTile.x);
  const baseTileY = Math.floor(centerTile.y);
  const offsetX = (centerTile.x - baseTileX) * 256;
  const offsetY = (centerTile.y - baseTileY) * 256;
  const gridOffsets = [-3, -2, -1, 0, 1, 2, 3];

  return (
    <div>
      <div style={{ ...theme.card, padding: "14px 18px", marginBottom: "16px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px" }}>
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          <button onClick={() => setShowHome(!showHome)} style={{ padding: "6px 12px", borderRadius: "12px", border: "none", fontSize: "12px", fontWeight: 700, cursor: "pointer", background: showHome ? "#fee2e2" : "#f1f5f9", color: showHome ? "#b91c1c" : "#64748b" }}>🏠 Διαμονή (1)</button>
          <button onClick={() => setShowRest(!showRest)} style={{ padding: "6px 12px", borderRadius: "12px", border: "none", fontSize: "12px", fontWeight: 700, cursor: "pointer", background: showRest ? "#e0f2fe" : "#f1f5f9", color: showRest ? "#0369a1" : "#64748b" }}>🍽️ Εστιατόρια ({shortlistedRests.length})</button>
          <button onClick={() => setShowEvents(!showEvents)} style={{ padding: "6px 12px", borderRadius: "12px", border: "none", fontSize: "12px", fontWeight: 700, cursor: "pointer", background: showEvents ? "#f3e8ff" : "#f1f5f9", color: showEvents ? "#6b21a8" : "#64748b" }}>🎟️ Events ({confirmedEvents.length})</button>
          <button onClick={() => setShowShop(!showShop)} style={{ padding: "6px 12px", borderRadius: "12px", border: "none", fontSize: "12px", fontWeight: 700, cursor: "pointer", background: showShop ? "#fce7f3" : "#f1f5f9", color: showShop ? "#9d174d" : "#64748b" }}>🛍️ Shopping ({shortlistedShop.length})</button>

        </div>

        <div style={{ display: "flex", gap: "6px" }}>
          <button onClick={() => setCenter({ lat: 40.7383, lng: -74.0315 })} style={{ padding: "6px 10px", borderRadius: "10px", border: "1px solid #cbd5e1", background: "#fff", fontSize: "12px", fontWeight: 700, cursor: "pointer" }}>🏠 Hoboken</button>
          <button onClick={() => setCenter({ lat: 40.7505, lng: -73.9934 })} style={{ padding: "6px 10px", borderRadius: "10px", border: "1px solid #cbd5e1", background: "#fff", fontSize: "12px", fontWeight: 700, cursor: "pointer" }}>🗽 Manhattan</button>
          <button onClick={() => setZoom((z) => Math.min(16, z + 1))} style={{ padding: "6px 12px", borderRadius: "10px", border: "none", background: "#0f172a", color: "#fff", fontWeight: 800, cursor: "pointer" }}>+</button>
          <button onClick={() => setZoom((z) => Math.max(11, z - 1))} style={{ padding: "6px 12px", borderRadius: "10px", border: "none", background: "#0f172a", color: "#fff", fontWeight: 800, cursor: "pointer" }}>−</button>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: isDesktop && selectedPin ? "2fr 1fr" : "1fr", gap: "18px" }}>
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          style={{ position: "relative", width: "100%", height: "500px", borderRadius: "22px", overflow: "hidden", border: "1px solid #cbd5e1", background: "#e2e8f0", cursor: "grab", touchAction: "none" }}
        >
          <div style={{ position: "absolute", left: "50%", top: "50%" }}>
            {gridOffsets.map((dx) =>
              gridOffsets.map((dy) => (
                <img
                  key={dx + "_" + dy}
                  src={"/api/map-tile?z=" + zoom + "&x=" + (baseTileX + dx) + "&y=" + (baseTileY + dy)}
                  alt=""
                  draggable={false}
                  style={{ position: "absolute", width: 256, height: 256, maxWidth: "none", left: dx * 256 - offsetX, top: dy * 256 - offsetY, pointerEvents: "none", userSelect: "none" }}
                />
              ))
            )}

            {pins.map((p) => {
              const pt = latLngToTile(p.lat, p.lng, zoom);
              const px = (pt.x - centerTile.x) * 256;
              const py = (pt.y - centerTile.y) * 256;
              const isSelected = selectedPin?.id === p.id;
              return (
                <button
                  key={p.id}
                  onClick={() => setSelectedPin(p)}
                  title={p.title}
                  style={{
                    position: "absolute",
                    left: px,
                    top: py,
                    transform: "translate(-50%, -50%) scale(" + (isSelected ? 1.25 : 1) + ")",
                    background: p.color,
                    color: "#fff",
                    width: "36px",
                    height: "36px",
                    borderRadius: "50%",
                    border: "3px solid #fff",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.35)",
                    fontSize: "16px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                    zIndex: isSelected ? 20 : 10,
                  }}
                >
                  {p.icon}
                </button>
              );
            })}
          </div>
          <div style={{ position: "absolute", bottom: 10, left: 12, background: "rgba(255,255,255,0.88)", padding: "4px 10px", borderRadius: "8px", fontSize: "11px", fontWeight: 700, color: "#334155", pointerEvents: "none" }}>
            ✋ Κράτα πατημένο αριστερό κλικ & σύρε για μετακίνηση
          </div>
        </div>

        {selectedPin && (
          <div style={theme.card}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
              <span style={{ ...theme.tag, background: selectedPin.color, color: "#fff" }}>
                {selectedPin.type === "home" ? "🏠 Διαμονή" : selectedPin.type === "rest" ? "🍽️ Εστιατόριο" : "🎟️ Event"}
              </span>
              <button onClick={() => setSelectedPin(null)} style={{ background: "none", border: "none", fontSize: "16px", cursor: "pointer" }}>✕</button>
            </div>
            <h3 style={{ margin: "0 0 6px", fontSize: "20px", fontWeight: 800 }}>{selectedPin.title}</h3>
            {selectedPin.subtitle && <p style={{ margin: "0 0 8px", fontSize: "14px", color: "#475569" }}>{selectedPin.subtitle}</p>}
            {selectedPin.address && <p style={{ margin: "0 0 14px", fontSize: "13px", color: "#64748b" }}>📍 {selectedPin.address}</p>}
            {selectedPin.url && (
              <a href={selectedPin.url} target="_blank" rel="noopener noreferrer" style={{ ...theme.primaryBtn, display: "inline-block", textDecoration: "none", fontSize: "13px" }}>
                🔗 Άνοιγμα Συνδέσμου / Χάρτη ↗
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

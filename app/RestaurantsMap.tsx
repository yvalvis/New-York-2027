"use client";
import React, { useEffect, useRef } from "react";

export function RestaurantsMap({ restaurants = [] }: { restaurants: any[] }) {
  const mapRef = useRef<HTMLDivElement>(null);
  const instanceRef = useRef<any>(null);

  useEffect(() => {
    if (!mapRef.current) return;

    const loadLeaflet = async () => {
      if (!(window as any).L) {
        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = "https://unpkg.com";
        document.head.appendChild(link);

        await new Promise<void>((resolve) => {
          const script = document.createElement("script");
          script.src = "https://unpkg.com";
          script.onload = () => resolve();
          document.head.appendChild(script);
        });
      }

      const L = (window as any).L;
      if (instanceRef.current) {
        instanceRef.current.remove();
      }

      const map = L.map(mapRef.current).setView([40.742, -74.005], 13);
      instanceRef.current = map;

      L.tileLayer("https://{s}about:sanitized{z}/{x}/{y}{r}.png", {
        attribution: "&copy; OpenStreetMap &copy; CARTO",
      }).addTo(map);

      const homeIcon = L.divIcon({
        html: '<div style="background:#dc2626;color:#fff;width:32px;height:32px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:16px;border:2px solid #fff;box-shadow:0 3px 8px rgba(0,0,0,0.35);">🏠</div>',
        className: "",
        iconSize:,
        iconAnchor:,
      });
      L.marker([40.7383, -74.0315], { icon: homeIcon })
        .addTo(map)
        .bindPopup("<b>🏠 Διαμονή (Hoboken)</b><br/>103 Garden St, Hoboken, NJ");

      const bounds: [number, number][] = [[40.7383, -74.0315]];

      restaurants.forEach((r) => {
        if (r.lat && r.lng) {
          bounds.push([r.lat, r.lng]);
          const pinIcon = L.divIcon({
            html: '<div style="background:#0284c7;color:#fff;width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:14px;border:2px solid #fff;box-shadow:0 3px 8px rgba(0,0,0,0.35);">🍽️</div>',
            className: "",
            iconSize:,
            iconAnchor:,
          });

          const popupHtml = `
            <div style="font-family:system-ui,sans-serif;min-width:170px;">
              <div style="font-weight:800;font-size:14px;margin-bottom:4px;">${r.name}</div>
              <div style="font-size:12px;color:#475569;margin-bottom:4px;">📍 ${r.neighborhood || ""} ${r.price_level ? "• " + r.price_level : ""} ${r.rating ? "• ⭐ " + r.rating : ""}</div>
              ${r.address ? `<div style="font-size:11px;color:#64748b;margin-bottom:6px;">${r.address}</div>` : ""}
              ${r.website_url ? `<a href="${r.website_url}" target="_blank" style="display:inline-block;background:#0f172a;color:#fff;padding:4px 10px;border-radius:6px;font-size:11px;font-weight:700;text-decoration:none;">Άνοιγμα URL ↗</a>` : ""}
            </div>
          `;
          L.marker([r.lat, r.lng], { icon: pinIcon }).addTo(map).bindPopup(popupHtml);
        }
      });

      if (bounds.length > 1) {
        map.fitBounds(bounds, { padding: [40, 40] });
      }
    };

    loadLeaflet();
    return () => {
      if (instanceRef.current) {
        instanceRef.current.remove();
        instanceRef.current = null;
      }
    };
  }, [restaurants]);

  return (
    <div style={{ background: "#fff", borderRadius: "22px", padding: "14px", border: "1px solid #e2e8f0", boxShadow: "0 10px 25px -5px rgba(15,23,42,0.06)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px", flexWrap: "wrap", gap: "8px" }}>
        <span style={{ fontSize: "13px", fontWeight: 700, color: "#334155" }}>
          🏠 Διαμονή (103 Garden St) • 🍽️ Εστιατόρια στον χάρτη ({restaurants.filter((r) => r.lat && r.lng).length}/{restaurants.length})
        </span>
      </div>
      <div ref={mapRef} style={{ width: "100%", height: "460px", borderRadius: "16px", zIndex: 1 }} />
    </div>
  );
}

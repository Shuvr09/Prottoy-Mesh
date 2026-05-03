"use client";
import { MapContainer, TileLayer, CircleMarker, Tooltip, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import districtCoordinates from "@/app/data/districtCoordinates";

// Fix Leaflet default marker icon issue
import L from "leaflet";
delete L.Icon.Default.prototype._getIconUrl;

const getColor = (level) => {
  switch (level) {
    case "critical": return "#EF4444";
    case "warning": return "#F97316";
    case "watch": return "#EAB308";
    default: return "#22C55E";
  }
};

const getRadius = (level) => {
  switch (level) {
    case "critical": return 18;
    case "warning": return 15;
    case "watch": return 13;
    default: return 10;
  }
};

const getLevelLabel = (level) => {
  switch (level) {
    case "critical": return "🔴 Critical Alert";
    case "warning": return "🟠 Warning";
    case "watch": return "🟡 Watch";
    default: return "🟢 Normal";
  }
};

// Pulsing animation for critical markers
const PulseStyle = () => (
  <style>{`
    @keyframes pulse-ring {
      0% { transform: scale(0.8); opacity: 1; }
      80%, 100% { transform: scale(2.2); opacity: 0; }
    }
    .leaflet-interactive.critical-pulse {
      animation: pulse-ring 2s cubic-bezier(0.215, 0.61, 0.355, 1) infinite;
    }
    .leaflet-container {
      background: #f0fdf4 !important;
      border-radius: 1rem;
    }
    .leaflet-tooltip {
      background: rgba(255,255,255,0.97) !important;
      border: 1px solid #e5e7eb !important;
      border-radius: 0.75rem !important;
      padding: 10px 14px !important;
      box-shadow: 0 10px 25px rgba(0,0,0,0.1) !important;
      font-family: inherit !important;
    }
    .leaflet-tooltip::before {
      border-top-color: rgba(255,255,255,0.97) !important;
    }
  `}</style>
);

export default function MapInner({ zones, onDistrictClick }) {
  // Build a lookup map from zones data
  const zoneMap = {};
  if (zones) {
    for (const zone of zones) {
      zoneMap[zone.district] = zone;
    }
  }

  return (
    <div className="relative w-full h-[520px] rounded-2xl overflow-hidden shadow-lg border border-gray-200">
      <PulseStyle />
      <MapContainer
        center={[23.685, 90.3563]}
        zoom={7}
        minZoom={6}
        maxZoom={10}
        style={{ height: "100%", width: "100%" }}
        scrollWheelZoom={true}
        className="z-0"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
        />

        {Object.entries(districtCoordinates).map(([name, coords]) => {
          const zone = zoneMap[name];
          const level = zone?.alertLevel || "normal";
          const color = getColor(level);
          const radius = getRadius(level);

          return (
            <CircleMarker
              key={name}
              center={[coords.lat, coords.lng]}
              radius={radius}
              pathOptions={{
                color: color,
                fillColor: color,
                fillOpacity: 0.6,
                weight: 2,
                opacity: 0.9,
              }}
              eventHandlers={{
                click: () => onDistrictClick && onDistrictClick(name),
                mouseover: (e) => {
                  e.target.setStyle({ fillOpacity: 0.9, weight: 3 });
                },
                mouseout: (e) => {
                  e.target.setStyle({ fillOpacity: 0.6, weight: 2 });
                },
              }}
            >
              <Tooltip direction="top" offset={[0, -10]}>
                <div className="text-center min-w-[140px]">
                  <div className="font-bold text-gray-900 text-sm">{name}</div>
                  <div className="text-xs text-gray-500">{coords.bn}</div>
                  <div className="mt-1.5 text-xs font-semibold" style={{ color }}>
                    {getLevelLabel(level)}
                  </div>
                  {zone?.topDisease && (
                    <div className="mt-1 text-xs text-gray-600">
                      Top: {zone.topDisease} ({zone.topDiseasePercentage}%)
                    </div>
                  )}
                  {zone?.totalPatients > 0 && (
                    <div className="text-xs text-gray-400 mt-0.5">
                      {zone.totalPatients} patients
                    </div>
                  )}
                </div>
              </Tooltip>
            </CircleMarker>
          );
        })}
      </MapContainer>

      {/* Map Legend */}
      <div className="absolute bottom-4 right-4 bg-white/95 backdrop-blur-sm rounded-xl p-3 shadow-lg border border-gray-200 z-[1000]">
        <div className="text-xs font-bold text-gray-700 mb-2">Alert Levels</div>
        {[
          { level: "normal", label: "Normal (<30%)", color: "#22C55E" },
          { level: "watch", label: "Watch (30-50%)", color: "#EAB308" },
          { level: "warning", label: "Warning (50-70%)", color: "#F97316" },
          { level: "critical", label: "Critical (70%+)", color: "#EF4444" },
        ].map((item) => (
          <div key={item.level} className="flex items-center gap-2 mb-1">
            <div
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: item.color }}
            />
            <span className="text-xs text-gray-600">{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

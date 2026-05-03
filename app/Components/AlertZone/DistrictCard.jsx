"use client";
import { useRouter } from "next/navigation";

const getAlertStyles = (level) => {
  switch (level) {
    case "critical":
      return {
        bg: "bg-red-50 border-red-200 hover:border-red-400",
        badge: "bg-red-500 text-white",
        dot: "bg-red-500",
        glow: "shadow-red-100",
        label: "Critical",
        emoji: "🔴",
      };
    case "warning":
      return {
        bg: "bg-orange-50 border-orange-200 hover:border-orange-400",
        badge: "bg-orange-500 text-white",
        dot: "bg-orange-500",
        glow: "shadow-orange-100",
        label: "Warning",
        emoji: "🟠",
      };
    case "watch":
      return {
        bg: "bg-yellow-50 border-yellow-200 hover:border-yellow-400",
        badge: "bg-yellow-500 text-white",
        dot: "bg-yellow-500",
        glow: "shadow-yellow-100",
        label: "Watch",
        emoji: "🟡",
      };
    default:
      return {
        bg: "bg-emerald-50/50 border-gray-200 hover:border-emerald-300",
        badge: "bg-emerald-500 text-white",
        dot: "bg-emerald-500",
        glow: "shadow-emerald-100",
        label: "Normal",
        emoji: "🟢",
      };
  }
};

export default function DistrictCard({ zone }) {
  const router = useRouter();
  const styles = getAlertStyles(zone.alertLevel);

  return (
    <button
      onClick={() => router.push(`/alert-zone/${encodeURIComponent(zone.district)}`)}
      className={`w-full text-left p-4 rounded-xl border-2 transition-all duration-300 hover:shadow-lg ${styles.bg} ${styles.glow} group`}
    >
      <div className="flex items-start justify-between mb-2">
        <div>
          <h3 className="font-bold text-gray-900 text-sm group-hover:text-[#006A4E] transition-colors">
            {zone.district}
          </h3>
          <p className="text-xs text-gray-500">{zone.division}</p>
        </div>
        <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${styles.badge}`}>
          {styles.emoji} {styles.label}
        </span>
      </div>

      <div className="space-y-1.5 mt-3">
        <div className="flex items-center justify-between text-xs">
          <span className="text-gray-500">Patients</span>
          <span className="font-semibold text-gray-700">{zone.totalPatients || 0}</span>
        </div>

        {zone.topDisease && (
          <div className="flex items-center justify-between text-xs">
            <span className="text-gray-500">Top Disease</span>
            <span className="font-semibold text-gray-700">{zone.topDisease}</span>
          </div>
        )}

        {zone.topDiseasePercentage > 0 && (
          <div className="mt-2">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-gray-500">Severity</span>
              <span className="font-bold" style={{ color: zone.color || "#22C55E" }}>
                {zone.topDiseasePercentage}%
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-1.5">
              <div
                className="h-1.5 rounded-full transition-all duration-500"
                style={{
                  width: `${Math.min(zone.topDiseasePercentage, 100)}%`,
                  backgroundColor: zone.color || "#22C55E",
                }}
              />
            </div>
          </div>
        )}
      </div>
    </button>
  );
}

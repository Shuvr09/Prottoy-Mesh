"use client";

const getRiskColor = (probability) => {
  if (probability >= 70) return { bg: "#FEE2E2", bar: "#EF4444", text: "#991B1B" };
  if (probability >= 50) return { bg: "#FFF7ED", bar: "#F97316", text: "#9A3412" };
  if (probability >= 30) return { bg: "#FEFCE8", bar: "#EAB308", text: "#854D0E" };
  return { bg: "#F0FDF4", bar: "#22C55E", text: "#166534" };
};

const getTrendIcon = (trend) => {
  switch (trend) {
    case "rising": return "↑";
    case "falling": return "↓";
    default: return "→";
  }
};

const getTrendColor = (trend) => {
  switch (trend) {
    case "rising": return "text-red-600";
    case "falling": return "text-green-600";
    default: return "text-gray-500";
  }
};

export default function OutbreakRiskCard({ prediction }) {
  const colors = getRiskColor(prediction.probability);

  return (
    <div
      className="rounded-xl border-2 p-5 transition-all duration-300 hover:shadow-lg"
      style={{
        backgroundColor: colors.bg,
        borderColor: `${colors.bar}30`,
      }}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div>
          <h4 className="font-bold text-gray-900 text-base">
            {prediction.disease}
          </h4>
          <p className="text-xs text-gray-500 mt-0.5">
            {prediction.district || "Area"} • {prediction.totalCases} cases
          </p>
        </div>
        <div
          className="text-2xl font-black"
          style={{ color: colors.bar }}
        >
          {prediction.probability}%
        </div>
      </div>

      {/* Probability Bar */}
      <div className="mb-3">
        <div className="flex items-center justify-between text-xs mb-1">
          <span className="text-gray-500 font-medium">Outbreak Probability</span>
          <span
            className={`font-bold ${getTrendColor(prediction.trend)}`}
          >
            {getTrendIcon(prediction.trend)} {prediction.trend || "stable"}
          </span>
        </div>
        <div className="w-full bg-white/70 rounded-full h-3 overflow-hidden">
          <div
            className="h-3 rounded-full transition-all duration-700 ease-out relative overflow-hidden"
            style={{
              width: `${Math.min(prediction.probability, 100)}%`,
              backgroundColor: colors.bar,
            }}
          >
            <div
              className="absolute inset-0 opacity-30"
              style={{
                background: `repeating-linear-gradient(
                  -45deg,
                  transparent,
                  transparent 4px,
                  rgba(255,255,255,0.3) 4px,
                  rgba(255,255,255,0.3) 8px
                )`,
              }}
            />
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-3 gap-2 mt-3">
        <div className="bg-white/60 rounded-lg p-2 text-center">
          <div className="text-xs text-gray-500">Growth Rate</div>
          <div className="text-sm font-bold" style={{ color: colors.text }}>
            +{prediction.avgGrowthRate || prediction.growthRate}%
          </div>
        </div>
        <div className="bg-white/60 rounded-lg p-2 text-center">
          <div className="text-xs text-gray-500">Current %</div>
          <div className="text-sm font-bold text-gray-700">
            {prediction.currentPercentage}%
          </div>
        </div>
        <div className="bg-white/60 rounded-lg p-2 text-center">
          <div className="text-xs text-gray-500">
            {prediction.risingWeeks ? "Rising Wks" : "Patients"}
          </div>
          <div className="text-sm font-bold text-gray-700">
            {prediction.risingWeeks || prediction.totalCases}
          </div>
        </div>
      </div>
    </div>
  );
}

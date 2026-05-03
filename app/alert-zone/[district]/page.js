"use client";
import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import DiseaseChart from "../../Components/AlertZone/DiseaseChart";
import OutbreakRiskCard from "../../Components/AlertZone/OutbreakRiskCard";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

const getTrendIcon = (trend) => {
  switch (trend) {
    case "rising": return "↑";
    case "falling": return "↓";
    default: return "→";
  }
};

const getTrendColor = (trend) => {
  switch (trend) {
    case "rising": return "text-red-600 bg-red-50";
    case "falling": return "text-green-600 bg-green-50";
    default: return "text-gray-600 bg-gray-50";
  }
};

const getAlertBadge = (level) => {
  switch (level) {
    case "critical":
      return { className: "bg-red-500 text-white", label: "🔴 Critical Alert" };
    case "warning":
      return { className: "bg-orange-500 text-white", label: "🟠 Warning" };
    case "watch":
      return { className: "bg-yellow-500 text-white", label: "🟡 Watch" };
    default:
      return { className: "bg-emerald-500 text-white", label: "🟢 Normal" };
  }
};

export default function DistrictDetailPage({ params }) {
  const { district: rawDistrict } = use(params);
  const district = decodeURIComponent(rawDistrict);
  const router = useRouter();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchAreaDetail();
  }, [district]);

  const fetchAreaDetail = async () => {
    setLoading(true);
    try {
      const res = await fetch(
        `${API_URL}/api/alert/area/${encodeURIComponent(district)}`
      );
      if (res.ok) {
        const result = await res.json();
        setData(result);
      } else {
        setError("Failed to load area data");
      }
    } catch (err) {
      console.error("Error fetching area detail:", err);
      setError("Failed to load area data. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-emerald-50/30 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-gray-200 border-t-[#006A4E] mx-auto"></div>
          <p className="mt-4 text-gray-600 font-medium">
            Analyzing {district}...
          </p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-emerald-50/30 flex items-center justify-center">
        <div className="text-center">
          <span className="text-4xl block mb-3">⚠️</span>
          <p className="text-gray-600 font-medium">{error || "No data available"}</p>
          <button
            onClick={() => router.push("/alert-zone")}
            className="mt-4 px-6 py-2 bg-[#006A4E] text-white rounded-xl font-semibold hover:bg-[#004d38] transition-colors"
          >
            ← Back to Map
          </button>
        </div>
      </div>
    );
  }

  const { area, diseaseBreakdown, probableOutbreaks, timelineData, activeAlerts } = data;
  const badge = getAlertBadge(area.alertLevel);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-emerald-50/30">
      {/* Header */}
      <div className="bg-gradient-to-r from-[#006A4E] via-[#008c66] to-[#006A4E] relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white rounded-full translate-x-1/2 -translate-y-1/2" />
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative">
          <button
            onClick={() => router.push("/alert-zone")}
            className="text-emerald-100 hover:text-white text-sm font-medium mb-3 inline-flex items-center gap-1 transition-colors"
          >
            ← Back to Alert Zone
          </button>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-3 mb-1">
                <h1 className="text-3xl lg:text-4xl font-black text-white">
                  {area.district}
                </h1>
                <span
                  className={`text-xs font-bold px-3 py-1.5 rounded-full ${badge.className}`}
                >
                  {badge.label}
                </span>
              </div>
              <p className="text-emerald-100 text-sm">{area.division} Division</p>
            </div>
            <div className="flex gap-3">
              <div className="bg-white/15 backdrop-blur-sm rounded-xl p-4 text-center border border-white/10 min-w-[100px]">
                <div className="text-2xl font-black text-white">
                  {area.totalPatients}
                </div>
                <div className="text-xs text-emerald-100">Total Patients</div>
              </div>
              <div className="bg-white/15 backdrop-blur-sm rounded-xl p-4 text-center border border-white/10 min-w-[100px]">
                <div className="text-2xl font-black text-white">
                  {diseaseBreakdown?.length || 0}
                </div>
                <div className="text-xs text-emerald-100">Diseases Tracked</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Active Alerts Banner */}
        {activeAlerts && activeAlerts.length > 0 && (
          <div className="bg-red-50 border-2 border-red-200 rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-xl">🚨</span>
              <h2 className="text-lg font-bold text-red-800">
                Active Alerts ({activeAlerts.length})
              </h2>
            </div>
            <div className="space-y-2">
              {activeAlerts.map((alert) => (
                <div
                  key={alert._id}
                  className="bg-white rounded-xl p-3 border border-red-100 flex items-center justify-between"
                >
                  <div>
                    <span className="font-semibold text-gray-900 text-sm">
                      {alert.disease}
                    </span>
                    <span className="text-xs text-gray-500 ml-2">
                      {alert.percentage}% • {new Date(alert.triggeredAt).toLocaleDateString()}
                    </span>
                  </div>
                  <span className="text-xs font-bold px-2 py-1 rounded-full bg-red-100 text-red-700 uppercase">
                    {alert.level}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Disease Breakdown Table */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-gray-100">
            <div className="flex items-center gap-2">
              <span className="text-lg">📊</span>
              <h2 className="text-lg font-bold text-gray-900">
                Disease Breakdown
              </h2>
            </div>
            <p className="text-sm text-gray-500 mt-1">
              Diseases reported by registered patients and recent appointments.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50">
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase px-5 py-3">
                    Disease
                  </th>
                  <th className="text-center text-xs font-semibold text-gray-500 uppercase px-5 py-3">
                    Patients
                  </th>
                  <th className="text-center text-xs font-semibold text-gray-500 uppercase px-5 py-3">
                    Recent Appts
                  </th>
                  <th className="text-center text-xs font-semibold text-gray-500 uppercase px-5 py-3">
                    % of Area
                  </th>
                  <th className="text-center text-xs font-semibold text-gray-500 uppercase px-5 py-3">
                    Trend
                  </th>
                  <th className="text-center text-xs font-semibold text-gray-500 uppercase px-5 py-3">
                    7d / 30d / 3mo
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {diseaseBreakdown && diseaseBreakdown.length > 0 ? (
                  diseaseBreakdown.map((d, i) => (
                    <tr
                      key={d.disease}
                      className="hover:bg-gray-50/50 transition-colors"
                    >
                      <td className="px-5 py-3.5">
                        <span className="font-semibold text-gray-900 text-sm">
                          {d.disease}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-center">
                        <span className="font-bold text-gray-700 text-sm">
                          {d.patientCount}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-center">
                        <span className="text-gray-600 text-sm">
                          {d.recentAppointments}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-center">
                        <div className="inline-flex items-center gap-2">
                          <div className="w-16 bg-gray-200 rounded-full h-2">
                            <div
                              className="h-2 rounded-full"
                              style={{
                                width: `${Math.min(d.percentage, 100)}%`,
                                backgroundColor:
                                  d.percentage >= 70
                                    ? "#EF4444"
                                    : d.percentage >= 50
                                    ? "#F97316"
                                    : d.percentage >= 30
                                    ? "#EAB308"
                                    : "#22C55E",
                              }}
                            />
                          </div>
                          <span className="font-bold text-sm text-gray-700">
                            {d.percentage}%
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-center">
                        <span
                          className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full ${getTrendColor(
                            d.trend
                          )}`}
                        >
                          {getTrendIcon(d.trend)} {d.trend}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-center">
                        <span className="text-xs text-gray-500 font-mono">
                          {d.last7d} / {d.last30d} / {d.last3mo}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-5 py-8 text-center text-gray-400"
                    >
                      No disease data available for this area.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Probable Outbreaks */}
        {probableOutbreaks && probableOutbreaks.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-4">
              <span className="text-lg">🚨</span>
              <h2 className="text-lg font-bold text-gray-900">
                Probable Outbreak Risk
              </h2>
              <span className="text-xs font-medium text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
                Statistical Analysis
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {probableOutbreaks.map((p, i) => (
                <OutbreakRiskCard
                  key={i}
                  prediction={{ ...p, district: area.district }}
                />
              ))}
            </div>
          </div>
        )}

        {/* Charts */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <span className="text-lg">📈</span>
            <h2 className="text-lg font-bold text-gray-900">
              Disease Visualization
            </h2>
          </div>
          <DiseaseChart
            diseaseBreakdown={diseaseBreakdown || []}
            timelineData={timelineData || []}
          />
        </div>
      </div>
    </div>
  );
}

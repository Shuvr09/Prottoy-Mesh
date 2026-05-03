"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import BangladeshMap from "../Components/AlertZone/BangladeshMap";
import DistrictCard from "../Components/AlertZone/DistrictCard";
import OutbreakRiskCard from "../Components/AlertZone/OutbreakRiskCard";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

export default function AlertZonePage() {
  const router = useRouter();
  const [zones, setZones] = useState([]);
  const [predictions, setPredictions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [viewMode, setViewMode] = useState("map");
  const [searchTerm, setSearchTerm] = useState("");
  const [filterLevel, setFilterLevel] = useState("all");
  const [summary, setSummary] = useState({
    total: 0, critical: 0, warning: 0, watch: 0, normal: 0,
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [zonesRes, predRes] = await Promise.all([
        fetch(`${API_URL}/api/alert/zones`),
        fetch(`${API_URL}/api/alert/predictions`),
      ]);

      if (zonesRes.ok) {
        const data = await zonesRes.json();
        setZones(data.zones || []);
        setSummary(data.summary || {});
      }

      if (predRes.ok) {
        const data = await predRes.json();
        setPredictions(data.predictions || []);
      }
    } catch (err) {
      console.error("Error fetching alert zone data:", err);
      setError("Failed to load alert data. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleDistrictClick = (district) => {
    router.push(`/alert-zone/${encodeURIComponent(district)}`);
  };

  // Filter zones
  const filteredZones = zones.filter((zone) => {
    const matchesSearch = zone.district
      ?.toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchesFilter =
      filterLevel === "all" || zone.alertLevel === filterLevel;
    return matchesSearch && matchesFilter;
  });

  // Sort: critical first
  const sortedZones = [...filteredZones].sort((a, b) => {
    const order = { critical: 0, warning: 1, watch: 2, normal: 3 };
    return (order[a.alertLevel] ?? 4) - (order[b.alertLevel] ?? 4);
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-emerald-50/30 flex items-center justify-center">
        <div className="text-center">
          <div className="relative">
            <div className="animate-spin rounded-full h-16 w-16 border-4 border-gray-200 border-t-[#006A4E] mx-auto"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-lg">🗺️</span>
            </div>
          </div>
          <p className="mt-4 text-gray-600 font-medium">Loading Alert Zone...</p>
          <p className="text-sm text-gray-400 mt-1">
            Analyzing disease data across Bangladesh
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-emerald-50/30">
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-r from-[#006A4E] via-[#008c66] to-[#006A4E]">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-72 h-72 bg-white rounded-full -translate-x-1/2 -translate-y-1/2" />
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-white rounded-full translate-x-1/3 translate-y-1/3" />
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 relative">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-3xl">🗺️</span>
            <h1 className="text-3xl lg:text-4xl font-black text-white">
              Alert Zone
            </h1>
          </div>
          <p className="text-emerald-100 text-sm lg:text-base max-w-2xl mt-1">
            Real-time disease outbreak monitoring across Bangladesh. Track health
            alerts, analyze trends, and predict potential outbreaks.
          </p>

          {/* Summary Cards */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mt-6">
            {[
              { label: "Total Areas", value: summary.total, color: "bg-white/20", emoji: "📍" },
              { label: "Critical", value: summary.critical, color: "bg-red-500/30", emoji: "🔴" },
              { label: "Warning", value: summary.warning, color: "bg-orange-500/30", emoji: "🟠" },
              { label: "Watch", value: summary.watch, color: "bg-yellow-500/30", emoji: "🟡" },
              { label: "Normal", value: summary.normal, color: "bg-green-500/30", emoji: "🟢" },
            ].map((card) => (
              <div
                key={card.label}
                className={`${card.color} backdrop-blur-sm rounded-xl p-3 text-center border border-white/10`}
              >
                <div className="text-lg">{card.emoji}</div>
                <div className="text-2xl font-black text-white">{card.value}</div>
                <div className="text-xs text-emerald-100 font-medium">{card.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
            ⚠️ {error}
          </div>
        )}

        {/* Controls Bar */}
        <div className="flex flex-wrap items-center gap-3 mb-6">
          {/* View Toggle */}
          <div className="flex bg-white rounded-xl p-1 shadow-sm border border-gray-200">
            {[
              { key: "map", label: "🗺️ Map View" },
              { key: "grid", label: "📋 Grid View" },
            ].map((v) => (
              <button
                key={v.key}
                onClick={() => setViewMode(v.key)}
                className={`px-4 py-2 text-sm font-semibold rounded-lg transition-all ${
                  viewMode === v.key
                    ? "bg-[#006A4E] text-white shadow-md"
                    : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                }`}
              >
                {v.label}
              </button>
            ))}
          </div>

          {/* Search */}
          <div className="relative flex-1 min-w-[200px]">
            <input
              type="text"
              placeholder="Search districts..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2.5 pl-10 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#006A4E]/30 focus:border-[#006A4E] shadow-sm"
            />
            <svg
              className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </div>

          {/* Filter */}
          <select
            value={filterLevel}
            onChange={(e) => setFilterLevel(e.target.value)}
            className="px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#006A4E]/30 focus:border-[#006A4E] shadow-sm font-medium"
          >
            <option value="all">All Levels</option>
            <option value="critical">🔴 Critical</option>
            <option value="warning">🟠 Warning</option>
            <option value="watch">🟡 Watch</option>
            <option value="normal">🟢 Normal</option>
          </select>

          {/* Refresh */}
          <button
            onClick={fetchData}
            className="px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-50 shadow-sm transition-all hover:shadow-md"
          >
            ↻ Refresh
          </button>
        </div>

        {/* Map View */}
        {viewMode === "map" && (
          <div className="mb-8">
            <BangladeshMap zones={zones} onDistrictClick={handleDistrictClick} />
          </div>
        )}

        {/* Grid View / Always show below map */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-gray-900">
              {viewMode === "map" ? "All Districts" : "District Overview"}
              <span className="ml-2 text-sm font-normal text-gray-500">
                ({sortedZones.length} districts)
              </span>
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {sortedZones.map((zone) => (
              <DistrictCard key={zone.district} zone={zone} />
            ))}
          </div>
          {sortedZones.length === 0 && (
            <div className="text-center py-12 text-gray-400">
              <span className="text-4xl block mb-2">🔍</span>
              No districts match your search criteria.
            </div>
          )}
        </div>

        {/* Outbreak Predictions */}
        {predictions.length > 0 && (
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-4">
              <span className="text-xl">📈</span>
              <h2 className="text-lg font-bold text-gray-900">
                Outbreak Predictions
              </h2>
              <span className="text-xs font-medium text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
                AI-Powered
              </span>
            </div>
            <p className="text-sm text-gray-500 mb-4">
              Based on the last 30 days of appointment data, the system has
              identified the following potential outbreak risks.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {predictions.slice(0, 6).map((pred, i) => (
                <OutbreakRiskCard key={i} prediction={pred} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

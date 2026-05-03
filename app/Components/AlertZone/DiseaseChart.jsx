"use client";
import { useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, LineChart, Line, Area, AreaChart,
} from "recharts";

const COLORS = [
  "#006A4E", "#F42A41", "#3B82F6", "#F59E0B", "#8B5CF6",
  "#EC4899", "#14B8A6", "#F97316", "#6366F1", "#84CC16",
];

export default function DiseaseChart({ diseaseBreakdown, timelineData }) {
  const [chartType, setChartType] = useState("bar");
  const [timeRange, setTimeRange] = useState("30d");

  // Prepare bar/pie data
  const chartData = diseaseBreakdown
    .filter((d) => d.percentage > 0 || d.patientCount > 0)
    .slice(0, 10)
    .map((d, i) => ({
      name: d.disease,
      patients: d.patientCount,
      percentage: d.percentage,
      appointments: d.recentAppointments,
      fill: COLORS[i % COLORS.length],
    }));

  // Get all disease names for timeline
  const allDiseases = [...new Set(
    (timelineData || []).flatMap((d) =>
      Object.keys(d).filter((k) => k !== "date")
    )
  )].slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Chart Type Toggle */}
      <div className="flex items-center gap-2 flex-wrap">
        <div className="flex bg-gray-100 rounded-lg p-1">
          {[
            { key: "bar", label: "Bar Chart" },
            { key: "pie", label: "Pie Chart" },
            { key: "timeline", label: "Timeline" },
          ].map((t) => (
            <button
              key={t.key}
              onClick={() => setChartType(t.key)}
              className={`px-4 py-2 text-xs font-semibold rounded-md transition-all ${
                chartType === t.key
                  ? "bg-[#006A4E] text-white shadow-md"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {chartType === "timeline" && (
          <div className="flex bg-gray-100 rounded-lg p-1 ml-auto">
            {[
              { key: "7d", label: "7 Days" },
              { key: "30d", label: "30 Days" },
              { key: "3mo", label: "3 Months" },
            ].map((t) => (
              <button
                key={t.key}
                onClick={() => setTimeRange(t.key)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${
                  timeRange === t.key
                    ? "bg-[#006A4E] text-white shadow-md"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Bar Chart */}
      {chartType === "bar" && (
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <h4 className="font-semibold text-gray-800 text-sm mb-4">
            Disease Distribution by Patient Count
          </h4>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 60 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 11, fill: "#6b7280" }}
                  angle={-35}
                  textAnchor="end"
                  interval={0}
                />
                <YAxis tick={{ fontSize: 11, fill: "#6b7280" }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: "12px",
                    border: "1px solid #e5e7eb",
                    boxShadow: "0 10px 25px rgba(0,0,0,0.08)",
                  }}
                  formatter={(value, name) => {
                    if (name === "patients") return [value, "Patients"];
                    if (name === "appointments") return [value, "Recent Appointments"];
                    return [value, name];
                  }}
                />
                <Bar dataKey="patients" radius={[6, 6, 0, 0]} maxBarSize={40}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[350px] flex items-center justify-center text-gray-400">
              No disease data available
            </div>
          )}
        </div>
      )}

      {/* Pie Chart */}
      {chartType === "pie" && (
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <h4 className="font-semibold text-gray-800 text-sm mb-4">
            Disease Distribution (Percentage)
          </h4>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={350}>
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  outerRadius={120}
                  innerRadius={60}
                  dataKey="patients"
                  nameKey="name"
                  label={({ name, percentage }) => `${name} (${percentage}%)`}
                  labelLine={{ stroke: "#9ca3af" }}
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    borderRadius: "12px",
                    border: "1px solid #e5e7eb",
                    boxShadow: "0 10px 25px rgba(0,0,0,0.08)",
                  }}
                />
                <Legend
                  wrapperStyle={{ fontSize: "12px" }}
                  iconType="circle"
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[350px] flex items-center justify-center text-gray-400">
              No disease data available
            </div>
          )}
        </div>
      )}

      {/* Timeline Chart */}
      {chartType === "timeline" && (
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <h4 className="font-semibold text-gray-800 text-sm mb-4">
            Disease Cases Over Time
          </h4>
          {timelineData && timelineData.length > 0 ? (
            <ResponsiveContainer width="100%" height={350}>
              <AreaChart data={timelineData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 11, fill: "#6b7280" }}
                />
                <YAxis tick={{ fontSize: 11, fill: "#6b7280" }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: "12px",
                    border: "1px solid #e5e7eb",
                    boxShadow: "0 10px 25px rgba(0,0,0,0.08)",
                  }}
                />
                <Legend
                  wrapperStyle={{ fontSize: "12px" }}
                  iconType="circle"
                />
                {allDiseases.map((disease, i) => (
                  <Area
                    key={disease}
                    type="monotone"
                    dataKey={disease}
                    stackId="1"
                    stroke={COLORS[i % COLORS.length]}
                    fill={COLORS[i % COLORS.length]}
                    fillOpacity={0.3}
                  />
                ))}
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[350px] flex items-center justify-center text-gray-400">
              No timeline data available
            </div>
          )}
        </div>
      )}
    </div>
  );
}

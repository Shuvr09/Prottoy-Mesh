import React, { useState, useEffect } from "react";
import { AlertCircle, CheckCircle } from "lucide-react";

export default function ActiveAlertsTab({ api }) {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchAlerts();
  }, []);

  const fetchAlerts = async () => {
    try {
      // Assuming api.js exposes a way to get auth headers.
      // Since it's a demo, we can just use the global fetch or a passed fetcher
      // Wait, we can fetch directly using the API URL
      const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";
      let token = "";
      if (typeof document !== "undefined") {
        const tokenMatch = document.cookie.split("; ").find((row) => row.startsWith("jwt="));
        token = tokenMatch ? tokenMatch.split("=")[1] : localStorage.getItem("token") || "";
      }

      const res = await fetch(`${API_URL}/api/alert/active`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `jwt ${token}`,
        },
      });

      if (!res.ok) throw new Error("Failed to fetch alerts");
      const data = await res.json();
      setAlerts(data.alerts || []);
    } catch (err) {
      console.error(err);
      setError("Failed to load active alerts");
    } finally {
      setLoading(false);
    }
  };

  const handleResolve = async (id) => {
    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";
      let token = "";
      if (typeof document !== "undefined") {
        const tokenMatch = document.cookie.split("; ").find((row) => row.startsWith("jwt="));
        token = tokenMatch ? tokenMatch.split("=")[1] : localStorage.getItem("token") || "";
      }

      const res = await fetch(`${API_URL}/api/alert/resolve/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `jwt ${token}`,
        },
      });

      if (!res.ok) throw new Error("Failed to resolve alert");
      
      // Update local state
      setAlerts(alerts.filter(a => a._id !== id));
    } catch (err) {
      console.error(err);
      alert("Failed to resolve alert");
    }
  };

  if (loading) return <div className="p-8 text-center">Loading alerts...</div>;
  if (error) return <div className="p-8 text-center text-red-500">{error}</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-gray-900">Active Disease Alerts</h2>
      </div>

      <div className="bg-white shadow-sm rounded-lg border border-gray-200 overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Area</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Disease</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Severity</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {alerts.length === 0 ? (
              <tr>
                <td colSpan="5" className="px-6 py-12 text-center text-gray-500">
                  No active alerts at this time.
                </td>
              </tr>
            ) : (
              alerts.map((alert) => (
                <tr key={alert._id}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="font-medium text-gray-900">{alert.area}</div>
                    <div className="text-sm text-gray-500">{alert.division} Division</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap font-semibold text-gray-900">
                    {alert.disease}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      alert.level === "critical" ? "bg-red-100 text-red-800" :
                      alert.level === "warning" ? "bg-orange-100 text-orange-800" :
                      "bg-yellow-100 text-yellow-800"
                    }`}>
                      {alert.percentage}% - {alert.level.toUpperCase()}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <span className="flex items-center text-red-600 font-medium">
                      <AlertCircle className="w-4 h-4 mr-1" /> Active
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button
                      onClick={() => handleResolve(alert._id)}
                      className="text-emerald-600 hover:text-emerald-900 bg-emerald-50 px-3 py-1.5 rounded-lg flex items-center justify-end w-full"
                    >
                      <CheckCircle className="w-4 h-4 mr-1" /> Resolve
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

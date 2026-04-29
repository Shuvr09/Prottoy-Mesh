"use client";

const diseaseColors = {
  "Diabetes": "bg-purple-100 text-purple-700",
  "Heart Disease": "bg-red-100 text-red-700",
  "Hypertension": "bg-orange-100 text-orange-700",
  "Asthma": "bg-blue-100 text-blue-700",
  "Kidney Disease": "bg-yellow-100 text-yellow-700",
  "Allergy": "bg-pink-100 text-pink-700",
  "Cancer": "bg-gray-100 text-gray-700",
  "Liver Disease": "bg-amber-100 text-amber-700",
  "Thyroid": "bg-teal-100 text-teal-700",
  "Other": "bg-gray-100 text-gray-600",
};

export default function ScannedPatientCard({ data }) {
  if (!data) return null;

  return (
    <div className="bg-white border-2 border-emerald-100 rounded-2xl p-6 shadow-lg">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-12 h-12 rounded-full bg-bd-green flex items-center justify-center text-white font-bold text-lg">
          {data.name?.[0] || "?"}
        </div>
        <div>
          <h3 className="text-lg font-bold text-gray-900">{data.name || "Unknown"}</h3>
          <p className="text-xs text-gray-400">NID: {data.nid || "N/A"}</p>
        </div>
        <div className="ml-auto text-center">
          <div className="w-14 h-14 rounded-xl bg-bd-red text-white flex items-center justify-center font-bold text-lg">
            {data.bloodGroup || "?"}
          </div>
          <p className="text-[10px] text-gray-400 mt-1">Blood</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="bg-gray-50 rounded-xl p-3">
          <p className="text-xs text-gray-400">Age</p>
          <p className="text-lg font-bold text-gray-800">{data.age || "N/A"} yrs</p>
        </div>
        <div className="bg-gray-50 rounded-xl p-3">
          <p className="text-xs text-gray-400">Blood Group</p>
          <p className="text-lg font-bold text-bd-red">{data.bloodGroup || "N/A"}</p>
        </div>
      </div>

      {data.diseases && data.diseases.length > 0 && (
        <div>
          <p className="text-xs text-gray-400 mb-2 font-medium">Medical Conditions</p>
          <div className="flex flex-wrap gap-2">
            {data.diseases.map((disease, i) => (
              <span key={i} className={`px-3 py-1 rounded-full text-xs font-semibold ${diseaseColors[disease] || "bg-gray-100 text-gray-600"}`}>
                {disease}
              </span>
            ))}
          </div>
        </div>
      )}

      {(!data.diseases || data.diseases.length === 0) && (
        <div className="bg-emerald-50 rounded-xl p-3 text-center">
          <p className="text-sm text-bd-green font-medium">✓ No major medical conditions reported</p>
        </div>
      )}
    </div>
  );
}

"use client";

const diseaseColors = {
  "Diabetes": "bg-purple-100 text-purple-700 border-purple-200",
  "Heart Disease": "bg-red-100 text-red-700 border-red-200",
  "Hypertension": "bg-orange-100 text-orange-700 border-orange-200",
  "Asthma": "bg-blue-100 text-blue-700 border-blue-200",
  "Kidney Disease": "bg-yellow-100 text-yellow-700 border-yellow-200",
  "Allergy": "bg-pink-100 text-pink-700 border-pink-200",
  "Cancer": "bg-gray-100 text-gray-700 border-gray-200",
  "Liver Disease": "bg-amber-100 text-amber-700 border-amber-200",
  "Thyroid": "bg-teal-100 text-teal-700 border-teal-200",
  "Other": "bg-gray-100 text-gray-600 border-gray-200",
};

export default function ScannedPatientCard({ data }) {
  if (!data) return null;

  return (
    <div className="bg-white border-2 border-emerald-100 rounded-2xl overflow-hidden shadow-lg">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-600 to-emerald-700 px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="w-14 h-14 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-white font-bold text-xl border-2 border-white/30">
            {data.name?.[0] || "?"}
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-bold text-white">{data.name || "Unknown"}</h3>
            <p className="text-emerald-100 text-xs">NID: {data.nid || "N/A"}</p>
          </div>
          <div className="text-center">
            <div className="w-14 h-14 rounded-xl bg-white text-bd-red flex items-center justify-center font-bold text-lg shadow-md">
              {data.bloodGroup || "?"}
            </div>
            <p className="text-[10px] text-emerald-100 mt-1">Blood Group</p>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-4">
        {/* Basic Info Grid */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-emerald-50 rounded-xl p-3 border border-emerald-100">
            <p className="text-[10px] text-emerald-600 font-medium uppercase tracking-wider">Patient Name</p>
            <p className="text-sm font-bold text-gray-800 mt-1">{data.name || "N/A"}</p>
          </div>
          <div className="bg-red-50 rounded-xl p-3 border border-red-100">
            <p className="text-[10px] text-red-500 font-medium uppercase tracking-wider">Blood Group</p>
            <p className="text-lg font-bold text-bd-red mt-0.5">{data.bloodGroup || "N/A"}</p>
          </div>
        </div>

        {/* Diseases / Medical Conditions */}
        {data.diseases && data.diseases.length > 0 && (
          <div className="bg-amber-50 rounded-xl p-4 border border-amber-100">
            <p className="text-[10px] text-amber-600 font-medium uppercase tracking-wider mb-2">🏥 Medical Conditions</p>
            <div className="flex flex-wrap gap-2">
              {data.diseases.map((disease, i) => (
                <span key={i} className={`px-3 py-1.5 rounded-full text-xs font-semibold border ${diseaseColors[disease] || "bg-gray-100 text-gray-600 border-gray-200"}`}>
                  {disease}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Critical Medications */}
        {data.criticalMeds && data.criticalMeds.length > 0 && (
          <div className="bg-blue-50 rounded-xl p-4 border border-blue-100">
            <p className="text-[10px] text-blue-600 font-medium uppercase tracking-wider mb-2">💊 Critical Medications</p>
            <div className="flex flex-wrap gap-2">
              {data.criticalMeds.map((med, i) => (
                <span key={i} className="px-3 py-1.5 bg-blue-100 text-blue-700 rounded-full text-xs font-semibold border border-blue-200">
                  {med}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Emergency Phone */}
        {data.emergencyPhone && (
          <div className="bg-red-50 rounded-xl p-4 border border-red-100">
            <p className="text-[10px] text-red-500 font-medium uppercase tracking-wider mb-1">📞 Emergency Contact</p>
            <p className="text-sm font-bold text-red-800">{data.emergencyPhone}</p>
          </div>
        )}

        {/* Past History */}
        {data.pastHistory && (
          <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
            <p className="text-[10px] text-gray-500 font-medium uppercase tracking-wider mb-1">📋 Past Medical History</p>
            <p className="text-sm text-gray-700 leading-relaxed">{data.pastHistory}</p>
          </div>
        )}

        {/* No conditions message */}
        {(!data.diseases || data.diseases.length === 0) && (!data.criticalMeds || data.criticalMeds.length === 0) && (
          <div className="bg-emerald-50 rounded-xl p-4 text-center border border-emerald-100">
            <p className="text-sm text-bd-green font-medium">✓ No major medical conditions reported</p>
          </div>
        )}

        {/* Verification Badge */}
        {data.verificationDate && (
          <div className="flex items-center justify-center gap-2 pt-2">
            <div className="w-4 h-4 bg-bd-green rounded-full flex items-center justify-center">
              <span className="text-white text-[8px]">✓</span>
            </div>
            <p className="text-[10px] text-gray-400">
              Verified on {new Date(data.verificationDate).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

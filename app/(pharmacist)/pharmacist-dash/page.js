"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import QRScanner from "@/app/Components/QR/QRScanner";
import { LogOut, QrCode, User, Pill, Stethoscope, Search, Loader2, Phone, History } from "lucide-react";

const createAuthHeaders = () => {
  let token = null;
  if (typeof document !== "undefined") {
    const tokenMatch = document.cookie.split("; ").find((row) => row.startsWith("jwt="));
    token = tokenMatch ? tokenMatch.split("=")[1] : localStorage.getItem("token");
  }
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `jwt ${token}` } : {}),
  };
};

export default function PharmacistDashboard() {
  const router = useRouter();
  const [profile, setProfile] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [tab, setTab] = useState("scan");
  const [loading, setLoading] = useState(true);
  
  const [nidSearchTerm, setNidSearchTerm] = useState("");
  const [searchResult, setSearchResult] = useState(null);
  const [searchLoading, setSearchLoading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"}/api/pharmacist/dashboard`, {
          headers: createAuthHeaders(),
          credentials: "include",
        });
        const data = await res.json();
        if (data.success) {
          setProfile(data.pharmacist);
          setDoctors(data.doctors || []);
        } else {
          router.push("/login");
        }
      } catch {
        router.push("/login");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [router]);

  const handleLogout = () => {
    document.cookie = "jwt=; Max-Age=0; path=/";
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    router.push("/login");
  };

  const handleNidSearch = async () => {
    if (!nidSearchTerm.trim()) {
      alert("Please enter an NID to search.");
      return;
    }
    setSearchLoading(true);
    setSearchResult(null);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"}/api/pharmacist/patient/search?nid=${nidSearchTerm.trim()}`, {
        headers: createAuthHeaders(),
      });
      const data = await res.json();
      if (data.success) {
        setSearchResult(data.patient);
      } else {
        alert(data.message || "Patient not found");
      }
    } catch (err) {
      alert("Failed to search patient");
    } finally {
      setSearchLoading(false);
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin w-8 h-8 border-4 border-bd-green border-t-transparent rounded-full" />
    </div>
  );

  const tabs = [
    { id: "scan", label: "Scan QR", icon: QrCode },
    { id: "search", label: "Search Patient", icon: Search },
    { id: "doctors", label: "Doctors", icon: Stethoscope },
    { id: "profile", label: "Profile", icon: User },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 px-6 py-3">
        <div className="container mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-bd-green flex items-center justify-center">
              <Pill size={16} className="text-white" />
            </div>
            <div>
              <p className="text-sm font-bold text-bd-green">Pharmacist Dashboard</p>
              <p className="text-[10px] text-gray-400">{profile?.pharmacyName}</p>
            </div>
          </div>
          <button onClick={handleLogout} className="flex items-center gap-1 text-sm text-gray-500 hover:text-bd-red">
            <LogOut size={16} /> Logout
          </button>
        </div>
      </header>

      {/* Tabs */}
      <div className="container mx-auto px-4 py-4">
        <div className="flex gap-2 mb-6">
          {tabs.map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${tab === t.id ? "bg-bd-green text-white shadow" : "bg-white text-gray-600 hover:bg-gray-100"}`}>
              <t.icon size={16} /> {t.label}
            </button>
          ))}
        </div>

        {tab === "scan" && <QRScanner />}

        {tab === "doctors" && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {doctors.map((doc) => (
              <div key={doc._id} className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-full bg-emerald-100 text-bd-green flex items-center justify-center font-bold">{doc.firstName?.[0]}</div>
                  <div>
                    <p className="font-semibold text-gray-800">Dr. {doc.firstName} {doc.lastName}</p>
                    <p className="text-xs text-gray-400">{doc.specialization}</p>
                  </div>
                </div>
                <p className="text-sm text-gray-500">{doc.chamberName || "N/A"}</p>
                <p className="text-xs text-gray-400">{doc.division}, {doc.district}</p>
                <p className="text-sm font-bold text-bd-green mt-2">৳{doc.consultationFee}</p>
              </div>
            ))}
            {doctors.length === 0 && <p className="text-gray-400 col-span-3 text-center py-8">No approved doctors found.</p>}
          </div>
        )}

        {tab === "profile" && profile && (
          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm max-w-lg">
            <h3 className="text-lg font-bold text-bd-green mb-4">Pharmacy Profile</h3>
            <div className="space-y-3 text-sm">
              <div><span className="text-gray-400">Name:</span> <span className="font-medium">{profile.name}</span></div>
              <div><span className="text-gray-400">Pharmacy:</span> <span className="font-medium">{profile.pharmacyName}</span></div>
              <div><span className="text-gray-400">License:</span> <span className="font-medium">{profile.licenseNumber}</span></div>
              <div><span className="text-gray-400">Location:</span> <span className="font-medium">{profile.upazila}, {profile.district}, {profile.division}</span></div>
              <div><span className="text-gray-400">Phone:</span> <span className="font-medium">{profile.phone}</span></div>
              <div><span className="text-gray-400">Email:</span> <span className="font-medium">{profile.email}</span></div>
            </div>
          </div>
        )}

        {tab === "search" && (
          <div className="space-y-6 max-w-3xl mx-auto">
            <div className="bg-white border border-gray-100 shadow-sm rounded-2xl p-6">
              <h2 className="text-xl font-bold text-bd-green mb-4">Search Patient by NID</h2>
              <div className="flex gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    placeholder="Enter 10-17 digit NID number..."
                    value={nidSearchTerm}
                    onChange={(e) => setNidSearchTerm(e.target.value)}
                    className="w-full pl-10 py-4 px-4 text-lg border border-gray-200 rounded-xl focus:border-bd-green focus:outline-none"
                    onKeyDown={(e) => e.key === 'Enter' && handleNidSearch()}
                  />
                </div>
                <button 
                  onClick={handleNidSearch} 
                  disabled={searchLoading}
                  className="py-4 px-8 bg-bd-green hover:bg-bd-green-dark text-white font-semibold text-lg rounded-xl flex items-center justify-center min-w-[120px]"
                >
                  {searchLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Search"}
                </button>
              </div>
            </div>

            {searchResult && (
              <div className="bg-white border border-gray-100 shadow-sm rounded-2xl p-8">
                <div className="flex justify-between items-start mb-6 border-b border-gray-100 pb-6">
                  <div className="flex gap-6 items-center">
                    <div className="w-20 h-20 rounded-full border-2 border-bd-green bg-emerald-50 text-bd-green text-2xl font-bold flex items-center justify-center">
                      {searchResult.firstName?.[0]}{searchResult.lastName?.[0]}
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold text-gray-900 mb-1">
                        {searchResult.firstName} {searchResult.lastName}
                      </h3>
                      <div className="flex gap-4 text-sm text-gray-600 font-medium">
                        <span>Age: <span className="text-gray-900">{searchResult.age || 'N/A'}</span></span>
                        <span>Gender: <span className="text-gray-900 capitalize">{searchResult.gender || 'N/A'}</span></span>
                        <span>Phone: <span className="text-gray-900">{searchResult.phone || 'N/A'}</span></span>
                      </div>
                    </div>
                  </div>
                  <span className="bg-bd-green text-white text-xs px-3 py-1 rounded-full font-semibold">
                    Verified Patient
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div className="bg-red-50 rounded-xl p-4 border border-red-100">
                      <span className="text-xs font-semibold text-red-800 uppercase tracking-wider block">Blood Group</span>
                      <span className="text-2xl font-bold text-red-600 mt-1 block">{searchResult.bloodGroup || 'Unknown'}</span>
                    </div>
                    
                    <div className="bg-orange-50 rounded-xl p-4 border border-orange-100">
                      <span className="text-xs font-semibold text-orange-800 uppercase tracking-wider block">Known Allergies</span>
                      <span className="font-medium text-orange-900 mt-1 block">
                        {searchResult.allergies?.length > 0 ? searchResult.allergies.join(", ") : "None reported"}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="bg-blue-50 rounded-xl p-4 border border-blue-100">
                      <span className="text-xs font-semibold text-blue-800 uppercase tracking-wider block">Critical Medications</span>
                      <span className="font-medium text-blue-900 mt-1 block">
                        {searchResult.criticalMeds?.length > 0 ? searchResult.criticalMeds.join(", ") : "None reported"}
                      </span>
                    </div>

                    <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-100">
                      <span className="text-xs font-semibold text-emerald-800 uppercase tracking-wider block">Emergency Contact</span>
                      <span className="font-medium text-emerald-900 mt-1 flex items-center gap-2">
                        <Phone className="w-4 h-4" /> {searchResult.emergencyPhone || "Not provided"}
                      </span>
                    </div>
                  </div>
                </div>

                {searchResult.pastHistory && (
                  <div className="mt-6 bg-gray-50 rounded-xl p-5 border border-gray-200">
                    <span className="text-xs font-semibold text-gray-700 uppercase tracking-wider flex items-center gap-2 mb-2">
                      <History className="w-4 h-4" /> Past Medical History
                    </span>
                    <p className="text-gray-800 text-sm">{searchResult.pastHistory}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

"use client";
import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import bangladeshData from "@/app/data/bangladeshData";
import medicalConditions from "@/app/data/medicalConditions";

const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

export default function SignupPatient() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const [form, setForm] = useState({
    firstName: "", lastName: "", nid: "", email: "", phone: "",
    password: "", confirmPassword: "", dateOfBirth: "", gender: "",
    bloodGroup: "", diseases: [], division: "", district: "", upazila: "",
  });

  const divisions = Object.keys(bangladeshData);
  const districts = form.division ? Object.keys(bangladeshData[form.division]) : [];
  const upazilas = form.division && form.district ? bangladeshData[form.division][form.district] || [] : [];

  const handleChange = (field, value) => {
    setForm((prev) => {
      const updates = { [field]: value };
      if (field === "division") { updates.district = ""; updates.upazila = ""; }
      if (field === "district") { updates.upazila = ""; }
      return { ...prev, ...updates };
    });
  };

  const toggleDisease = (disease) => {
    setForm((prev) => ({
      ...prev,
      diseases: prev.diseases.includes(disease)
        ? prev.diseases.filter((d) => d !== disease)
        : [...prev.diseases, disease],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    setError("");
    setLoading(true);

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"}/api/auth/register/patient`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          ...form,
          address: { division: form.division, district: form.district, upazila: form.upazila },
        }),
      });
      const data = await res.json();
      if (data.success) {
        if (data.token) localStorage.setItem("token", data.token);
        localStorage.setItem("role", "patient");
        setSuccess(true);
        setTimeout(() => router.push("/patient-dash"), 2000);
      } else {
        setError(data.message || "Registration failed");
      }
    } catch (err) {
      setError("Connection error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <div className="text-center bg-emerald-50 p-10 rounded-2xl border border-emerald-100 max-w-md">
          <div className="w-16 h-16 mx-auto bg-bd-green rounded-full flex items-center justify-center mb-4">
            <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-bd-green">Registration Successful!</h2>
          <p className="text-gray-500 mt-2">Your QR Health Card is ready. Redirecting to dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-gray-900">রোগী নিবন্ধন</h1>
          <p className="text-gray-500 text-sm">Patient Registration — SwasthyaSeba BD</p>
        </div>

        {/* Step Indicator */}
        <div className="flex items-center justify-center gap-2 mb-6">
          {[1, 2, 3].map((s) => (
            <div key={s} className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${step >= s ? "bg-bd-green text-white" : "bg-gray-200 text-gray-500"}`}>
                {s}
              </div>
              {s < 3 && <div className={`w-12 h-0.5 ${step > s ? "bg-bd-green" : "bg-gray-200"}`} />}
            </div>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="bg-white border border-gray-100 rounded-2xl p-6 shadow-lg">
          {error && <div className="bg-red-50 text-bd-red text-sm p-3 rounded-xl border border-red-100 mb-4">{error}</div>}

          {/* Step 1: Personal Info */}
          {step === 1 && (
            <div className="space-y-4">
              <h3 className="font-semibold text-bd-green mb-3">Personal Information</h3>
              <div className="grid grid-cols-2 gap-4">
                <div><Label>First Name *</Label><Input value={form.firstName} onChange={(e) => handleChange("firstName", e.target.value)} required /></div>
                <div><Label>Last Name *</Label><Input value={form.lastName} onChange={(e) => handleChange("lastName", e.target.value)} required /></div>
              </div>
              <div><Label>National ID (NID) *</Label><Input value={form.nid} onChange={(e) => handleChange("nid", e.target.value)} placeholder="Enter 10 or 17 digit NID" required /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><Label>Email *</Label><Input type="email" value={form.email} onChange={(e) => handleChange("email", e.target.value)} required /></div>
                <div><Label>Phone *</Label><Input value={form.phone} onChange={(e) => handleChange("phone", e.target.value)} placeholder="01XXXXXXXXX" required /></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><Label>Date of Birth *</Label><Input type="date" value={form.dateOfBirth} onChange={(e) => handleChange("dateOfBirth", e.target.value)} required /></div>
                <div>
                  <Label>Gender *</Label>
                  <select value={form.gender} onChange={(e) => handleChange("gender", e.target.value)} required className="w-full border border-gray-200 rounded-md p-2 text-sm">
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><Label>Password *</Label><Input type="password" value={form.password} onChange={(e) => handleChange("password", e.target.value)} required minLength={6} /></div>
                <div><Label>Confirm Password *</Label><Input type="password" value={form.confirmPassword} onChange={(e) => handleChange("confirmPassword", e.target.value)} required /></div>
              </div>
              <Button type="button" onClick={() => setStep(2)} className="w-full bg-bd-green hover:bg-bd-green-dark text-white">Next — Medical Info →</Button>
            </div>
          )}

          {/* Step 2: Medical Info */}
          {step === 2 && (
            <div className="space-y-4">
              <h3 className="font-semibold text-bd-green mb-3">Medical Information</h3>
              <div>
                <Label>Blood Group *</Label>
                <div className="grid grid-cols-4 gap-2 mt-1">
                  {bloodGroups.map((bg) => (
                    <button key={bg} type="button" onClick={() => handleChange("bloodGroup", bg)}
                      className={`p-2 rounded-lg text-sm font-bold border-2 transition-all ${form.bloodGroup === bg ? "bg-bd-red text-white border-bd-red" : "border-gray-200 text-gray-600 hover:border-bd-red"}`}>
                      {bg}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <Label>Major Medical Conditions</Label>
                <div className="grid grid-cols-2 gap-2 mt-1">
                  {medicalConditions.map((condition) => (
                    <label key={condition} className={`flex items-center gap-2 p-2 rounded-lg border cursor-pointer transition-all text-sm ${form.diseases.includes(condition) ? "bg-emerald-50 border-bd-green" : "border-gray-200 hover:border-gray-300"}`}>
                      <input type="checkbox" checked={form.diseases.includes(condition)} onChange={() => toggleDisease(condition)} className="accent-bd-green" />
                      {condition}
                    </label>
                  ))}
                </div>
              </div>
              <div className="flex gap-3">
                <Button type="button" variant="outline" onClick={() => setStep(1)} className="flex-1">← Back</Button>
                <Button type="button" onClick={() => setStep(3)} className="flex-1 bg-bd-green hover:bg-bd-green-dark text-white">Next — Address →</Button>
              </div>
            </div>
          )}

          {/* Step 3: Address */}
          {step === 3 && (
            <div className="space-y-4">
              <h3 className="font-semibold text-bd-green mb-3">Address (ঠিকানা)</h3>
              <div>
                <Label>Division (বিভাগ) *</Label>
                <select value={form.division} onChange={(e) => handleChange("division", e.target.value)} required className="w-full border border-gray-200 rounded-md p-2 text-sm">
                  <option value="">Select Division</option>
                  {divisions.map((d) => (<option key={d} value={d}>{d}</option>))}
                </select>
              </div>
              <div>
                <Label>District (জেলা) *</Label>
                <select value={form.district} onChange={(e) => handleChange("district", e.target.value)} required disabled={!form.division} className="w-full border border-gray-200 rounded-md p-2 text-sm disabled:opacity-50">
                  <option value="">Select District</option>
                  {districts.map((d) => (<option key={d} value={d}>{d}</option>))}
                </select>
              </div>
              <div>
                <Label>Upazila (উপজেলা) *</Label>
                <select value={form.upazila} onChange={(e) => handleChange("upazila", e.target.value)} required disabled={!form.district} className="w-full border border-gray-200 rounded-md p-2 text-sm disabled:opacity-50">
                  <option value="">Select Upazila</option>
                  {upazilas.map((u) => (<option key={u} value={u}>{u}</option>))}
                </select>
              </div>
              <div className="flex gap-3">
                <Button type="button" variant="outline" onClick={() => setStep(2)} className="flex-1">← Back</Button>
                <Button type="submit" disabled={loading} className="flex-1 bg-bd-green hover:bg-bd-green-dark text-white shadow-lg">
                  {loading ? "Registering..." : "Complete Registration"}
                </Button>
              </div>
            </div>
          )}

          <div className="text-center text-sm text-gray-500 mt-4">
            Already have an account? <Link href="/login" className="text-bd-green font-semibold hover:underline">Sign in</Link>
          </div>
        </form>
      </div>
    </div>
  );
}

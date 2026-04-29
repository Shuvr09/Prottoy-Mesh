"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import bangladeshData from "@/app/data/bangladeshData";

const specializations = [
  "General Medicine", "Cardiology", "Neurology", "Orthopedics", "Pediatrics",
  "Gynecology", "Dermatology", "ENT", "Ophthalmology", "Psychiatry",
  "Urology", "Gastroenterology", "Pulmonology", "Oncology", "Endocrinology",
  "Nephrology", "Rheumatology", "Radiology", "Pathology", "Anesthesiology", "Surgery",
];

export default function SignupDoc() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [form, setForm] = useState({
    firstName: "", lastName: "", email: "", phone: "", password: "", confirmPassword: "",
    gender: "", bmdcNumber: "", specialization: "", qualification: "",
    chamberName: "", division: "", district: "", consultationFee: "",
  });

  const divisions = Object.keys(bangladeshData);
  const districts = form.division ? Object.keys(bangladeshData[form.division]) : [];

  const handleChange = (field, value) => {
    setForm((prev) => {
      const updates = { [field]: value };
      if (field === "division") updates.district = "";
      return { ...prev, ...updates };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) { setError("Passwords do not match"); return; }
    setError(""); setLoading(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"}/api/auth/register/doctor`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, consultationFee: Number(form.consultationFee) || 0 }),
      });
      const data = await res.json();
      if (data.success) setSuccess(true);
      else setError(data.message || "Registration failed");
    } catch { setError("Connection error."); } finally { setLoading(false); }
  };

  if (success) return (
    <div className="min-h-[80vh] flex items-center justify-center">
      <div className="text-center bg-amber-50 p-10 rounded-2xl border border-amber-100 max-w-md">
        <div className="w-16 h-16 mx-auto bg-amber-500 rounded-full flex items-center justify-center mb-4">
          <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
        </div>
        <h2 className="text-xl font-bold text-amber-700">Registration Submitted!</h2>
        <p className="text-gray-500 mt-2 text-sm">Pending admin approval. You can log in once approved.</p>
        <Link href="/login"><Button className="mt-4 bg-bd-green text-white">Go to Login</Button></Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-gray-900">ডাক্তার নিবন্ধন</h1>
          <p className="text-gray-500 text-sm">Doctor Registration — SwasthyaSeba BD</p>
        </div>
        <form onSubmit={handleSubmit} className="bg-white border border-gray-100 rounded-2xl p-6 shadow-lg space-y-4">
          {error && <div className="bg-red-50 text-bd-red text-sm p-3 rounded-xl border border-red-100">{error}</div>}
          <div className="grid grid-cols-2 gap-4">
            <div><Label>First Name *</Label><Input value={form.firstName} onChange={(e) => handleChange("firstName", e.target.value)} required /></div>
            <div><Label>Last Name *</Label><Input value={form.lastName} onChange={(e) => handleChange("lastName", e.target.value)} required /></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><Label>Email *</Label><Input type="email" value={form.email} onChange={(e) => handleChange("email", e.target.value)} required /></div>
            <div><Label>Phone *</Label><Input value={form.phone} onChange={(e) => handleChange("phone", e.target.value)} required /></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><Label>Gender *</Label><select value={form.gender} onChange={(e) => handleChange("gender", e.target.value)} required className="w-full border border-gray-200 rounded-md p-2 text-sm"><option value="">Select</option><option value="Male">Male</option><option value="Female">Female</option><option value="Other">Other</option></select></div>
            <div><Label>BMDC No. *</Label><Input value={form.bmdcNumber} onChange={(e) => handleChange("bmdcNumber", e.target.value)} placeholder="A-12345" required /></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><Label>Specialization *</Label><select value={form.specialization} onChange={(e) => handleChange("specialization", e.target.value)} required className="w-full border border-gray-200 rounded-md p-2 text-sm"><option value="">Select</option>{specializations.map((s) => (<option key={s} value={s}>{s}</option>))}</select></div>
            <div><Label>Qualification *</Label><Input value={form.qualification} onChange={(e) => handleChange("qualification", e.target.value)} placeholder="MBBS, FCPS" required /></div>
          </div>
          <div><Label>Chamber / Hospital</Label><Input value={form.chamberName} onChange={(e) => handleChange("chamberName", e.target.value)} /></div>
          <div className="grid grid-cols-3 gap-4">
            <div><Label>Division *</Label><select value={form.division} onChange={(e) => handleChange("division", e.target.value)} required className="w-full border border-gray-200 rounded-md p-2 text-sm"><option value="">Select</option>{divisions.map((d) => (<option key={d} value={d}>{d}</option>))}</select></div>
            <div><Label>District *</Label><select value={form.district} onChange={(e) => handleChange("district", e.target.value)} required disabled={!form.division} className="w-full border border-gray-200 rounded-md p-2 text-sm disabled:opacity-50"><option value="">Select</option>{districts.map((d) => (<option key={d} value={d}>{d}</option>))}</select></div>
            <div><Label>Fee (৳)</Label><Input type="number" value={form.consultationFee} onChange={(e) => handleChange("consultationFee", e.target.value)} placeholder="500" /></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><Label>Password *</Label><Input type="password" value={form.password} onChange={(e) => handleChange("password", e.target.value)} required minLength={6} /></div>
            <div><Label>Confirm Password *</Label><Input type="password" value={form.confirmPassword} onChange={(e) => handleChange("confirmPassword", e.target.value)} required /></div>
          </div>
          <div className="bg-amber-50 p-3 rounded-xl text-sm text-amber-700 border border-amber-100">⚠️ Requires admin approval before login.</div>
          <Button type="submit" disabled={loading} className="w-full bg-bd-green hover:bg-bd-green-dark text-white shadow-lg">{loading ? "Submitting..." : "Submit Registration"}</Button>
          <div className="text-center text-sm text-gray-500">Already registered? <Link href="/login" className="text-bd-green font-semibold hover:underline">Sign in</Link></div>
        </form>
      </div>
    </div>
  );
}

"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const roles = [
  { id: "patient", label: "Patient", labelBn: "রোগী", endpoint: "/api/auth/signin/patient", redirect: "/patient-dash" },
  { id: "doctor", label: "Doctor", labelBn: "ডাক্তার", endpoint: "/api/auth/signin/doctor", redirect: "/doctor-dash" },
  { id: "pharmacist", label: "Pharmacist", labelBn: "ফার্মাসিস্ট", endpoint: "/api/auth/signin/pharmacist", redirect: "/pharmacist-dash" },
  { id: "admin", label: "Admin", labelBn: "অ্যাডমিন", endpoint: "/api/auth/signin/admin", redirect: "/admin" },
];

export default function UnifiedLogin() {
  const router = useRouter();
  const [selectedRole, setSelectedRole] = useState("patient");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const currentRole = roles.find((r) => r.id === selectedRole);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const payload = selectedRole === "patient" ? { identifier: email, password } : { email, password };
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"}${currentRole.endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (data.success) {
        if (data.token) localStorage.setItem("token", data.token);
        localStorage.setItem("role", selectedRole);
        router.push(currentRole.redirect);
      } else {
        setError(data.message || "Login failed");
      }
    } catch (err) {
      setError("Connection error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 mx-auto bg-bd-green rounded-2xl flex items-center justify-center mb-4 shadow-lg">
            <svg className="w-10 h-10 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M12 2L12 22M2 12L22 12" strokeLinecap="round" />
              <circle cx="12" cy="12" r="9" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">লগইন করুন</h1>
          <p className="text-gray-500 text-sm mt-1">Sign in to Prottoy Mesh</p>
        </div>

        {/* Role Tabs */}
        <div className="grid grid-cols-4 gap-1 bg-gray-100 p-1 rounded-xl mb-6">
          {roles.map((role) => (
            <button
              key={role.id}
              onClick={() => { setSelectedRole(role.id); setError(""); }}
              className={`py-2 px-1 rounded-lg text-xs font-semibold transition-all duration-200 ${
                selectedRole === role.id
                  ? "bg-bd-green text-white shadow-sm"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              {role.label}
            </button>
          ))}
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="bg-white border border-gray-100 rounded-2xl p-6 shadow-lg space-y-5">
          <div className="text-center mb-2">
            <span className="text-sm font-medium text-bd-green">
              Logging in as: <strong>{currentRole.label}</strong> ({currentRole.labelBn})
            </span>
          </div>

          {error && (
            <div className="bg-red-50 text-bd-red text-sm p-3 rounded-xl border border-red-100">
              {error}
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="email" className="text-gray-700">
              {selectedRole === "patient" ? "NID or Email" : "Email"}
            </Label>
            <Input
              id="email"
              type={selectedRole === "patient" ? "text" : "email"}
              placeholder={selectedRole === "patient" ? "Enter your NID or email" : "Enter your email"}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="border-gray-200 focus:border-bd-green focus:ring-bd-green"
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <Label htmlFor="password" className="text-gray-700">Password</Label>
              <Link href="/forgot-password" className="text-sm text-bd-green hover:underline">
                Forgot password?
              </Link>
            </div>
            <Input
              id="password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="border-gray-200 focus:border-bd-green focus:ring-bd-green"
            />
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="w-full bg-bd-green hover:bg-bd-green-dark text-white shadow-lg shadow-emerald-500/20 transition-all"
          >
            {loading ? "Signing in..." : "Sign In"}
          </Button>

          <div className="text-center text-sm text-gray-500">
            Don&apos;t have an account?{" "}
            <Link href={`/signup/${selectedRole === "admin" ? "patient" : selectedRole}`} className="text-bd-green font-semibold hover:underline">
              Register here
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}

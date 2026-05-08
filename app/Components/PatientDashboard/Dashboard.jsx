"use client";
import React, { useState, useEffect } from "react";
import QRCode from "react-qr-code";
import {
  Calendar,
  Clock,
  User,
  Bed,
  Pill,
  Activity,
  Bell,
  Settings,
  LogOut,
  ChevronRight,
  MapPin,
  Stethoscope,
  Heart,
  Plus,
  Eye,
  Edit,
  AlertCircle,
  CheckCircle,
  XCircle,
  FileText,
  Phone,
  Mail,
  CalendarDays,
  History,
  Briefcase,
  Award,
  Filter,
  Search,
  MoreVertical,
  BookOpen,
  Users,
  Store,
  Bot,
  X,
  QrCode,
} from "lucide-react";
import SettingsModal from "./SettingsModal";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

// Helper function to get JWT from cookies
const getJWTFromCookies = () => {
  if (typeof document === "undefined") return null;

  let token = null;
  const cookies = document.cookie.split(";");
  for (let cookie of cookies) {
    const [name, value] = cookie.trim().split("=");
    if (["jwt", "token", "authToken"].includes(name)) {
      token = value;
      break;
    }
  }
  
  if (!token && typeof localStorage !== "undefined") {
    token = localStorage.getItem("token");
  }
  
  return token;
};

// Helper function to create auth headers
const createAuthHeaders = () => {
  const token = getJWTFromCookies();
  return {
    "Content-Type": "application/json",
    ...(token && { Authorization: `jwt ${token}` }),
  };
};

const Dashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("overview");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [editingAppointment, setEditingAppointment] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editForm, setEditForm] = useState({
    scheduledTime: "",
    notes: "",
  });
  const [actionLoading, setActionLoading] = useState(false);
  const [availableBeds, setAvailableBeds] = useState([]);
  const [showBedRequestModal, setShowBedRequestModal] = useState(false);
  const [selectedBed, setSelectedBed] = useState(null);
  const [bedRequestForm, setBedRequestForm] = useState({
    notes: "",
  });
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showProfileEditModal, setShowProfileEditModal] = useState(false);
  const [profileEditForm, setProfileEditForm] = useState({
    criticalMeds: "",
    emergencyPhone: "",
  });

  const handleLogout = () => {
    localStorage.removeItem("userToken");
    sessionStorage.removeItem("userToken");
    // Clear cookies
    document.cookie = "jwt=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
    document.cookie = "token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
    document.cookie =
      "authToken=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
    window.location.href = "/";
  };

  const handleNavigate = (destination) => {
    setShowSettingsModal(false);

    switch (destination) {
      case "dashboard":
        // Already on dashboard, just close modal
        break;
      case "medicine-store":
        window.location.href = "/medicine";
        break;
      case "medicine-ai":
        window.location.href = "/medicine-ai";
        break;
      case "logout":
        handleLogout();
        break;
      default:
        break;
    }
  };

  // Fetch dashboard data
  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch(
        `${API_URL}/api/patient/dashboard`,
        {
          method: "GET",
          headers: createAuthHeaders(),
          credentials: "include",
        }
      );

      if (!response.ok) {
        if (response.status === 401) {
          handleLogout();
          return;
        }
        throw new Error(
          `Failed to fetch dashboard data: ${response.status} ${response.statusText}`
        );
      }

      const data = await response.json();
      setDashboardData(data);
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  // Handle appointment actions
  const handleEditAppointment = (appointment) => {
    setEditingAppointment(appointment);
    setEditForm({
      scheduledTime: new Date(appointment.scheduledTime)
        .toISOString()
        .slice(0, 16),
      notes: appointment.notes || "",
    });
    setShowEditModal(true);
  };

  const handleCancelAppointment = async (appointmentId) => {
    if (!confirm("Are you sure you want to cancel this appointment?")) {
      return;
    }

    try {
      setActionLoading(true);
      const response = await fetch(
        `${API_URL}/api/patient/appointment/${appointmentId}`,
        {
          method: "PUT",
          headers: createAuthHeaders(),
          credentials: "include",
          body: JSON.stringify({ status: "cancelled" }),
        }
      );

      const data = await response.json();

      if (response.ok) {
        await fetchDashboardData();
        alert("Appointment cancelled successfully!");
      } else {
        throw new Error(data.message || "Failed to cancel appointment");
      }
    } catch (error) {
      console.error("Error cancelling appointment:", error);
      alert(`Error cancelling appointment: ${error.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleUpdateAppointment = async () => {
    if (!editingAppointment) return;

    try {
      setActionLoading(true);
      const response = await fetch(
        `${API_URL}/api/patient/appointment/${editingAppointment._id}`,
        {
          method: "PUT",
          headers: createAuthHeaders(),
          credentials: "include",
          body: JSON.stringify({
            scheduledTime: editForm.scheduledTime,
            notes: editForm.notes,
          }),
        }
      );

      const data = await response.json();

      if (response.ok && data.success) {
        await fetchDashboardData();
        setShowEditModal(false);
        setEditingAppointment(null);
        setEditForm({ scheduledTime: "", notes: "" });
        alert("Appointment updated successfully!");
      } else {
        throw new Error(data.message || "Failed to update appointment");
      }
    } catch (error) {
      console.error("Error updating appointment:", error);
      alert(`Error updating appointment: ${error.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  // Fetch available beds
  const fetchAvailableBeds = async () => {
    try {
      const response = await fetch(`${API_URL}/api/patient/beds`, {
        method: "GET",
        headers: createAuthHeaders(),
        credentials: "include",
      });

      if (response.ok) {
        const data = await response.json();
        setAvailableBeds(data.beds || []);
      } else {
        console.error("Failed to fetch available beds");
      }
    } catch (error) {
      console.error("Error fetching available beds:", error);
    }
  };

  // Handle bed request
  const handleBedRequest = (bed) => {
    setSelectedBed(bed);
    setBedRequestForm({ notes: "" });
    setShowBedRequestModal(true);
  };

  const handleSubmitBedRequest = async () => {
    if (!selectedBed) return;

    try {
      setActionLoading(true);
      const response = await fetch(`${API_URL}/api/patient/beds`, {
        method: "POST",
        headers: createAuthHeaders(),
        credentials: "include",
        body: JSON.stringify({
          bedId: selectedBed._id,
          notes: bedRequestForm.notes,
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        await fetchDashboardData();
        await fetchAvailableBeds();
        setShowBedRequestModal(false);
        setSelectedBed(null);
        setBedRequestForm({ notes: "" });
        alert("Bed request submitted successfully!");
      } else {
        throw new Error(data.message || "Failed to submit bed request");
      }
    } catch (error) {
      console.error("Error submitting bed request:", error);
      alert(`Error submitting bed request: ${error.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleUpdateProfile = async () => {
    try {
      setActionLoading(true);
      const response = await fetch(`${API_URL}/api/patient/profile`, {
        method: "PUT",
        headers: createAuthHeaders(),
        credentials: "include",
        body: JSON.stringify({
          criticalMeds: profileEditForm.criticalMeds.split(',').map(s => s.trim()).filter(Boolean),
          emergencyPhone: profileEditForm.emergencyPhone
        }),
      });

      const data = await response.json();
      if (response.ok && data.success) {
        await fetchDashboardData();
        setShowProfileEditModal(false);
        alert("Profile updated successfully!");
      } else {
        throw new Error(data.message || "Failed to update profile");
      }
    } catch (error) {
      console.error("Error updating profile:", error);
      alert(`Error updating profile: ${error.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
    fetchAvailableBeds();
  }, []);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const formatDateTime = (dateString) => {
    return new Date(dateString).toLocaleString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "scheduled":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "completed":
        return "bg-green-100 text-green-800 border-green-200";
      case "cancelled":
        return "bg-red-100 text-red-800 border-red-200";
      case "admitted":
      case "occupied":
        return "bg-green-100 text-green-800 border-green-200";
      case "available":
        return "bg-gray-100 text-gray-800 border-gray-200";
      case "requested":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "discharged":
        return "bg-gray-100 text-gray-800 border-gray-200";
      case "pending":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case "scheduled":
        return <Clock className="w-4 h-4" />;
      case "completed":
        return <CheckCircle className="w-4 h-4" />;
      case "cancelled":
        return <XCircle className="w-4 h-4" />;
      case "admitted":
      case "occupied":
        return <CheckCircle className="w-4 h-4" />;
      case "available":
        return <CheckCircle className="w-4 h-4" />;
      case "requested":
        return <Clock className="w-4 h-4" />;
      case "pending":
        return <Clock className="w-4 h-4" />;
      case "discharged":
        return <CheckCircle className="w-4 h-4" />;
      default:
        return <AlertCircle className="w-4 h-4" />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-green-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block w-12 h-12 border-4 border-bd-green border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-gray-600 text-lg">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-green-50 flex items-center justify-center">
        <div className="max-w-md mx-auto text-center">
          <div className="bg-red-50 border border-red-200 rounded-xl p-6">
            <AlertCircle className="w-12 h-12 text-red-600 mx-auto mb-4" />
            <h3 className="text-red-800 font-medium text-lg mb-2">
              Error Loading Dashboard
            </h3>
            <p className="text-red-700 text-sm mb-4">{error}</p>
            <button
              onClick={fetchDashboardData}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors duration-200 cursor-pointer"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  const {
    patient,
    upcomingAppointments,
    pastAppointments,
    medicineRequests,
    bedHistory,
  } = dashboardData || {};

  // Filter only scheduled appointments as upcoming
  const scheduledUpcomingAppointments =
    upcomingAppointments?.filter(
      (appointment) => appointment.status === "scheduled"
    ) || [];

  // Filter appointments based on search and status
  const filterAppointments = (appointments) => {
    return appointments?.filter((appointment) => {
      const matchesSearch = appointment.notes
        ?.toLowerCase()
        .includes(searchTerm.toLowerCase());
      const matchesStatus =
        statusFilter === "all" || appointment.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  };

  const allAppointments = [
    ...(upcomingAppointments || []),
    ...(pastAppointments || []),
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-green-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-bd-green rounded-full flex items-center justify-center">
                <User className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  Welcome back, {patient?.firstName} {patient?.lastName}
                </h1>
                <p className="text-gray-600">Patient ID: {patient?.id}</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <button
                onClick={() => setShowSettingsModal(true)}
                className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors duration-200"
              >
                {/* <Bell className="w-5 h-5" /> */}
              </button>
              <button
                onClick={() => setShowSettingsModal(true)}
                className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors duration-200"
              >
                <Settings className="w-5 h-5" />
              </button>
              <button
                onClick={handleLogout}
                className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors duration-200"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-8">
            {[
              {
                id: "overview",
                label: "Overview",
                icon: Activity,
              },
              {
                id: "appointments",
                label: "Appointments",
                icon: Calendar,
              },
              {
                id: "history",
                label: "Appointment & Prescription History",
                icon: History,
              },
              {
                id: "qr",
                label: "QR Code",
                icon: QrCode,
              },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors duration-200 cursor-pointer ${
                  activeTab === tab.id
                    ? "border-bd-green text-bd-green"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === "overview" && (
          <div className="space-y-8">
            {/* QR Code Section */}
            {patient?.qrData && (
              <div className="bg-white rounded-xl shadow-sm border-2 border-emerald-100 p-6">
                <div className="flex flex-col md:flex-row items-center gap-6">
                  <div className="text-center">
                    <h3 className="text-lg font-bold text-bd-green mb-1">আপনার স্বাস্থ্য QR কোড</h3>
                    <p className="text-xs text-gray-400 mb-3">Your Health QR Code</p>
                    <div id="qr-code-svg-container" className="inline-block bg-white p-3 rounded-xl border-2 border-emerald-100">
                      <QRCode value={patient.qrData} size={160} fgColor="#006A4E" level="H" />
                    </div>
                    <button onClick={() => {
                      const svgHtml = document.getElementById('qr-code-svg-container').innerHTML;
                      const w = window.open('', '', 'width=400,height=600');
                      w.document.write(`<html><head><title>QR Health Card</title><style>body{font-family:sans-serif;text-align:center;padding:40px}.card{border:2px solid #006A4E;border-radius:16px;padding:30px;max-width:320px;margin:auto}h2{color:#006A4E;margin:0 0 4px}.sub{color:#888;font-size:12px;margin-bottom:20px}.qr-wrapper{margin: 20px auto; display: flex; justify-content: center;}.qr-wrapper svg{width: 160px; height: 160px;}.footer{color:#F42A41;font-size:10px;margin-top:16px;font-weight:bold}</style></head><body><div class="card"><h2>প্রত্যয় মেশ</h2><p class="sub">Prottoy Mesh Health QR Card</p><div class="qr-wrapper">${svgHtml}</div><p style="font-size:14px;font-weight:bold;margin-top:12px">${patient.firstName} ${patient.lastName}</p><p class="footer">Scan to view medical information</p></div></body></html>`);
                      w.document.close(); 
                      w.focus(); 
                      setTimeout(() => {
                        w.print(); 
                        w.close();
                      }, 250);
                    }} className="mt-3 px-5 py-2 bg-bd-green text-white rounded-xl font-medium text-sm hover:bg-bd-green-dark transition-colors">
                      🖨️ Print QR Card
                    </button>
                  </div>
                  <div className="flex-1 space-y-3">
                    <div className="flex justify-between items-center">
                      <h4 className="font-semibold text-gray-800">Health Profile</h4>
                      <button onClick={() => {
                        setProfileEditForm({
                          criticalMeds: patient.criticalMeds?.join(', ') || '',
                          emergencyPhone: patient.emergencyPhone || ''
                        });
                        setShowProfileEditModal(true);
                      }} className="text-xs text-bd-green flex items-center gap-1 hover:underline">
                        <Edit className="w-3 h-3" /> Edit
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-emerald-50 p-3 rounded-xl"><p className="text-xs text-gray-400">NID</p><p className="font-bold text-gray-800 text-sm">{patient.nid || 'N/A'}</p></div>
                      <div className="bg-red-50 p-3 rounded-xl"><p className="text-xs text-gray-400">Blood Group</p><p className="font-bold text-bd-red text-lg">{patient.bloodGroup || 'N/A'}</p></div>
                      <div className="bg-emerald-50 p-3 rounded-xl"><p className="text-xs text-gray-400">Age</p><p className="font-bold text-gray-800">{patient.age || 'N/A'} yrs</p></div>
                      <div className="bg-gray-50 p-3 rounded-xl"><p className="text-xs text-gray-400">Location</p><p className="font-bold text-gray-800 text-sm">{patient.address?.district || 'N/A'}</p></div>
                    </div>
                    {patient.diseases?.length > 0 && (
                      <div><p className="text-xs text-gray-400 mb-1">Medical Conditions</p><div className="flex flex-wrap gap-1">{patient.diseases.map((d,i) => (<span key={i} className="px-2 py-1 bg-amber-50 text-amber-700 text-xs rounded-full font-medium">{d}</span>))}</div></div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-emerald-100 rounded-lg flex items-center justify-center">
                    <Calendar className="w-6 h-6 text-bd-green" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-600">
                      Upcoming Appointments
                    </p>
                    <p className="text-2xl font-bold text-gray-900">
                      {scheduledUpcomingAppointments.length}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                    <CheckCircle className="w-6 h-6 text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-600">
                      Past Appointments
                    </p>
                    <p className="text-2xl font-bold text-gray-900">
                      {pastAppointments?.length || 0}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <History className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-600">
                      Total Consultations
                    </p>
                    <p className="text-2xl font-bold text-gray-900">
                      {pastAppointments?.length || 0}
                    </p>
                  </div>
                </div>
              </div>

              {/* <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                    <Pill className="w-6 h-6 text-orange-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-600">
                      Medicine Requests
                    </p>
                    <p className="text-2xl font-bold text-gray-900">
                      {medicineRequests?.length || 0}
                    </p>
                  </div>
                </div>
              </div> */}
            </div>

            {/* Recent Activity */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Recent Activity
              </h3>
              <div className="space-y-4">
                {scheduledUpcomingAppointments
                  .slice(0, 3)
                  .map((appointment, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg"
                    >
                      <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center">
                        <Calendar className="w-5 h-5 text-bd-green" />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">
                          Upcoming Appointment
                        </p>
                        <p className="text-sm text-gray-600">
                          {formatDateTime(appointment.scheduledTime)}
                        </p>
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(
                          appointment.status
                        )}`}
                      >
                        {appointment.status}
                      </span>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === "appointments" && (
          <div className="space-y-6">
            {/* Header with Search and Filter */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                <h2 className="text-xl font-semibold text-gray-900">
                  Your Appointments
                </h2>
                <button
                  onClick={() => (window.location.href = "/appointment")}
                  className="px-4 py-2 bg-bd-green text-white rounded-lg hover:bg-bd-green-dark transition-colors duration-200 flex items-center gap-2 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Book New Appointment
                </button>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 mb-6">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search appointments..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  />
                </div>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 cursor-pointer"
                >
                  <option value="all">All Status</option>
                  <option value="scheduled">Scheduled</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              {/* Appointments List */}
              <div className="space-y-4">
                {filterAppointments(allAppointments)?.length > 0 ? (
                  filterAppointments(allAppointments).map(
                    (appointment, index) => (
                      <div
                        key={index}
                        className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow duration-200"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-emerald-100 rounded-lg flex items-center justify-center">
                              <Stethoscope className="w-6 h-6 text-bd-green" />
                            </div>
                            <div>
                              <h3 className="font-medium text-gray-900">
                                {appointment.doctorId?.firstName &&
                                appointment.doctorId?.lastName
                                  ? `Dr. ${appointment.doctorId.firstName} ${appointment.doctorId.lastName}`
                                  : appointment.doctorId?.name
                                  ? `Dr. ${appointment.doctorId.name}`
                                  : "Doctor"}
                              </h3>
                              <p className="text-sm text-gray-600">
                                {formatDateTime(appointment.scheduledTime)}
                              </p>
                              {appointment.notes && (
                                <p className="text-sm text-gray-500 mt-1">
                                  {appointment.notes}
                                </p>
                              )}
                              {appointment.prescription?.medicines?.length >
                                0 && (
                                <div className="mt-2">
                                  <p className="text-xs text-gray-500 font-medium">
                                    Prescribed Medicines:
                                  </p>
                                  <div className="flex flex-wrap gap-1 mt-1">
                                    {appointment.prescription.medicines
                                      .slice(0, 3)
                                      .map((medicine, idx) => (
                                        <span
                                          key={idx}
                                          className="px-2 py-1 bg-emerald-50 text-bd-green text-xs rounded"
                                        >
                                          {medicine.name}
                                        </span>
                                      ))}
                                    {appointment.prescription.medicines.length >
                                      3 && (
                                      <span className="px-2 py-1 bg-gray-50 text-gray-600 text-xs rounded">
                                        +
                                        {appointment.prescription.medicines
                                          .length - 3}{" "}
                                        more
                                      </span>
                                    )}
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <span
                              className={`px-3 py-1 rounded-full text-xs font-medium border flex items-center gap-1 ${getStatusColor(
                                appointment.status
                              )}`}
                            >
                              {getStatusIcon(appointment.status)}
                              {appointment.status}
                            </span>

                            {/* Only show action buttons for scheduled appointments */}
                            {appointment.status === "scheduled" && (
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() =>
                                    handleEditAppointment(appointment)
                                  }
                                  disabled={actionLoading}
                                  className="p-2 text-bd-green hover:text-bd-green-dark hover:bg-emerald-50 rounded-lg transition-colors duration-200 cursor-pointer disabled:opacity-50"
                                  title="Edit Appointment"
                                >
                                  <Edit className="w-4 h-4" />
                                </button>

                                <button
                                  onClick={() =>
                                    handleCancelAppointment(appointment._id)
                                  }
                                  disabled={actionLoading}
                                  className="p-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-lg transition-colors duration-200 cursor-pointer disabled:opacity-50"
                                  title="Cancel Appointment"
                                >
                                  <XCircle className="w-4 h-4" />
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    )
                  )
                ) : (
                  <div className="text-center py-12">
                    <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500">No appointments found</p>
                  </div>
                )}
              </div>
            </div>

            {/* Upcoming vs Past Appointments */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Upcoming Appointments */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Clock className="w-5 h-5 text-bd-green" />
                  <h3 className="text-lg font-semibold text-gray-900">
                    Upcoming Appointments
                  </h3>
                  <span className="px-2 py-1 bg-emerald-100 text-bd-green text-xs rounded-full">
                    {scheduledUpcomingAppointments.length}
                  </span>
                </div>
                <div className="space-y-3">
                  {scheduledUpcomingAppointments
                    ?.slice(0, 3)
                    .map((appointment, index) => (
                      <div
                        key={index}
                        className="p-3 bg-emerald-50 rounded-lg border border-emerald-200"
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium text-gray-900">
                              {formatDateTime(appointment.scheduledTime)}
                            </p>
                            {appointment.doctorId?.firstName &&
                            appointment.doctorId?.lastName ? (
                              <p className="text-sm text-gray-600">
                                Dr. {appointment.doctorId.firstName}{" "}
                                {appointment.doctorId.lastName}
                              </p>
                            ) : appointment.doctorId?.name ? (
                              <p className="text-sm text-gray-600">
                                Dr. {appointment.doctorId.name}
                              </p>
                            ) : null}
                            <p className="text-sm text-gray-600">
                              {appointment.notes || "No notes provided"}
                            </p>
                          </div>
                          <span
                            className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
                              appointment.status
                            )}`}
                          >
                            {appointment.status}
                          </span>
                        </div>
                      </div>
                    ))}
                </div>
              </div>

              {/* Past Appointments */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center gap-2 mb-4">
                  <History className="w-5 h-5 text-green-600" />
                  <h3 className="text-lg font-semibold text-gray-900">
                    Past Appointments
                  </h3>
                  <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                    {pastAppointments?.length || 0}
                  </span>
                </div>
                <div className="space-y-3">
                  {pastAppointments?.slice(0, 3).map((appointment, index) => (
                    <div
                      key={index}
                      className="p-3 bg-green-50 rounded-lg border border-green-200"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-gray-900">
                            {formatDateTime(appointment.scheduledTime)}
                          </p>
                          {appointment.doctorId?.firstName &&
                          appointment.doctorId?.lastName ? (
                            <p className="text-sm text-gray-600">
                              Dr. {appointment.doctorId.firstName}{" "}
                              {appointment.doctorId.lastName}
                            </p>
                          ) : appointment.doctorId?.name ? (
                            <p className="text-sm text-gray-600">
                              Dr. {appointment.doctorId.name}
                            </p>
                          ) : null}
                          <p className="text-sm text-gray-600">
                            {appointment.notes || "No notes provided"}
                          </p>
                        </div>
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
                            appointment.status
                          )}`}
                        >
                          {appointment.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "history" && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                <h2 className="text-xl font-semibold text-gray-900">
                  Appointment & Prescription History
                </h2>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 mb-6">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search by doctor, diagnosis, date, or medicine..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  />
                </div>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 cursor-pointer"
                >
                  <option value="all">All Specialties</option>
                  {[...new Set(pastAppointments?.map(a => a.doctorId?.specialization).filter(Boolean))].map(spec => (
                    <option key={spec} value={spec}>{spec}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-4">
                {pastAppointments?.filter(appointment => {
                  const searchStr = `${appointment.doctorId?.firstName} ${appointment.doctorId?.lastName} ${appointment.doctorId?.specialization} ${appointment.diagnosis} ${appointment.notes} ${(appointment.prescription?.medicines || []).map(m => m.name).join(" ")}`.toLowerCase();
                  const matchesSearch = searchStr.includes(searchTerm.toLowerCase());
                  const matchesSpecialty = statusFilter === "all" || appointment.doctorId?.specialization === statusFilter;
                  return matchesSearch && matchesSpecialty;
                }).map((appointment, index) => (
                  <div
                    key={index}
                    className="border border-gray-200 rounded-lg p-5 hover:shadow-md transition-shadow duration-200"
                  >
                    <div className="flex flex-col md:flex-row gap-4 justify-between">
                      <div className="flex items-start gap-4">
                        <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center shrink-0 mt-1">
                          <FileText className="w-6 h-6 text-blue-600" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-lg text-gray-900">
                            Dr. {appointment.doctorId?.firstName} {appointment.doctorId?.lastName}
                          </h3>
                          <p className="text-sm text-bd-green font-medium mb-1">
                            {appointment.doctorId?.specialization || "General Medicine"}
                          </p>
                          <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
                            <CalendarDays className="w-4 h-4" />
                            {formatDateTime(appointment.scheduledTime)}
                          </div>
                          {appointment.diagnosis && (
                            <div className="mt-2 mb-2 p-2 bg-red-50 rounded text-sm text-red-800">
                              <span className="font-semibold">Diagnosis:</span> {appointment.diagnosis}
                            </div>
                          )}
                          {appointment.notes && (
                            <p className="text-sm text-gray-600 mb-2">
                              <span className="font-medium text-gray-700">Doctor's Notes:</span> {appointment.notes}
                            </p>
                          )}
                        </div>
                      </div>
                      
                      {appointment.prescription?.medicines?.length > 0 && (
                        <div className="md:w-1/3 bg-gray-50 rounded-lg p-4 border border-gray-100">
                          <h4 className="font-semibold text-sm text-gray-700 flex items-center gap-2 mb-3">
                            <Pill className="w-4 h-4 text-bd-green" />
                            Prescription Details
                          </h4>
                          <div className="space-y-2">
                            {appointment.prescription.medicines.map((med, idx) => (
                              <div key={idx} className="bg-white p-2 rounded border border-gray-100 shadow-sm text-xs">
                                <p className="font-bold text-gray-800">{med.name}</p>
                                <p className="text-gray-600 mt-1">{med.dosage} - {med.duration}</p>
                                {med.instructions && <p className="text-gray-500 italic mt-1">{med.instructions}</p>}
                              </div>
                            ))}
                          </div>
                          {appointment.prescription.instructions && (
                            <div className="mt-3 text-xs text-gray-600 border-t pt-2 border-gray-200">
                              <span className="font-semibold">Additional Advice:</span><br/>
                              {appointment.prescription.instructions}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                {(!pastAppointments || pastAppointments.length === 0) && (
                  <div className="text-center py-12">
                    <History className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500">No medical history found</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === "qr" && patient?.qrData && (
          <div className="space-y-6">
             <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 max-w-2xl mx-auto text-center">
               <h2 className="text-2xl font-bold text-bd-green mb-2">Prottoy Mesh Health ID</h2>
               <p className="text-gray-500 mb-8">Scan this code at any hospital or pharmacy to share your emergency medical profile.</p>
               
               <div className="inline-block bg-white p-4 rounded-2xl border-4 border-emerald-100 mb-6">
                  <QRCode value={patient.qrData} size={250} fgColor="#006A4E" level="H" />
               </div>

               <h3 className="text-xl font-bold text-gray-800 mb-4">{patient.firstName} {patient.lastName}</h3>
               
               <div className="grid grid-cols-2 gap-4 text-left max-w-lg mx-auto">
                 <div className="bg-emerald-50 p-3 rounded-lg"><span className="text-xs text-gray-500 block">NID</span><span className="font-semibold text-gray-800">{patient.nid}</span></div>
                 <div className="bg-red-50 p-3 rounded-lg"><span className="text-xs text-gray-500 block">Blood Group</span><span className="font-bold text-bd-red">{patient.bloodGroup}</span></div>
                 {patient.diseases?.length > 0 && <div className="col-span-2 bg-amber-50 p-3 rounded-lg"><span className="text-xs text-amber-600 block mb-1">Medical Conditions</span><div className="flex flex-wrap gap-1">{patient.diseases.map((d, i) => (<span key={i} className="px-2 py-1 bg-amber-100 text-amber-800 text-xs rounded-full font-semibold">{d}</span>))}</div></div>}
                 {patient.criticalMeds?.length > 0 && <div className="col-span-2 bg-blue-50 p-3 rounded-lg"><span className="text-xs text-blue-500 block">Critical Medications</span><span className="font-semibold text-blue-800">{patient.criticalMeds.join(", ")}</span></div>}
               </div>

               <button onClick={() => {
                  const w = window.open('', '', 'width=400,height=600');
                  w.document.write(`<html><head><title>Prottoy Mesh Health QR</title><style>body{font-family:sans-serif;text-align:center;padding:40px}.card{border:2px solid #006A4E;border-radius:16px;padding:30px;max-width:320px;margin:auto}h2{color:#006A4E;margin:0 0 4px}.sub{color:#888;font-size:12px;margin-bottom:20px}.footer{color:#F42A41;font-size:10px;margin-top:16px;font-weight:bold}</style></head><body><div class="card"><h2>প্রত্যয় মেশ</h2><p class="sub">Prottoy Mesh Health QR Card</p><div style="margin:20px 0"><img src="https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(patient.qrData)}" alt="QR Code"/></div><p style="font-size:16px;font-weight:bold;margin-top:12px">${patient.firstName} ${patient.lastName}</p><p style="font-size:14px;color:#d32f2f;font-weight:bold">Blood Group: ${patient.bloodGroup}</p><p class="footer">Scan to view medical profile</p></div></body></html>`);
                  w.document.close(); setTimeout(() => { w.focus(); w.print(); w.close(); }, 500);
                }} className="mt-8 px-8 py-3 bg-bd-green text-white rounded-xl font-semibold hover:bg-bd-green-dark transition-colors flex items-center gap-2 mx-auto">
                  <QrCode className="w-5 h-5" />
                  Print Health Card
               </button>
             </div>
          </div>
        )}
      </div>

      {/* Settings Modal */}
      <SettingsModal
        isOpen={showSettingsModal}
        onClose={() => setShowSettingsModal(false)}
        onNavigate={handleNavigate}
      />

      {/* Edit Appointment Modal */}
      {showEditModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full mx-4">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  Edit Appointment
                </h3>
                <button
                  onClick={() => setShowEditModal(false)}
                  className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors duration-200 cursor-pointer"
                >
                  <XCircle className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Date & Time
                  </label>
                  <input
                    type="datetime-local"
                    value={editForm.scheduledTime}
                    onChange={(e) =>
                      setEditForm({
                        ...editForm,
                        scheduledTime: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 cursor-pointer"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Notes
                  </label>
                  <textarea
                    value={editForm.notes}
                    onChange={(e) =>
                      setEditForm({ ...editForm, notes: e.target.value })
                    }
                    placeholder="Add any notes or special requests..."
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 resize-none"
                  />
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => setShowEditModal(false)}
                  disabled={actionLoading}
                  className="flex-1 px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors duration-200 cursor-pointer disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleUpdateAppointment}
                  disabled={actionLoading}
                  className="flex-1 px-4 py-2 bg-bd-green text-white rounded-lg hover:bg-bd-green-dark transition-colors duration-200 cursor-pointer disabled:opacity-50"
                >
                  {actionLoading ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bed Request Modal */}
      {showBedRequestModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full mx-4">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  Request Bed {selectedBed?.bedNumber}
                </h3>
                <button
                  onClick={() => setShowBedRequestModal(false)}
                  className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors duration-200 cursor-pointer"
                >
                  <XCircle className="w-5 h-5" />
                </button>
              </div>

              <div className="mb-4 p-4 bg-gray-50 rounded-lg">
                <h4 className="font-medium text-gray-900 mb-2">Bed Details:</h4>
                <div className="text-sm text-gray-600 space-y-1">
                  <p>
                    <strong>Bed Number:</strong> {selectedBed?.bedNumber}
                  </p>
                  <p>
                    <strong>Ward:</strong> {selectedBed?.ward || "General Ward"}
                  </p>
                  <p>
                    <strong>Type:</strong> {selectedBed?.type || "Standard"}
                  </p>
                  {selectedBed?.description && (
                    <p>
                      <strong>Description:</strong> {selectedBed.description}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Request Notes (Optional)
                  </label>
                  <textarea
                    value={bedRequestForm.notes}
                    onChange={(e) =>
                      setBedRequestForm({
                        ...bedRequestForm,
                        notes: e.target.value,
                      })
                    }
                    placeholder="Add any special requirements or notes for your bed request..."
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 resize-none"
                  />
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => setShowBedRequestModal(false)}
                  disabled={actionLoading}
                  className="flex-1 px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors duration-200 cursor-pointer disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSubmitBedRequest}
                  disabled={actionLoading}
                  className="flex-1 px-4 py-2 bg-bd-green text-white rounded-lg hover:bg-bd-green-dark transition-colors duration-200 cursor-pointer disabled:opacity-50"
                >
                  {actionLoading ? "Submitting..." : "Submit Request"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Settings Modal */}
      <SettingsModal
        isOpen={showSettingsModal}
        onClose={() => setShowSettingsModal(false)}
        onNavigate={handleNavigate}
      />

      {/* Edit Profile Modal */}
      {showProfileEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
              <h3 className="font-bold text-gray-900 flex items-center gap-2">
                <Edit className="w-5 h-5 text-bd-green" /> Edit Profile
              </h3>
              <button
                onClick={() => setShowProfileEditModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Critical Medications (Comma separated)
                </label>
                <input
                  type="text"
                  value={profileEditForm.criticalMeds}
                  onChange={(e) => setProfileEditForm({ ...profileEditForm, criticalMeds: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  placeholder="e.g. Aspirin, Insulin"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Emergency Phone Number
                </label>
                <input
                  type="tel"
                  value={profileEditForm.emergencyPhone}
                  onChange={(e) => setProfileEditForm({ ...profileEditForm, emergencyPhone: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  placeholder="Emergency Contact Number"
                />
              </div>
            </div>
            <div className="p-4 border-t border-gray-100 bg-gray-50 flex justify-end gap-3">
              <button
                onClick={() => setShowProfileEditModal(false)}
                className="px-4 py-2 text-gray-600 font-medium hover:bg-gray-200 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleUpdateProfile}
                disabled={actionLoading}
                className="px-4 py-2 bg-bd-green text-white font-medium rounded-lg hover:bg-bd-green-dark transition-colors disabled:opacity-50"
              >
                {actionLoading ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;

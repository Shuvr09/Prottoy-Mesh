"use client";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import {
  Calendar,
  Clock,
  User,
  Phone,
  Search,
  CheckCircle,
  XCircle,
  AlertCircle,
  Activity,
  Eye,
  Plus,
  Loader2,
  RefreshCw,
  Edit,
  Mail,
  Stethoscope,
  FileText,
  History,
  QrCode,
  WifiOff,
  Wifi,
  CloudUpload,
} from "lucide-react";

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

const logout = () => {
  // Clear the JWT from cookies
  document.cookie = "jwt=; max-age=0; path=/"; // Adjust the path if needed
  // Optionally, redirect to the login page
  window.location.href = "/login"; // Change this path to wherever your login page is
};

// Helper function to create auth headers
const createAuthHeaders = () => {
  const token = getJWTFromCookies();
  return {
    "Content-Type": "application/json",
    ...(token && { Authorization: `jwt ${token}` }),
  };
};

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

// Offline sync helpers
const OFFLINE_PRESCRIPTIONS_KEY = "prottoy_offline_prescriptions";

const getOfflinePrescriptions = () => {
  try {
    const data = localStorage.getItem(OFFLINE_PRESCRIPTIONS_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
};

const saveOfflinePrescription = (appointmentId, prescriptionData, patientName) => {
  const queue = getOfflinePrescriptions();
  queue.push({
    id: Date.now().toString(),
    appointmentId,
    prescriptionData,
    patientName,
    savedAt: new Date().toISOString(),
  });
  localStorage.setItem(OFFLINE_PRESCRIPTIONS_KEY, JSON.stringify(queue));
  return queue;
};

const removeOfflinePrescription = (id) => {
  const queue = getOfflinePrescriptions().filter((p) => p.id !== id);
  localStorage.setItem(OFFLINE_PRESCRIPTIONS_KEY, JSON.stringify(queue));
  return queue;
};

export default function DoctorDashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const [patients, setPatients] = useState([]);
  const [selectedPatientDetails, setSelectedPatientDetails] = useState(null);
  const [showPatientHistoryModal, setShowPatientHistoryModal] = useState(false);
  const [patientSearchTerm, setPatientSearchTerm] = useState("");
  const [nidSearchTerm, setNidSearchTerm] = useState("");
  const [searchResult, setSearchResult] = useState(null);
  const [searchLoading, setSearchLoading] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterDate, setFilterDate] = useState("today");
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false);
  const [isPrescriptionDialogOpen, setIsPrescriptionDialogOpen] =
    useState(false);
  const [isEditProfileDialogOpen, setIsEditProfileDialogOpen] = useState(false);

  // Data states
  const [doctorInfo, setDoctorInfo] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [profileUpdateLoading, setProfileUpdateLoading] = useState(false);

  // Offline support states
  const [isOnline, setIsOnline] = useState(true);
  const [pendingPrescriptions, setPendingPrescriptions] = useState([]);
  const [isSyncing, setIsSyncing] = useState(false);

  // Prescription form state
  const [prescriptionForm, setPrescriptionForm] = useState({
    medicines: [{ name: "", dosage: "", frequency: "", duration: "" }],
    instructions: "",
  });

  // Edit profile form state
  const [editProfileForm, setEditProfileForm] = useState({
    firstName: "",
    lastName: "",
    speciality: "",
    // phone: "",
    email: "",
  });

  // Mock data for development
  const mockDoctorInfo = {
    firstName: "Sarah",
    lastName: "Johnson",
    speciality: "Cardiology",
    _id: "DOC001",
    phone: "+1-555-0123",
    email: "sarah.johnson@hospital.com",
  };

  const mockAppointments = [
    {
      _id: "apt1",
      patientId: {
        _id: "pat1",
        firstName: "John",
        lastName: "Doe",
        age: 35,
        gender: "Male",
        email: "john.doe@email.com",
      },
      scheduledTime: new Date().toISOString(),
      status: "scheduled",
      notes: "Regular checkup",
    },
    {
      _id: "apt2",
      patientId: {
        _id: "pat2",
        firstName: "Jane",
        lastName: "Smith",
        age: 28,
        gender: "Female",
        email: "jane.smith@email.com",
      },
      scheduledTime: new Date(Date.now() + 86400000).toISOString(),
      status: "completed",
      notes: "Follow-up appointment",
      prescription: {
        medicines: [
          {
            name: "Aspirin",
            dosage: "100mg",
            frequency: "Once daily",
            duration: "7 days",
          },
        ],
        instructions: "Take with food",
      },
    },
  ];

  // Fetch doctor profile
  const fetchDoctorProfile = async () => {
    try {
      const response = await fetch(`${API_URL}/api/doctor/profile`, {
        method: "GET",
        headers: createAuthHeaders(),
        credentials: "include",
      });

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error("Authentication failed. Please log in again.");
        }
        throw new Error(
          `Failed to fetch doctor profile: ${response.status} ${response.statusText}`
        );
      }

      const data = await response.json();
      if (data.success) {
        setDoctorInfo(data.doctor);
        // Initialize edit form with current data
        setEditProfileForm({
          firstName: data.doctor.firstName || "",
          lastName: data.doctor.lastName || "",
          speciality: data.doctor.speciality || "",
          // phone: data.doctor.phone || "",
          email: data.doctor.email || "",
        });
      } else {
        throw new Error(data.message || "Failed to fetch doctor profile");
      }
    } catch (error) {
      console.error("Error fetching doctor profile:", error);
      // Use mock data for development
      setDoctorInfo(mockDoctorInfo);
      setEditProfileForm({
        firstName: mockDoctorInfo.firstName || "",
        lastName: mockDoctorInfo.lastName || "",
        speciality: mockDoctorInfo.speciality || "",
        // phone: mockDoctorInfo.phone || "",
        email: mockDoctorInfo.email || "",
      });
      setError(null); // Clear error when using mock data
    }
  };

  // Update doctor profile
  const updateDoctorProfile = async () => {
    try {
      setProfileUpdateLoading(true);
      const response = await fetch(`${API_URL}/api/doctor/profile`, {
        method: "PUT",
        headers: createAuthHeaders(),
        credentials: "include",
        body: JSON.stringify(editProfileForm),
      });

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error("Authentication failed. Please log in again.");
        }
        throw new Error(
          `Failed to update profile: ${response.status} ${response.statusText}`
        );
      }

      const data = await response.json();
      if (data.success) {
        setDoctorInfo(data.doctor);
        setIsEditProfileDialogOpen(false);
        alert("Profile updated successfully!");
      } else {
        throw new Error(data.message || "Failed to update profile");
      }
    } catch (error) {
      console.error("Error updating profile:", error);
      alert(`Error updating profile: ${error.message}`);
    } finally {
      setProfileUpdateLoading(false);
    }
  };

  // Fetch all patients
  const fetchPatients = async () => {
    try {
      setLoading(true);
      const headers = createAuthHeaders();
      // console.log("Fetching patients with headers:", headers); // Debug log
      const response = await fetch(`${API_URL}/api/doctor/patients`, {
        headers: headers,
        credentials: "include", // Ensure cookies are sent
      });
      const data = await response.json();
      if (data.success) {
        setPatients(data.patients);
      } else {
        console.error("Failed to fetch patients:", data.message);
      }
    } catch (error) {
      console.error("Error fetching patients:", error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch patient details and history
  const fetchPatientDetails = async (patientId) => {
    try {
      const response = await fetch(
        `${API_URL}/api/doctor/patients/${patientId}`,
        {
          headers: createAuthHeaders(),
          credentials: "include",
        }
      );
      const data = await response.json();
      if (data.success) {
        setSelectedPatientDetails(data);
        setShowPatientHistoryModal(true);
      }
    } catch (error) {
      console.error("Error fetching patient details:", error);
    }
  };

  // Fetch appointments
  const fetchAppointments = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `${API_URL}/api/doctor/appointments`,
        {
          method: "GET",
          headers: createAuthHeaders(),
          credentials: "include",
          credentials: "include",
        }
      );

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error("Authentication failed. Please log in again.");
        }
        throw new Error(
          `Failed to fetch appointments: ${response.status} ${response.statusText}`
        );
      }

      const data = await response.json();
      if (data.success) {
        setAppointments(data.appointments);
      } else {
        throw new Error(data.message || "Failed to fetch appointments");
      }
    } catch (error) {
      console.error("Error fetching appointments:", error);
      // Use mock data for development
      setAppointments(mockAppointments);
      setError(null); // Clear error when using mock data
    } finally {
      setLoading(false);
    }
  };

  // Fetch single appointment details
  const fetchAppointmentDetails = async (appointmentId) => {
    try {
      const response = await fetch(
        `${API_URL}/api/doctor/appointments/${appointmentId}`,
        {
          method: "GET",
          headers: createAuthHeaders(),
          credentials: "include",
        }
      );

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error("Authentication failed. Please log in again.");
        }
        throw new Error(
          `Failed to fetch appointment details: ${response.status} ${response.statusText}`
        );
      }

      const data = await response.json();
      if (data.success) {
        setSelectedAppointment(data.appointment);
      } else {
        throw new Error(data.message || "Failed to fetch appointment details");
      }
    } catch (error) {
      console.error("Error fetching appointment details:", error);
      alert(`Error fetching appointment details: ${error.message}`);
    }
  };

  // Add prescription (with offline fallback)
  const addPrescription = async (appointmentId) => {
    // If offline, save to localStorage queue
    if (!navigator.onLine) {
      const patientName = selectedAppointment
        ? `${selectedAppointment.patientId?.firstName || ""} ${selectedAppointment.patientId?.lastName || ""}`.trim()
        : "Unknown";
      const updated = saveOfflinePrescription(appointmentId, prescriptionForm, patientName);
      setPendingPrescriptions(updated);

      // Optimistically update the local appointment state
      setAppointments((prev) =>
        prev.map((apt) =>
          apt._id === appointmentId
            ? { ...apt, prescription: prescriptionForm, status: "completed", _offlinePending: true }
            : apt
        )
      );

      setIsPrescriptionDialogOpen(false);
      setPrescriptionForm({
        medicines: [{ name: "", dosage: "", frequency: "", duration: "" }],
        instructions: "",
      });
      alert("📴 You are offline. Prescription saved locally and will sync automatically when you reconnect.");
      return;
    }

    try {
      setActionLoading(true);
      const response = await fetch(
        `${API_URL}/api/doctor/appointments/${appointmentId}/prescribe`,
        {
          method: "PUT",
          headers: createAuthHeaders(),
          credentials: "include",
          body: JSON.stringify(prescriptionForm),
        }
      );

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error("Authentication failed. Please log in again.");
        }
        throw new Error(
          `Failed to add prescription: ${response.status} ${response.statusText}`
        );
      }

      const data = await response.json();
      if (data.success) {
        // Refresh appointments
        await fetchAppointments();
        setIsPrescriptionDialogOpen(false);
        setPrescriptionForm({
          medicines: [{ name: "", dosage: "", frequency: "", duration: "" }],
          instructions: "",
        });
        alert("Prescription added successfully!");
      } else {
        throw new Error(data.message || "Failed to add prescription");
      }
    } catch (error) {
      console.error("Error adding prescription:", error);
      // If network error, fallback to offline save
      if (error.message.includes("Failed to fetch") || error.message.includes("NetworkError")) {
        const patientName = selectedAppointment
          ? `${selectedAppointment.patientId?.firstName || ""} ${selectedAppointment.patientId?.lastName || ""}`.trim()
          : "Unknown";
        const updated = saveOfflinePrescription(appointmentId, prescriptionForm, patientName);
        setPendingPrescriptions(updated);
        setIsPrescriptionDialogOpen(false);
        setPrescriptionForm({
          medicines: [{ name: "", dosage: "", frequency: "", duration: "" }],
          instructions: "",
        });
        alert("📴 Network error detected. Prescription saved locally and will sync automatically when you reconnect.");
      } else {
        alert(`Error adding prescription: ${error.message}`);
      }
    } finally {
      setActionLoading(false);
    }
  };

  // Sync pending offline prescriptions
  const syncPendingPrescriptions = async () => {
    const pending = getOfflinePrescriptions();
    if (pending.length === 0) return;

    setIsSyncing(true);
    let syncedCount = 0;
    let failedCount = 0;

    for (const item of pending) {
      try {
        const response = await fetch(
          `${API_URL}/api/doctor/appointments/${item.appointmentId}/prescribe`,
          {
            method: "PUT",
            headers: createAuthHeaders(),
            credentials: "include",
            body: JSON.stringify(item.prescriptionData),
          }
        );

        if (response.ok) {
          const data = await response.json();
          if (data.success) {
            removeOfflinePrescription(item.id);
            syncedCount++;
          } else {
            failedCount++;
          }
        } else {
          failedCount++;
        }
      } catch {
        failedCount++;
      }
    }

    // Refresh the queue state
    setPendingPrescriptions(getOfflinePrescriptions());
    setIsSyncing(false);

    if (syncedCount > 0) {
      // Refresh appointments to reflect synced data
      await fetchAppointments();
      alert(`✅ Synced ${syncedCount} offline prescription(s) successfully!${failedCount > 0 ? ` ${failedCount} failed — they will retry later.` : ""}`);
    }
  };

  // Online/offline detection and auto-sync
  useEffect(() => {
    // Set initial state
    setIsOnline(navigator.onLine);
    setPendingPrescriptions(getOfflinePrescriptions());

    const handleOnline = () => {
      setIsOnline(true);
      // Auto-sync when coming back online
      syncPendingPrescriptions();
    };
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  // Initialize data
  useEffect(() => {
    fetchDoctorProfile();
    fetchAppointments();
  }, []);

  // Calculate statistics
  const stats = {
    totalToday: appointments.filter((apt) => {
      const today = new Date().toISOString().split("T")[0];
      const aptDate = new Date(apt.scheduledTime).toISOString().split("T")[0];
      return aptDate === today;
    }).length,
    completed: appointments.filter((apt) => apt.status === "completed").length,
    scheduled: appointments.filter((apt) => apt.status === "scheduled").length,
    cancelled: appointments.filter((apt) => apt.status === "cancelled").length,
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "scheduled":
        return "bg-primary/10 text-primary border-primary/20";
      case "completed":
        return "bg-green-100 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-800";
      case "in-progress":
        return "bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-300 dark:border-yellow-800";
      case "cancelled":
        return "bg-destructive/10 text-destructive border-destructive/20";
      default:
        return "bg-muted text-muted-foreground border-border";
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "scheduled":
        return <Clock className="w-4 h-4" />;
      case "completed":
        return <CheckCircle className="w-4 h-4" />;
      case "in-progress":
        return <Activity className="w-4 h-4" />;
      case "cancelled":
        return <XCircle className="w-4 h-4" />;
      default:
        return <AlertCircle className="w-4 h-4" />;
    }
  };

  const handleNidSearch = async () => {
    if (!nidSearchTerm.trim()) {
      alert("Please enter an NID to search.");
      return;
    }
    setSearchLoading(true);
    setSearchResult(null);
    try {
      const res = await fetch(`${API_URL}/api/doctor/patient/search?nid=${nidSearchTerm.trim()}`, {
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

  // Use mock data if no real data is available (for development)
  const displayDoctorInfo = doctorInfo || mockDoctorInfo;
  const displayAppointments =
    appointments.length > 0 ? appointments : mockAppointments;

  const formatDateTime = (dateString) => {
    return new Date(dateString).toLocaleString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const formatTime = (dateString) => {
    return new Date(dateString).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Filter appointments
  const filteredAppointments = displayAppointments.filter((appointment) => {
    const matchesSearch =
      !searchTerm ||
      appointment.patientId?.firstName
        ?.toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      appointment.patientId?.lastName
        ?.toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      appointment.notes?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      filterStatus === "all" || appointment.status === filterStatus;

    const matchesDate = (() => {
      if (filterDate === "all") return true;

      const today = new Date();
      const aptDate = new Date(appointment.scheduledTime);

      switch (filterDate) {
        case "today":
          return aptDate.toDateString() === today.toDateString();
        case "tomorrow":
          const tomorrow = new Date(today);
          tomorrow.setDate(today.getDate() + 1);
          return aptDate.toDateString() === tomorrow.toDateString();
        case "week":
          const weekFromNow = new Date(today);
          weekFromNow.setDate(today.getDate() + 7);
          return aptDate >= today && aptDate <= weekFromNow;
        default:
          return true;
      }
    })();

    return matchesSearch && matchesStatus && matchesDate;
  });

  // Add medicine to prescription form
  const addMedicine = () => {
    setPrescriptionForm((prev) => ({
      ...prev,
      medicines: [
        ...prev.medicines,
        { name: "", dosage: "", frequency: "", duration: "" },
      ],
    }));
  };

  // Remove medicine from prescription form
  const removeMedicine = (index) => {
    setPrescriptionForm((prev) => ({
      ...prev,
      medicines: prev.medicines.filter((_, i) => i !== index),
    }));
  };

  // Update medicine in prescription form
  const updateMedicine = (index, field, value) => {
    setPrescriptionForm((prev) => ({
      ...prev,
      medicines: prev.medicines.map((med, i) =>
        i === index ? { ...med, [field]: value } : med
      ),
    }));
  };

  // Handle edit profile form changes
  const handleEditProfileChange = (field, value) => {
    setEditProfileForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // Add a retry function
  useEffect(() => {
    if (activeTab === "patients") {
      fetchPatients();
    }
  }, [activeTab]);

  const filteredPatients = patients.filter((patient) =>
    `${patient.firstName} ${patient.lastName}` .toLowerCase().includes(patientSearchTerm.toLowerCase()) ||
    patient.email?.toLowerCase().includes(patientSearchTerm.toLowerCase())
  );

  const retryFetch = () => {
    setError(null);
    setLoading(true);
    fetchDoctorProfile();
    fetchAppointments();
  };

  // Check if user is authenticated
  const isAuthenticated = getJWTFromCookies() !== null;

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-white flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-bd-green mx-auto mb-4" />
          <p className="text-bd-green text-lg">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-white flex items-center justify-center">
        <div className="max-w-md mx-auto text-center">
          <div className="bg-red-50 border border-red-200 rounded-xl p-6">
            <AlertCircle className="w-12 h-12 text-red-600 mx-auto mb-4" />
            <h3 className="text-red-800 font-medium text-lg mb-2">
              Error Loading Dashboard
            </h3>
            <p className="text-red-700 text-sm mb-4">{error}</p>
            <Button
              onClick={retryFetch}
              className="bg-red-600 hover:bg-red-700"
            >
              Try Again
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Offline Banner */}
      {!isOnline && (
        <div className="bg-amber-500 text-white px-4 py-3 flex items-center justify-center gap-3 shadow-md">
          <WifiOff className="w-5 h-5 animate-pulse" />
          <span className="font-medium text-sm">
            📴 You are currently offline. Prescriptions will be saved locally and synced when you reconnect.
          </span>
          {pendingPrescriptions.length > 0 && (
            <span className="bg-white text-amber-700 px-2 py-0.5 rounded-full text-xs font-bold">
              {pendingPrescriptions.length} pending
            </span>
          )}
        </div>
      )}

      {/* Pending Sync Banner (shown when online but has pending items) */}
      {isOnline && pendingPrescriptions.length > 0 && (
        <div className="bg-blue-500 text-white px-4 py-3 flex items-center justify-center gap-3 shadow-md">
          <CloudUpload className="w-5 h-5" />
          <span className="font-medium text-sm">
            {isSyncing
              ? "⏳ Syncing offline prescriptions..."
              : `${pendingPrescriptions.length} prescription(s) pending sync.`}
          </span>
          {!isSyncing && (
            <button
              onClick={syncPendingPrescriptions}
              className="bg-white text-blue-600 px-3 py-1 rounded-lg text-xs font-bold hover:bg-blue-50 transition-colors"
            >
              Sync Now
            </button>
          )}
          {isSyncing && (
            <Loader2 className="w-4 h-4 animate-spin" />
          )}
        </div>
      )}

      <div className="p-6 max-w-7xl mx-auto space-y-6">
        {/* Doctor Info Header */}
        <Card className="border-border bg-card text-card-foreground">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <Avatar className="w-16 h-16">
                <AvatarImage
                  src={
                    displayDoctorInfo?.avatar ||
                    "https://images.pexels.com/photos/5215024/pexels-photo-5215024.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop"
                  }
                />
                <AvatarFallback className="bg-primary/10 text-primary text-lg font-semibold">
                  {displayDoctorInfo?.firstName && displayDoctorInfo?.lastName
                    ? `${displayDoctorInfo.firstName[0]}${displayDoctorInfo.lastName[0]}`
                    : "DR"}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <h1 className="text-2xl font-bold text-primary">
                  Dr. {displayDoctorInfo?.firstName}{" "}
                  {displayDoctorInfo?.lastName}
                </h1>
                <p className="text-muted-foreground font-medium">
                  {displayDoctorInfo?.speciality || "General Medicine"}
                </p>
                <div className="flex items-center gap-4 mt-2 text-sm text-bd-green">
                  <span className="flex items-center gap-1">
                    <User className="w-4 h-4" />
                    {displayDoctorInfo?._id || "N/A"}
                  </span>
                  {/* <span className="flex items-center gap-1">
                    <Phone className="w-4 h-4" />
                    {displayDoctorInfo?.phone || "N/A"}
                  </span> */}
                  <span className="flex items-center gap-1">
                    <Mail className="w-4 h-4" />
                    {displayDoctorInfo?.email || "N/A"}
                  </span>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm text-muted-foreground">Today's Date</p>
                <p className="text-lg font-semibold text-primary">
                  {new Date().toLocaleDateString("en-US", {
                    weekday: "long",
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </p>
              </div>
              <div className="flex gap-2">
                {/* Edit Profile Dialog */}
                <Dialog
                  open={isEditProfileDialogOpen}
                  onOpenChange={setIsEditProfileDialogOpen}
                >
                  <DialogTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      className="border-emerald-200 text-bd-green"
                      onClick={() => {
                        // Reset form with current data when opening
                        setEditProfileForm({
                          firstName: displayDoctorInfo?.firstName || "",
                          lastName: displayDoctorInfo?.lastName || "",
                          speciality: displayDoctorInfo?.speciality || "",
                          phone: displayDoctorInfo?.phone || "",
                          email: displayDoctorInfo?.email || "",
                        });
                      }}
                    >
                      <Edit className="w-4 h-4 mr-2" />
                      Edit Profile
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-md">
                    <DialogHeader>
                      <DialogTitle className="text-bd-green">
                      Edit Profile
                    </DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="firstName" className="text-bd-green">
                            First Name
                          </Label>
                          <Input
                            id="firstName"
                            value={editProfileForm.firstName}
                            onChange={(e) =>
                              handleEditProfileChange(
                                "firstName",
                                e.target.value
                              )
                            }
                            className="border-blue-200 mt-1"
                            placeholder="Enter first name"
                          />
                        </div>
                        <div>
                          <Label htmlFor="lastName" className="text-blue-700">
                            Last Name
                          </Label>
                          <Input
                            id="lastName"
                            value={editProfileForm.lastName}
                            onChange={(e) =>
                              handleEditProfileChange(
                                "lastName",
                                e.target.value
                              )
                            }
                            className="border-blue-200 mt-1"
                            placeholder="Enter last name"
                          />
                        </div>
                      </div>

                      <div>
                        <Label htmlFor="speciality" className="text-blue-700">
                          speciality
                        </Label>
                        <div className="relative mt-1">
                          <Stethoscope className="absolute left-3 top-1/2 transform -translate-y-1/2 text-blue-400 w-4 h-4" />
                          <Input
                            id="speciality"
                            value={editProfileForm.speciality}
                            onChange={(e) =>
                              handleEditProfileChange(
                                "speciality",
                                e.target.value
                              )
                            }
                            className="pl-10 border-emerald-200"
                            placeholder="Enter speciality"
                          />
                        </div>
                      </div>

                      {/* <div>
                        <Label htmlFor="phone" className="text-blue-700">
                          Phone Number
                        </Label>
                        <div className="relative mt-1">
                          <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-blue-400 w-4 h-4" />
                          <Input
                            id="phone"
                            value={editProfileForm.phone}
                            onChange={(e) =>
                              handleEditProfileChange("phone", e.target.value)
                            }
                            className="pl-10 border-blue-200"
                            placeholder="Enter phone number"
                          />
                        </div>
                      </div> */}

                      <div>
                        <Label htmlFor="email" className="text-blue-700">
                          Email Address
                        </Label>
                        <div className="relative mt-1">
                          <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-blue-400 w-4 h-4" />
                          <Input
                            id="email"
                            type="email"
                            value={editProfileForm.email}
                            onChange={(e) =>
                              handleEditProfileChange("email", e.target.value)
                            }
                            className="pl-10 border-blue-200"
                            placeholder="Enter email address"
                          />
                        </div>
                      </div>

                      <div className="flex gap-2 pt-4">
                        <Button
                          variant="outline"
                          className="flex-1 border-blue-200 text-blue-600 bg-transparent"
                          onClick={() => setIsEditProfileDialogOpen(false)}
                          disabled={profileUpdateLoading}
                        >
                          Cancel
                        </Button>
                        <Button
                          className="flex-1 bg-bd-green hover:bg-bd-green-dark"
                          onClick={updateDoctorProfile}
                          disabled={profileUpdateLoading}
                        >
                          {profileUpdateLoading ? (
                            <>
                              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                              Updating...
                            </>
                          ) : (
                            "Update Profile"
                          )}
                        </Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>

                <Button
                  onClick={retryFetch}
                  variant="outline"
                  size="sm"
                  className="border-emerald-200 text-bd-green"
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Refresh
                </Button>
                <Button
                  onClick={logout}
                  variant="outline"
                  size="sm"
                  className="border-red-200 text-red-600"
                >
                  <XCircle className="w-4 h-4 mr-2" />
                  Log Out
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>



        {/* Tab Navigation */}
        <div className="flex gap-4 border-b border-gray-200">
          <button
            onClick={() => setActiveTab("overview")}
            className={`pb-2 px-4 font-medium transition-colors ${
              activeTab === "overview"
                ? "border-b-2 border-bd-green text-bd-green"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            Overview
          </button>
          <button
            onClick={() => setActiveTab("patients")}
            className={`pb-2 px-4 font-medium transition-colors ${
              activeTab === "patients"
                ? "border-b-2 border-bd-green text-bd-green"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
             All Patients
          </button>
          <button
            onClick={() => setActiveTab("search")}
            className={`pb-2 px-4 font-medium transition-colors flex items-center gap-1 ${
              activeTab === "search"
                ? "border-b-2 border-bd-green text-bd-green"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            <Search className="w-4 h-4" /> Search Patient
          </button>
          <button
            onClick={() => window.location.href = '/scan'}
            className="pb-2 px-4 font-medium transition-colors text-gray-500 hover:text-bd-green flex items-center gap-1"
          >
            <QrCode className="w-4 h-4" /> Scan QR
          </button>
        </div>

        {activeTab === "overview" && (
          <>
            {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="border-border bg-card text-card-foreground">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground font-medium">
                    Today's Appointments
                  </p>
                  <p className="text-2xl font-bold text-primary">
                    {stats.totalToday}
                  </p>
                </div>
                <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                  <Calendar className="w-5 h-5 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-green-200">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-green-600 font-medium">
                    Completed
                  </p>
                  <p className="text-2xl font-bold text-green-700">
                    {stats.completed}
                  </p>
                </div>
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-yellow-200">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-yellow-600 font-medium">
                    Scheduled
                  </p>
                  <p className="text-2xl font-bold text-yellow-700">
                    {stats.scheduled}
                  </p>
                </div>
                <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
                  <Clock className="w-5 h-5 text-yellow-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-red-200">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-red-600 font-medium">Cancelled</p>
                  <p className="text-2xl font-bold text-red-700">
                    {stats.cancelled}
                  </p>
                </div>
                <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                  <XCircle className="w-5 h-5 text-red-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters and Search */}
        <Card className="border-blue-200">
          <CardContent className="p-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-blue-400 w-4 h-4" />
                  <Input
                    placeholder="Search appointments by patient name or notes..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 border-blue-200 focus:border-blue-400"
                  />
                </div>
              </div>
              <Select value={filterDate} onValueChange={setFilterDate}>
                <SelectTrigger className="w-full md:w-48 border-blue-200">
                  <SelectValue placeholder="Filter by Date" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Dates</SelectItem>
                  <SelectItem value="today">Today</SelectItem>
                  <SelectItem value="tomorrow">Tomorrow</SelectItem>
                  <SelectItem value="week">This Week</SelectItem>
                </SelectContent>
              </Select>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-full md:w-48 border-blue-200">
                  <SelectValue placeholder="Filter by Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="scheduled">Scheduled</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Appointments List */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-primary">Appointments</h2>

          {filteredAppointments.map((appointment) => (
            <Card
              key={appointment._id}
              className="border-border bg-card hover:shadow-lg transition-shadow"
            >
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-4">
                    <Avatar className="w-12 h-12">
                      <AvatarImage
                        src={
                          appointment.patientId?.avatar ||
                          "https://images.pexels.com/photos/5452201/pexels-photo-5452201.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop"
                        }
                      />
                      <AvatarFallback className="bg-blue-100 text-blue-600">
                        {appointment.patientId?.firstName &&
                        appointment.patientId?.lastName
                          ? `${appointment.patientId.firstName[0]}${appointment.patientId.lastName[0]}`
                          : "P"}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <h3 className="font-semibold text-blue-900">
                        {appointment.patientId?.firstName}{" "}
                        {appointment.patientId?.lastName}
                      </h3>
                      <p className="text-sm text-blue-600">
                        {appointment.patientId?.age}y,{" "}
                        {appointment.patientId?.gender} •{" "}
                        {appointment.patientId?._id}
                      </p>
                    </div>
                  </div>
                  <Badge
                    className={`${getStatusColor(
                      appointment.status
                    )} flex items-center gap-1 border`}
                  >
                    {getStatusIcon(appointment.status)}
                    {appointment.status.charAt(0).toUpperCase() +
                      appointment.status.slice(1)}
                  </Badge>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
                  <div className="flex items-center gap-2 text-sm text-blue-700">
                    <Calendar className="w-4 h-4" />
                    <span>{formatDate(appointment.scheduledTime)}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-blue-700">
                    <Clock className="w-4 h-4" />
                    <span>{formatTime(appointment.scheduledTime)}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-blue-700">
                    <Phone className="w-4 h-4" />
                    <span>{appointment.patientId?.email || "N/A"}</span>
                  </div>
                </div>

                {appointment.notes && (
                  <div className="bg-muted p-3 rounded-lg mb-4">
                    <p className="text-sm text-primary">
                      <strong>Notes:</strong> {appointment.notes}
                    </p>
                  </div>
                )}

                {appointment.prescription && (
                  <div className="bg-green-50 p-3 rounded-lg mb-4">
                    <p className="text-sm text-green-900">
                      <strong>Prescription:</strong>{" "}
                      {appointment.prescription.instructions}
                    </p>
                    {appointment.prescription.medicines &&
                      appointment.prescription.medicines.length > 0 && (
                        <div className="mt-2">
                          <p className="text-xs text-green-700 font-medium">
                            Medicines:
                          </p>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {appointment.prescription.medicines.map(
                              (medicine, idx) => (
                                <span
                                  key={idx}
                                  className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded"
                                >
                                  {medicine.name} - {medicine.dosage}
                                </span>
                              )
                            )}
                          </div>
                        </div>
                      )}
                  </div>
                )}

                <div className="flex flex-wrap gap-2">
                  <Dialog
                    open={isDetailsDialogOpen}
                    onOpenChange={setIsDetailsDialogOpen}
                  >
                    <DialogTrigger asChild>
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-blue-200 text-blue-600 hover:bg-blue-50 bg-transparent"
                        onClick={() => {
                          setSelectedAppointment(appointment);
                          fetchAppointmentDetails(appointment._id);
                        }}
                      >
                        <Eye className="w-3 h-3 mr-1" />
                        View Details
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl">
                      <DialogHeader>
                        <DialogTitle className="text-blue-900">
                          Appointment Details -{" "}
                          {selectedAppointment?.patientId?.firstName}{" "}
                          {selectedAppointment?.patientId?.lastName}
                        </DialogTitle>
                      </DialogHeader>
                      {selectedAppointment && (
                        <div className="space-y-4">
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <Label className="text-blue-700">
                                Patient Information
                              </Label>
                              <div className="bg-blue-50 p-3 rounded-lg mt-1">
                                <p className="font-medium">
                                  {selectedAppointment.patientId?.firstName}{" "}
                                  {selectedAppointment.patientId?.lastName}
                                </p>
                                <p className="text-sm text-blue-700">
                                  {selectedAppointment.patientId?.age}y,{" "}
                                  {selectedAppointment.patientId?.gender}
                                </p>
                                <p className="text-sm text-blue-700">
                                  {selectedAppointment.patientId?.email}
                                </p>
                              </div>
                            </div>
                            <div>
                              <Label className="text-blue-700">
                                Appointment Info
                              </Label>
                              <div className="bg-blue-50 p-3 rounded-lg mt-1">
                                <p className="text-sm">
                                  {formatDate(
                                    selectedAppointment.scheduledTime
                                  )}
                                </p>
                                <p className="text-sm">
                                  {formatTime(
                                    selectedAppointment.scheduledTime
                                  )}
                                </p>
                                <p className="text-sm">
                                  Status: {selectedAppointment.status}
                                </p>
                              </div>
                            </div>
                          </div>

                          <div>
                            <Label className="text-blue-700">Notes</Label>
                            <div className="bg-blue-50 p-3 rounded-lg mt-1">
                              <p className="text-sm">
                                {selectedAppointment.notes ||
                                  "No notes provided"}
                              </p>
                            </div>
                          </div>

                          {selectedAppointment.prescription && (
                            <div>
                              <Label className="text-blue-700">
                                Prescription
                              </Label>
                              <div className="bg-green-50 p-3 rounded-lg mt-1">
                                <p className="text-sm">
                                  {
                                    selectedAppointment.prescription
                                      .instructions
                                  }
                                </p>
                                {selectedAppointment.prescription.medicines && (
                                  <div className="mt-2">
                                    <p className="text-xs font-medium">
                                      Medicines:
                                    </p>
                                    {selectedAppointment.prescription.medicines.map(
                                      (med, idx) => (
                                        <p key={idx} className="text-xs">
                                          {med.name} - {med.dosage} -{" "}
                                          {med.frequency} - {med.duration}
                                        </p>
                                      )
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>
                          )}

                          <div className="flex gap-2">
                            <Button
                              variant="outline"
                              className="flex-1 border-blue-200 text-blue-600 bg-transparent"
                              onClick={() => setIsDetailsDialogOpen(false)}
                            >
                              Close
                            </Button>
                          </div>
                        </div>
                      )}
                    </DialogContent>
                  </Dialog>

                  {appointment.status === "scheduled" && (
                    <Dialog
                      open={isPrescriptionDialogOpen}
                      onOpenChange={setIsPrescriptionDialogOpen}
                    >
                      <DialogTrigger asChild>
                        <Button
                          size="sm"
                          className="bg-green-600 hover:bg-green-700"
                          onClick={() => setSelectedAppointment(appointment)}
                        >
                          <Plus className="w-3 h-3 mr-1" />
                          Add Prescription
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-3xl">
                        <DialogHeader>
                          <DialogTitle className="text-blue-900">
                            Add Prescription -{" "}
                            {selectedAppointment?.patientId?.firstName}{" "}
                            {selectedAppointment?.patientId?.lastName}
                          </DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div>
                            <Label className="text-blue-700">Medicines</Label>
                            <div className="space-y-3 mt-2">
                              {prescriptionForm.medicines.map(
                                (medicine, index) => (
                                  <div
                                    key={index}
                                    className="grid grid-cols-4 gap-2 p-3 bg-blue-50 rounded-lg"
                                  >
                                    <Input
                                      placeholder="Medicine name"
                                      value={medicine.name}
                                      onChange={(e) =>
                                        updateMedicine(
                                          index,
                                          "name",
                                          e.target.value
                                        )
                                      }
                                    />
                                    <Input
                                      placeholder="Dosage"
                                      value={medicine.dosage}
                                      onChange={(e) =>
                                        updateMedicine(
                                          index,
                                          "dosage",
                                          e.target.value
                                        )
                                      }
                                    />
                                    <Input
                                      placeholder="Frequency"
                                      value={medicine.frequency}
                                      onChange={(e) =>
                                        updateMedicine(
                                          index,
                                          "frequency",
                                          e.target.value
                                        )
                                      }
                                    />
                                    <div className="flex gap-1">
                                      <Input
                                        placeholder="Duration"
                                        value={medicine.duration}
                                        onChange={(e) =>
                                          updateMedicine(
                                            index,
                                            "duration",
                                            e.target.value
                                          )
                                        }
                                      />
                                      {prescriptionForm.medicines.length >
                                        1 && (
                                        <Button
                                          type="button"
                                          variant="outline"
                                          size="sm"
                                          onClick={() => removeMedicine(index)}
                                          className="text-red-600"
                                        >
                                          ×
                                        </Button>
                                      )}
                                    </div>
                                  </div>
                                )
                              )}
                              <Button
                                type="button"
                                variant="outline"
                                onClick={addMedicine}
                                className="w-full border-blue-200 text-blue-600"
                              >
                                <Plus className="w-4 h-4 mr-2" />
                                Add Medicine
                              </Button>
                            </div>
                          </div>

                          <div>
                            <Label
                              htmlFor="instructions"
                              className="text-blue-700"
                            >
                              Instructions
                            </Label>
                            <Textarea
                              id="instructions"
                              placeholder="Enter prescription instructions..."
                              value={prescriptionForm.instructions}
                              onChange={(e) =>
                                setPrescriptionForm((prev) => ({
                                  ...prev,
                                  instructions: e.target.value,
                                }))
                              }
                              className="border-blue-200 mt-1"
                              rows={3}
                            />
                          </div>

                          <div className="flex gap-2">
                            <Button
                              variant="outline"
                              className="flex-1 border-blue-200 text-blue-600 bg-transparent"
                              onClick={() => {
                                setIsPrescriptionDialogOpen(false);
                                setPrescriptionForm({
                                  medicines: [
                                    {
                                      name: "",
                                      dosage: "",
                                      frequency: "",
                                      duration: "",
                                    },
                                  ],
                                  instructions: "",
                                });
                              }}
                              disabled={actionLoading}
                            >
                              Cancel
                            </Button>
                            <Button
                              className={`flex-1 ${!isOnline ? "bg-amber-600 hover:bg-amber-700" : "bg-blue-600 hover:bg-blue-700"}`}
                              onClick={() =>
                                addPrescription(selectedAppointment._id)
                              }
                              disabled={actionLoading}
                            >
                              {actionLoading ? (
                                <>
                                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                  Adding...
                                </>
                              ) : !isOnline ? (
                                <>
                                  <WifiOff className="w-4 h-4 mr-2" />
                                  Save Offline
                                </>
                              ) : (
                                "Add Prescription"
                              )}
                            </Button>
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredAppointments.length === 0 && (
          <Card className="border-blue-200">
            <CardContent className="p-8 text-center">
              <Calendar className="w-12 h-12 text-blue-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-blue-900 mb-2">
                No appointments found
              </h3>
              <p className="text-blue-600">
                Try adjusting your search or filter criteria.
              </p>
            </CardContent>
          </Card>
        )}
          </>
        )}
        
        {activeTab === "patients" && (
          /* Patients Tab Content */
          <div className="space-y-6">
            <Card className="border-blue-200">
              <CardContent className="p-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-blue-400 w-4 h-4" />
                  <Input
                    placeholder="Search patients by name or email..."
                    value={patientSearchTerm}
                    onChange={(e) => setPatientSearchTerm(e.target.value)}
                    className="pl-10 border-blue-200 focus:border-blue-400"
                  />
                </div>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredPatients.map((patient) => (
                <Card key={patient._id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex flex-col items-center text-center space-y-4">
                      {/* Removed Avatar Image as requested */}
                      <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 text-xl font-bold mb-2">
                        {patient.firstName?.[0]}{patient.lastName?.[0]}
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg text-blue-900">
                          {patient.firstName} {patient.lastName}
                        </h3>
                        <p className="text-sm text-muted-foreground">{patient.email}</p>
                      </div>
                      <div className="grid grid-cols-2 gap-4 w-full text-sm mt-2">
                         <div className="bg-blue-50 p-2 rounded-lg text-blue-700">
                           <span className="block text-xs text-blue-400 uppercase">Age</span>
                           <span className="font-medium">{patient.age || 'N/A'}</span>
                         </div>
                         <div className="bg-blue-50 p-2 rounded-lg text-blue-700">
                            <span className="block text-xs text-blue-400 uppercase">Gender</span>
                           <span className="font-medium capitalize">{patient.gender || 'N/A'}</span>
                         </div>
                      </div>
                      <Button
                        onClick={() => fetchPatientDetails(patient._id)}
                        className="w-full bg-blue-600 hover:bg-blue-700 mt-2"
                      >
                        <FileText className="w-4 h-4 mr-2" />
                        View History
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Patient History Modal */}
            <Dialog open={showPatientHistoryModal} onOpenChange={setShowPatientHistoryModal}>
              <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="text-2xl font-bold text-blue-900 flex items-center gap-2">
                    <Activity className="w-6 h-6" />
                    Medical History
                  </DialogTitle>
                </DialogHeader>
                
                {selectedPatientDetails && (
                  <div className="space-y-6">
                    {/* Patient Header */}
                    <div className="flex items-center gap-4 bg-blue-50 p-4 rounded-xl">
                      <Avatar className="w-16 h-16">
                        <AvatarImage src={selectedPatientDetails.patient?.avatar} />
                        <AvatarFallback className="bg-white text-blue-600 text-xl font-bold">
                          {selectedPatientDetails.patient?.firstName?.[0]}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <h2 className="text-xl font-semibold text-blue-900">
                          {selectedPatientDetails.patient?.firstName} {selectedPatientDetails.patient?.lastName}
                        </h2>
                        <div className="flex gap-4 text-sm text-blue-700 mt-1">
                           <span>Age: {selectedPatientDetails.patient?.age}</span>
                           <span>Gender: {selectedPatientDetails.patient?.gender}</span>
                           <span>Phone: {selectedPatientDetails.patient?.phone || 'N/A'}</span>
                        </div>
                      </div>
                    </div>

                    {/* Appointment History */}
                    <div>
                      <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                        <History className="w-5 h-5" /> Past Appointments
                      </h3>
                      <div className="space-y-3">
                        {selectedPatientDetails.appointmentHistory?.length > 0 ? (
                          selectedPatientDetails.appointmentHistory.map((appt) => (
                            <Card key={appt._id} className="border-l-4 border-l-blue-500">
                              <CardContent className="p-4">
                                <div className="flex justify-between items-start mb-2">
                                  <div>
                                    <p className="font-semibold text-gray-900">
                                      Dr. {appt.doctorId?.firstName} {appt.doctorId?.lastName}
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                      {appt.doctorId?.speciality}
                                    </p>
                                  </div>
                                  <Badge variant="outline" className={getStatusColor(appt.status)}>
                                    {appt.status}
                                  </Badge>
                                </div>
                                <div className="grid grid-cols-2 gap-4 text-sm text-gray-600 mb-3">
                                  <div className="flex items-center gap-2">
                                    <Calendar className="w-4 h-4" />
                                    {formatDate(appt.scheduledTime)}
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <Clock className="w-4 h-4" />
                                    {formatTime(appt.scheduledTime)}
                                  </div>
                                </div>
                                {appt.notes && (
                                   <div className="bg-gray-50 p-2 rounded text-sm mb-2">
                                     <span className="font-medium">Notes:</span> {appt.notes}
                                   </div>
                                )}
                                {appt.prescription && (
                                  <div className="bg-green-50 p-3 rounded-lg text-sm">
                                    <p className="font-medium text-green-900 mb-1">Prescription:</p>
                                    <p className="text-green-800 mb-2">{appt.prescription.instructions}</p>
                                    <div className="flex flex-wrap gap-1">
                                      {appt.prescription.medicines?.map((med, i) => (
                                        <Badge key={i} variant="secondary" className="bg-green-200 text-green-800 hover:bg-green-300">
                                          {med.name}
                                        </Badge>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </CardContent>
                            </Card>
                          ))
                        ) : (
                          <div className="text-center py-8 text-gray-500 bg-gray-50 rounded-lg">
                            No medical history found.
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </DialogContent>
            </Dialog>
          </div>
        )}

        {activeTab === "search" && (
          <div className="space-y-6 max-w-3xl mx-auto">
            <Card className="border-bd-green/20">
              <CardContent className="p-6">
                <h2 className="text-xl font-bold text-bd-green mb-4">Search Patient by NID</h2>
                <div className="flex gap-4">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <Input
                      placeholder="Enter 10-17 digit NID number..."
                      value={nidSearchTerm}
                      onChange={(e) => setNidSearchTerm(e.target.value)}
                      className="pl-10 py-6 text-lg border-emerald-200 focus:border-bd-green"
                      onKeyDown={(e) => e.key === 'Enter' && handleNidSearch()}
                    />
                  </div>
                  <Button 
                    onClick={handleNidSearch} 
                    disabled={searchLoading}
                    className="py-6 px-8 bg-bd-green hover:bg-bd-green-dark text-white font-semibold text-lg"
                  >
                    {searchLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Search"}
                  </Button>
                </div>
              </CardContent>
            </Card>

            {searchResult && (
              <Card className="border-bd-green/20 shadow-md">
                <CardContent className="p-8">
                  <div className="flex justify-between items-start mb-6 border-b border-gray-100 pb-6">
                    <div className="flex gap-6 items-center">
                      <Avatar className="w-20 h-20 border-2 border-bd-green">
                        <AvatarFallback className="bg-emerald-50 text-bd-green text-2xl font-bold">
                          {searchResult.firstName?.[0]}{searchResult.lastName?.[0]}
                        </AvatarFallback>
                      </Avatar>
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
                    <Badge className="bg-bd-green hover:bg-bd-green text-white text-sm px-4 py-1">
                      Verified Patient
                    </Badge>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div className="bg-red-50 rounded-xl p-4 border border-red-100">
                        <span className="text-sm font-semibold text-red-800 uppercase tracking-wider">Blood Group</span>
                        <p className="text-2xl font-bold text-red-600 mt-1">{searchResult.bloodGroup || 'Unknown'}</p>
                      </div>
                      
                      <div className="bg-amber-50 rounded-xl p-4 border border-amber-100">
                        <span className="text-sm font-semibold text-amber-800 uppercase tracking-wider">Major Diseases</span>
                        {searchResult.diseases?.length > 0 ? (
                          <div className="flex flex-wrap gap-1 mt-2">
                            {searchResult.diseases.map((d, i) => (
                              <span key={i} className="px-2 py-1 bg-amber-100 text-amber-800 text-xs rounded-full font-semibold">{d}</span>
                            ))}
                          </div>
                        ) : (
                          <p className="font-medium text-amber-900 mt-1">None reported</p>
                        )}
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div className="bg-blue-50 rounded-xl p-4 border border-blue-100">
                        <span className="text-sm font-semibold text-blue-800 uppercase tracking-wider">Critical Medications</span>
                        <p className="font-medium text-blue-900 mt-1">
                          {searchResult.criticalMeds?.length > 0 ? searchResult.criticalMeds.join(", ") : "None reported"}
                        </p>
                      </div>

                      <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-100">
                        <span className="text-sm font-semibold text-emerald-800 uppercase tracking-wider">Emergency Contact</span>
                        <p className="font-medium text-emerald-900 mt-1 flex items-center gap-2">
                          <Phone className="w-4 h-4" /> {searchResult.emergencyPhone || "Not provided"}
                        </p>
                      </div>
                    </div>
                  </div>

                  {searchResult.pastHistory && (
                    <div className="mt-6 bg-gray-50 rounded-xl p-5 border border-gray-200">
                      <span className="text-sm font-semibold text-gray-700 uppercase tracking-wider flex items-center gap-2 mb-2">
                        <History className="w-4 h-4" /> Past Medical History
                      </span>
                      <p className="text-gray-800">{searchResult.pastHistory}</p>
                    </div>
                  )}

                  <div className="mt-8 flex gap-4">
                    <Button 
                      className="flex-1 bg-bd-green hover:bg-bd-green-dark text-white"
                      onClick={() => {
                        fetchPatientDetails(searchResult._id);
                        setShowPatientHistoryModal(true);
                      }}
                    >
                      <FileText className="w-4 h-4 mr-2" /> View Full History
                    </Button>
                    <Button 
                      variant="outline" 
                      className="flex-1 border-bd-green text-bd-green hover:bg-emerald-50"
                      onClick={() => window.location.href = '/appointment'}
                    >
                      <Calendar className="w-4 h-4 mr-2" /> Schedule Appointment
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

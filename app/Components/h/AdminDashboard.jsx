"use client";
import React, { useState, useEffect } from "react";
import {
  Bed,
  Pill,
  ClipboardList,
  Users,
  Plus,
  Edit3,
  Check,
  X,
  AlertCircle,
  Calendar,
  DollarSign,
  Package,
  Activity,
  Search,
  Filter,
  Eye,
  UserCheck,
  LogOut,
  CheckCircle,
  Wifi,
  WifiOff,
  Loader,
} from "lucide-react";
import { vi } from "date-fns/locale";
import { useRouter } from "next/navigation";
import ActiveAlertsTab from "../AlertZone/ActiveAlertsTab";

// API Configuration
const API_BASE_URL = `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"}/api/admin`;

// Check if backend is available
const checkBackendConnection = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/beds`);
    return response.ok;
  } catch (error) {
    return false;
  }
};

const createAuthHeaders = () => {
  let token = "";
  if (typeof document !== "undefined") {
    const tokenMatch = document.cookie.split("; ").find((row) => row.startsWith("jwt="));
    token = tokenMatch ? tokenMatch.split("=")[1] : localStorage.getItem("token") || "";
  }
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `jwt ${token}` } : {}),
  };
};

const api = {
  // Bed management
  getBeds: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/beds`, { headers: createAuthHeaders() });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      return data.beds || [];
    } catch (error) {
      console.error("Error fetching beds:", error);
      // Return mock data if backend is not available
      return [
        {
          _id: "1",
          bedNumber: "B001",
          status: "available",
          previousPatients: [],
        },
        {
          _id: "2",
          bedNumber: "B002",
          status: "occupied",
          currentPatient: {
            patientId: {
              _id: "p1",
              name: "John Doe",
              email: "john@example.com",
            },
            assignedAt: "2024-01-15T10:30:00Z",
            notes: "Post-surgery recovery",
          },
          previousPatients: [],
        },
        {
          _id: "3",
          bedNumber: "B003",
          status: "requested",
          currentPatient: {
            patientId: {
              _id: "p2",
              name: "Jane Smith",
              email: "jane@example.com",
            },
            assignedAt: "2024-01-16T14:20:00Z",
            notes: "Emergency admission required",
          },
          previousPatients: [],
        },
      ];
    }
  },

  getBedRequests: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/beds/request`, { headers: createAuthHeaders() });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      return data.requestedBeds || [];
    } catch (error) {
      console.error("Error fetching bed requests:", error);
      // Return mock data if backend is not available
      return [
        {
          _id: "3",
          bedNumber: "B003",
          status: "requested",
          currentPatient: {
            patientId: {
              _id: "p2",
              name: "Jane Smith",
              email: "jane@example.com",
            },
            assignedAt: "2024-01-16T14:20:00Z",
            notes: "Emergency admission required",
          },
          previousPatients: [],
        },
      ];
    }
  },

  allocateBed: async (bedData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/beds/allocate`, {
        method: "POST",
        headers: createAuthHeaders(),
        body: JSON.stringify(bedData),
      });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      return data;
    } catch (error) {
      console.error("Error allocating bed:", error);
      // Return mock success response
      return { success: true, message: "Bed allocated successfully (mock)" };
    }
  },

  dischargeBed: async (bedNumber) => {
    try {
      const response = await fetch(`${API_BASE_URL}/beds/discharge`, {
        method: "PUT",
        headers: createAuthHeaders(),
        body: JSON.stringify({ bedNumber }),
      });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      return data;
    } catch (error) {
      console.error("Error discharging bed:", error);
      // Return mock success response
      return { success: true, message: "Bed discharged successfully (mock)" };
    }
  },

  // Medicine management
  getMedicines: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/medicine`, { headers: createAuthHeaders() });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      return data.medicines || [];
    } catch (error) {
      console.error("Error fetching medicines:", error);
      // Return mock data if backend is not available
      return [
        {
          _id: "1",
          name: "Paracetamol",
          expiryDate: "2024-12-31",
          quantity: 500,
          unitPrice: 2.5,
        },
        {
          _id: "2",
          name: "Amoxicillin",
          expiryDate: "2024-06-30",
          quantity: 150,
          unitPrice: 15.0,
        },
        {
          _id: "3",
          name: "Aspirin",
          expiryDate: "2024-03-15",
          quantity: 25,
          unitPrice: 3.0,
        },
      ];
    }
  },

  addMedicine: async (medicineData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/medicine`, {
        method: "POST",
        headers: createAuthHeaders(),
        body: JSON.stringify(medicineData),
      });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      return data;
    } catch (error) {
      console.error("Error adding medicine:", error);
      // Return mock success response
      return { success: true, message: "Medicine added successfully (mock)" };
    }
  },

  updateMedicine: async (medicineId, medicineData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/medicine/${medicineId}`, {
        method: "PUT",
        headers: createAuthHeaders(),
        body: JSON.stringify(medicineData),
      });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      return data;
    } catch (error) {
      console.error("Error updating medicine:", error);
      // Return mock success response
      return { success: true, message: "Medicine updated successfully (mock)" };
    }
  },

  // Order management
  getOrders: async (status = "") => {
    try {
      const url = status
        ? `${API_BASE_URL}/orders?status=${status}`
        : `${API_BASE_URL}/orders`;
      const response = await fetch(url, { headers: createAuthHeaders() });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      return data.orders || [];
    } catch (error) {
      console.error("Error fetching orders:", error);
      // Return mock data if backend is not available
      return [
        {
          _id: "1",
          patientId: {
            _id: "p1",
            firstName: "John",
            lastName: "Doe",
            email: "john@example.com",
          },
          status: "pending",
          orderDate: "2024-01-16T09:00:00Z",
          items: [
            { medicineName: "Paracetamol", quantity: 20, unitPrice: 2.5 },
          ],
          totalAmount: 50.0,
        },
        {
          _id: "2",
          patientId: {
            _id: "p2",
            firstName: "Jane",
            lastName: "Smith",
            email: "jane@example.com",
          },
          status: "completed",
          orderDate: "2024-01-15T14:30:00Z",
          items: [
            { medicineName: "Amoxicillin", quantity: 10, unitPrice: 15.0 },
          ],
          totalAmount: 150.0,
        },
      ];
    }
  },

  getOrderById: async (orderId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/orders/${orderId}`, { headers: createAuthHeaders() });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      return data.order;
    } catch (error) {
      console.error("Error fetching order:", error);
      // Return mock data
      return {
        _id: orderId,
        patientId: {
          _id: "p1",
          firstName: "Mock",
          lastName: "Patient",
          email: "mock@example.com",
        },
        status: "pending",
        orderDate: new Date().toISOString(),
        items: [],
        totalAmount: 0,
      };
    }
  },

  // Reject bed request
  rejectBedRequest: async (bedNumber) => {
    try {
      const response = await fetch(`${API_BASE_URL}/beds/deny`, {
        method: "PUT",
        headers: createAuthHeaders(),
        body: JSON.stringify({ bedNumber }),
      });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      return data;
    } catch (error) {
      console.error("Error rejecting bed request:", error);
      // Return mock success response
      return {
        success: true,
        message: "Bed request rejected successfully (mock)",
      };
    }
  },

  // User Approval APIs
  getPendingDoctors: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/pending-doctors`, {
        headers: createAuthHeaders(),
      });
      if (!response.ok) throw new Error("Failed to fetch pending doctors");
      const data = await response.json();
      return data.doctors || [];
    } catch (error) {
      console.error(error);
      return [];
    }
  },

  getPendingPharmacists: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/pending-pharmacists`, {
        headers: createAuthHeaders(),
      });
      if (!response.ok) throw new Error("Failed to fetch pending pharmacists");
      const data = await response.json();
      return data.pharmacists || [];
    } catch (error) {
      console.error(error);
      return [];
    }
  },

  approveUser: async (id, role) => {
    try {
      const response = await fetch(`${API_BASE_URL}/approve/${id}`, {
        method: "PATCH",
        headers: createAuthHeaders(),
        body: JSON.stringify({ role }),
      });
      return await response.json();
    } catch (error) {
      console.error(error);
      return { success: false, message: "Error approving user" };
    }
  },

  rejectUser: async (id, role, reason = "Rejected by Admin") => {
    try {
      const response = await fetch(`${API_BASE_URL}/reject/${id}`, {
        method: "PATCH",
        headers: createAuthHeaders(),
        body: JSON.stringify({ role, reason }),
      });
      return await response.json();
    } catch (error) {
      console.error(error);
      return { success: false, message: "Error rejecting user" };
    }
  },
};

// Utility Components
const StatCard = ({ title, value, icon, color }) => (
  <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-gray-600">{title}</p>
        <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
      </div>
      <div className={`p-3 rounded-lg ${color}`}>{icon}</div>
    </div>
  </div>
);

const TabButton = ({ active, onClick, children }) => (
  <button
    onClick={onClick}
    className={`px-6 py-3 font-medium text-sm rounded-lg transition-all ${
      active
        ? "bg-bd-green text-white shadow-md"
        : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
    }`}
  >
    {children}
  </button>
);

const Modal = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl max-w-md w-full p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold text-gray-900">{title}</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};

// Main App Component
function AdminDashboard() {
  const router = useRouter();

  const handleLogout = () => {
    console.log(router);
    // Perform any logout logic, such as clearing cookies, local storage, or session storage
    localStorage.removeItem("userToken");
    sessionStorage.removeItem("userToken");

    // Redirect to home page
    router.push("/");
  };
  const [activeTab, setActiveTab] = useState("dashboard");
  const [beds, setBeds] = useState([]);
  const [bedRequests, setBedRequests] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [orders, setOrders] = useState([]);
  const [pendingDoctors, setPendingDoctors] = useState([]);
  const [pendingPharmacists, setPendingPharmacists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Bed management states
  const [showAllocateModal, setShowAllocateModal] = useState(false);
  const [selectedBed, setSelectedBed] = useState(null);
  const [allocationData, setAllocationData] = useState({
    patientId: "",
    bedNumber: "",
    notes: "",
  });

  // Medicine management states
  const [showAddMedicineModal, setShowAddMedicineModal] = useState(false);
  const [showEditMedicineModal, setShowEditMedicineModal] = useState(false);
  const [showViewBedModal, setShowViewBedModal] = useState(false);
  const [showViewOrderModal, setShowViewOrderModal] = useState(false);
  const [selectedMedicine, setSelectedMedicine] = useState(null);
  const [viewingBed, setViewingBed] = useState(null);
  const [viewingOrder, setViewingOrder] = useState(null);
  const [medicineData, setMedicineData] = useState({
    name: "",
    expiryDate: "",
    quantity: 0,
    unitPrice: 0,
  });

  // Order management states
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");

  // Fetch all data
  const fetchDashboardData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [bedsData, requestsData, medicinesData, ordersData, docsData, pharmsData] =
        await Promise.all([
          api.getBeds(),
          api.getBedRequests(),
          api.getMedicines(),
          api.getOrders(),
          api.getPendingDoctors(),
          api.getPendingPharmacists(),
        ]);
      setBeds(bedsData);
      setBedRequests(requestsData);
      setMedicines(medicinesData);
      setOrders(ordersData);
      setPendingDoctors(docsData);
      setPendingPharmacists(pharmsData);
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
      setError("Failed to load dashboard data. Using mock data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Bed management functions
  const handleAllocateBed = async () => {
    if (!allocationData.patientId || !allocationData.bedNumber) {
      alert("Please fill in all required fields");
      return;
    }

    try {
      setLoading(true);
      const result = await api.allocateBed(allocationData);
      if (result.success) {
        setShowAllocateModal(false);
        setAllocationData({ patientId: "", bedNumber: "", notes: "" });
        setSelectedBed(null);
        await fetchDashboardData();
        alert("Bed allocated successfully!");
      } else {
        alert("Failed to allocate bed. Please try again.");
      }
    } catch (error) {
      alert("Error allocating bed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleDischargeBed = async (bedNumber) => {
    if (!confirm("Are you sure you want to discharge this bed?")) return;

    try {
      setLoading(true);
      const result = await api.dischargeBed(bedNumber);
      if (result.success) {
        await fetchDashboardData();
        alert("Bed discharged successfully!");
      } else {
        alert("Failed to discharge bed. Please try again.");
      }
    } catch (error) {
      alert("Error discharging bed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleApproveRequest = (request) => {
    setSelectedBed(request);
    setAllocationData({
      patientId: request.currentPatient?.patientId?._id || "",
      bedNumber: request.bedNumber,
      notes: request.currentPatient?.notes || "",
    });
    setShowAllocateModal(true);
  };

  const handleRejectRequest = async (bedId) => {
    if (!confirm("Are you sure you want to reject this bed request?")) return;

    try {
      setLoading(true);
      const result = await api.rejectBedRequest(bedId);
      if (result.success) {
        await fetchDashboardData();
        alert("Bed request rejected successfully!");
      } else {
        alert("Failed to reject bed request. Please try again.");
      }
    } catch (error) {
      alert("Error rejecting bed request. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Medicine management functions
  const handleAddMedicine = async () => {
    if (!medicineData.name || !medicineData.expiryDate) {
      alert("Please fill in all required fields");
      return;
    }

    try {
      setLoading(true);
      const result = await api.addMedicine(medicineData);
      if (result.success) {
        setShowAddMedicineModal(false);
        setMedicineData({
          name: "",
          expiryDate: "",
          quantity: 0,
          unitPrice: 0,
        });
        await fetchDashboardData();
        alert("Medicine added successfully!");
      } else {
        alert("Failed to add medicine. Please try again.");
      }
    } catch (error) {
      alert("Error adding medicine. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleEditMedicine = async () => {
    if (!selectedMedicine) return;

    try {
      setLoading(true);
      const result = await api.updateMedicine(
        selectedMedicine._id,
        medicineData
      );
      if (result.success) {
        setShowEditMedicineModal(false);
        setSelectedMedicine(null);
        setMedicineData({
          name: "",
          expiryDate: "",
          quantity: 0,
          unitPrice: 0,
        });
        await fetchDashboardData();
        alert("Medicine updated successfully!");
      } else {
        alert("Failed to update medicine. Please try again.");
      }
    } catch (error) {
      alert("Error updating medicine. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // View bed details
  const handleViewBed = (bed) => {
    setViewingBed(bed);
    setShowViewBedModal(true);
  };

  // Order management functions
  const handleCompleteOrder = async (orderId) => {
    if (
      !confirm(
        "Are you sure you want to complete this order? This will reduce medicine stock."
      )
    )
      return;

    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/orders/${orderId}`, {
        method: "PUT",
        headers: createAuthHeaders(),
        body: JSON.stringify({ status: "completed" }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.message || `HTTP error! status: ${response.status}`
        );
      }

      const result = await response.json();
      if (result.success) {
        await fetchDashboardData();
        alert("Order completed successfully! Medicine stock has been updated.");
      } else {
        alert(result.message || "Failed to complete order. Please try again.");
      }
    } catch (error) {
      console.error("Error completing order:", error);
      alert(`Error completing order: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelOrder = async (orderId) => {
    if (!confirm("Are you sure you want to cancel this order?")) return;

    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/orders/${orderId}`, {
        method: "PUT",
        headers: createAuthHeaders(),
        body: JSON.stringify({ status: "cancelled" }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.message || `HTTP error! status: ${response.status}`
        );
      }

      const result = await response.json();
      if (result.success) {
        await fetchDashboardData();
        alert("Order cancelled successfully!");
      } else {
        alert(result.message || "Failed to cancel order. Please try again.");
      }
    } catch (error) {
      console.error("Error cancelling order:", error);
      alert(`Error cancelling order: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleViewOrder = async (order) => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/orders/${order._id}`, { headers: createAuthHeaders() });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      if (result.success) {
        setViewingOrder(result.order);
        setShowViewOrderModal(true);
      } else {
        // Fallback to the order data we already have
        setViewingOrder(order);
        setShowViewOrderModal(true);
      }
    } catch (error) {
      console.error("Error fetching order details:", error);
      // Fallback to the order data we already have
      setViewingOrder(order);
      setShowViewOrderModal(true);
    } finally {
      setLoading(false);
    }
  };

  const handleApproveUser = async (id, role) => {
    if (!confirm(`Are you sure you want to approve this ${role}?`)) return;
    try {
      setLoading(true);
      const res = await api.approveUser(id, role);
      if (res.success) {
        alert(res.message);
        await fetchDashboardData();
      } else {
        alert(res.message);
      }
    } catch (err) {
      alert("Error approving user");
    } finally {
      setLoading(false);
    }
  };

  const handleRejectUser = async (id, role) => {
    const reason = prompt(`Enter rejection reason for this ${role}:`);
    if (reason === null) return; // Cancelled
    try {
      setLoading(true);
      const res = await api.rejectUser(id, role, reason || "Rejected by Admin");
      if (res.success) {
        alert(res.message);
        await fetchDashboardData();
      } else {
        alert(res.message);
      }
    } catch (err) {
      alert("Error rejecting user");
    } finally {
      setLoading(false);
    }
  };

  // Utility functions
  const getStatusColor = (status) => {
    switch (status) {
      case "available":
        return "bg-green-100 text-green-800";
      case "occupied":
        return "bg-red-100 text-red-800";
      case "requested":
        return "bg-yellow-100 text-yellow-800";
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "completed":
        return "bg-green-100 text-green-800";
      case "cancelled":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const isExpiringSoon = (expiryDate) => {
    const today = new Date();
    const expiry = new Date(expiryDate);
    const diffTime = expiry.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays <= 30 && diffDays > 0;
  };

  const isExpired = (expiryDate) => {
    const today = new Date();
    const expiry = new Date(expiryDate);
    return expiry < today;
  };

  // Filter orders
  const filteredOrders = orders.filter((order) => {
    const matchesStatus =
      statusFilter === "all" || order.status === statusFilter;
    const matchesSearch =
      order.patientId?.firstName
        ?.toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      order.patientId?.lastName
        ?.toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      order.patientId?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order._id.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  // Calculate statistics
  const stats = {
    totalBeds: beds.length,
    availableBeds: beds.filter((b) => b.status === "available").length,
    occupiedBeds: beds.filter((b) => b.status === "occupied").length,
    pendingRequests: bedRequests.length,
    totalMedicines: medicines.length,
    lowStockMedicines: medicines.filter((m) => m.quantity < 50).length,
    expiredMedicines: medicines.filter(
      (m) => new Date(m.expiryDate) < new Date()
    ).length,
    totalOrders: orders.length,
    pendingOrders: orders.filter((o) => o.status === "pending").length,
    completedOrders: orders.filter((o) => o.status === "completed").length,
    totalRevenue: orders.reduce(
      (sum, order) => sum + (order.totalAmount || 0),
      0
    ),
  };

  if (loading && beds.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-bd-green mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-bd-green flex items-center justify-center">
                <svg
                  className="w-6 h-6 text-white"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M12 2L12 22M2 12L22 12" strokeLinecap="round" />
                  <circle cx="12" cy="12" r="9" />
                </svg>
              </div>
              <div className="flex flex-col">
                <h1 className="text-xl font-bold text-gray-900 leading-tight">
                  Prottoy Mesh — Admin Dashboard
                </h1>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-sm text-gray-600">
                Welcome, <span className="font-medium">Administrator</span>
              </div>
              <button
                onClick={handleLogout}
                className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <LogOut size={20} />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-8 overflow-x-auto py-4">
            <TabButton
              active={activeTab === "dashboard"}
              onClick={() => setActiveTab("dashboard")}
            >
              Dashboard
            </TabButton>
            <TabButton
              active={activeTab === "beds"}
              onClick={() => setActiveTab("beds")}
            >
              Beds Management
            </TabButton>
            <TabButton
              active={activeTab === "medicines"}
              onClick={() => setActiveTab("medicines")}
            >
              Medicine Inventory
            </TabButton>
            <TabButton
              active={activeTab === "orders"}
              onClick={() => setActiveTab("orders")}
            >
              Medicine Orders
            </TabButton>
            <TabButton
              active={activeTab === "approvals"}
              onClick={() => setActiveTab("approvals")}
            >
              Staff Approvals
              {(pendingDoctors.length > 0 || pendingPharmacists.length > 0) && (
                <span className="ml-2 bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">
                  {pendingDoctors.length + pendingPharmacists.length}
                </span>
              )}
            </TabButton>
            <TabButton
              active={activeTab === "alerts"}
              onClick={() => setActiveTab("alerts")}
            >
              Active Alerts
            </TabButton>
          </div>
        </div>
      </nav>

      {/* Error Message */}
      {error && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded-lg">
            <div className="flex items-center">
              <AlertCircle className="h-5 w-5 mr-2" />
              <span>{error}</span>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Dashboard Tab */}
        {activeTab === "dashboard" && (
          <div className="space-y-6">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatCard
                title="Total Beds"
                value={stats.totalBeds.toString()}
                icon={<Bed className="h-6 w-6 text-white" />}
                color="bg-bd-green"
              />
              <StatCard
                title="Available Beds"
                value={stats.availableBeds.toString()}
                icon={<UserCheck className="h-6 w-6 text-white" />}
                color="bg-green-500"
              />
              <StatCard
                title="Pending Requests"
                value={stats.pendingRequests.toString()}
                icon={<AlertCircle className="h-6 w-6 text-white" />}
                color="bg-yellow-500"
              />
              <StatCard
                title="Total Medicines"
                value={stats.totalMedicines.toString()}
                icon={<Pill className="h-6 w-6 text-white" />}
                color="bg-purple-500"
              />
              <StatCard
                title="Low Stock Items"
                value={stats.lowStockMedicines.toString()}
                icon={<Package className="h-6 w-6 text-white" />}
                color="bg-red-500"
              />
              <StatCard
                title="Expired Medicines"
                value={stats.expiredMedicines.toString()}
                icon={<Calendar className="h-6 w-6 text-white" />}
                color="bg-red-600"
              />
              <StatCard
                title="Pending Orders"
                value={stats.pendingOrders.toString()}
                icon={<ClipboardList className="h-6 w-6 text-white" />}
                color="bg-orange-500"
              />
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4">
                Quick Actions
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <button
                  onClick={() => setActiveTab("beds")}
                  className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-left"
                >
                  <div className="flex items-center space-x-3">
                    <Bed className="h-8 w-8 text-blue-500" />
                    <div>
                      <div className="font-medium text-gray-900">
                        Manage Beds
                      </div>
                      <div className="text-sm text-gray-600">
                        {stats.pendingRequests} pending requests
                      </div>
                    </div>
                  </div>
                </button>
                <button
                  onClick={() => setActiveTab("medicines")}
                  className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-left"
                >
                  <div className="flex items-center space-x-3">
                    <Pill className="h-8 w-8 text-green-500" />
                    <div>
                      <div className="font-medium text-gray-900">
                        Medicine Inventory
                      </div>
                      <div className="text-sm text-gray-600">
                        {stats.lowStockMedicines} low stock items
                      </div>
                    </div>
                  </div>
                </button>
                <button
                  onClick={() => setActiveTab("orders")}
                  className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-left"
                >
                  <div className="flex items-center space-x-3">
                    <ClipboardList className="h-8 w-8 text-purple-500" />
                    <div>
                      <div className="font-medium text-gray-900">
                        Process Orders
                      </div>
                      <div className="text-sm text-gray-600">
                        {stats.pendingOrders} pending orders
                      </div>
                    </div>
                  </div>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Beds Management Tab */}
        {activeTab === "beds" && (
          <div className="space-y-6">
            {/* Bed Requests */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100">
              <div className="p-6 border-b border-gray-100">
                <h2 className="text-lg font-bold text-gray-900 flex items-center">
                  <AlertCircle className="mr-2 text-orange-500" size={20} />
                  Bed Requests ({bedRequests.length})
                </h2>
              </div>
              <div className="divide-y divide-gray-100">
                {bedRequests.length === 0 ? (
                  <div className="p-6 text-center text-gray-500">
                    No pending bed requests
                  </div>
                ) : (
                  bedRequests.map((request) => (
                    <div
                      key={request._id}
                      className="p-6 hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3">
                            <span className="font-medium text-gray-900">
                              {request.bedNumber}
                            </span>
                            <span
                              className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
                                request.status
                              )}`}
                            >
                              {request.status}
                            </span>
                          </div>
                          {request.currentPatient && (
                            <div className="mt-2 text-sm text-gray-600">
                              <p>
                                Patient:{" "}
                                {(request.currentPatient.patientId?.firstName &&
                                  request.currentPatient.patientId?.lastName) ||
                                  "N/A"}
                              </p>
                              <p>
                                Patient ID :{" "}
                                {request.currentPatient.patientId?._id || "N/A"}
                              </p>
                              <p>
                                Email:{" "}
                                {request.currentPatient.patientId?.email ||
                                  "N/A"}
                              </p>
                              <p>
                                Notes:{" "}
                                {request.currentPatient.notes || "No notes"}
                              </p>
                              <p>
                                Requested:{" "}
                                {new Date(
                                  request.currentPatient.assignedAt
                                ).toLocaleString()}
                              </p>
                            </div>
                          )}
                        </div>
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleApproveRequest(request)}
                            disabled={loading}
                            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-1 disabled:opacity-50"
                          >
                            <Check size={16} />
                            <span>Approve</span>
                          </button>
                          <button
                            onClick={() =>
                              handleRejectRequest(request.bedNumber)
                            }
                            disabled={loading}
                            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center space-x-1 disabled:opacity-50"
                          >
                            <X size={16} />
                            <span>Reject</span>
                          </button>
                          <button
                            onClick={() => handleViewBed(request)}
                            className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors flex items-center space-x-1"
                          >
                            <Eye size={16} />
                            <span>View</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* All Beds */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100">
              <div className="p-6 border-b border-gray-100">
                <h2 className="text-lg font-bold text-gray-900 flex items-center">
                  <Bed className="mr-2 text-blue-500" size={20} />
                  All Beds ({beds.length})
                </h2>
              </div>
              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {beds.map((bed) => (
                    <div
                      key={bed._id}
                      className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <span className="font-medium text-gray-900">
                          {bed.bedNumber}
                        </span>
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
                            bed.status
                          )}`}
                        >
                          {bed.status}
                        </span>
                      </div>
                      {bed.currentPatient && bed.currentPatient.patientId && (
                        <div className="text-sm text-gray-600 mb-3">
                          <p>
                            Patient:{" "}
                            {bed.currentPatient.patientId.firstName +
                              " " +
                              bed.currentPatient.patientId.lastName || "N/A"}
                          </p>
                          <p>
                            Since:{" "}
                            {new Date(
                              bed.currentPatient.assignedAt
                            ).toLocaleDateString()}
                          </p>
                          {bed.currentPatient.notes && (
                            <p>Notes: {bed.currentPatient.notes}</p>
                          )}
                        </div>
                      )}
                      <div className="flex space-x-2">
                        {bed.status === "occupied" && (
                          <button
                            onClick={() => handleDischargeBed(bed.bedNumber)}
                            disabled={loading}
                            className="flex-1 px-3 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors text-sm disabled:opacity-50"
                          >
                            Discharge
                          </button>
                        )}
                        <button
                          onClick={() => handleViewBed(bed)}
                          className="flex-1 px-3 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors text-sm flex items-center justify-center"
                        >
                          <Eye size={14} className="mr-1" />
                          View
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Medicine Inventory Tab */}
        {activeTab === "medicines" && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100">
              <div className="p-6 border-b border-gray-100">
                <div className="flex justify-between items-center">
                  <h2 className="text-lg font-bold text-gray-900 flex items-center">
                    <Pill className="mr-2 text-green-500" size={20} />
                    Medicine Inventory ({medicines.length})
                  </h2>
                  <button
                    onClick={() => setShowAddMedicineModal(true)}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
                  >
                    <Plus size={16} />
                    <span>Add Medicine</span>
                  </button>
                </div>
              </div>
              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {medicines.map((medicine) => (
                    <div
                      key={medicine._id}
                      className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                    >
                      <div className="flex justify-between items-start mb-3">
                        <div className="flex-1">
                          <h3 className="font-medium text-gray-900">
                            {medicine.name}
                          </h3>
                        </div>
                        <button
                          onClick={() => {
                            setSelectedMedicine(medicine);
                            setMedicineData({
                              name: medicine.name,
                              expiryDate: medicine.expiryDate.split("T")[0],
                              quantity: medicine.quantity,
                              unitPrice: medicine.unitPrice,
                            });
                            setShowEditMedicineModal(true);
                          }}
                          className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                        >
                          <Edit3 size={16} />
                        </button>
                      </div>

                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Quantity:</span>
                          <span
                            className={`font-medium ${
                              medicine.quantity < 50
                                ? "text-red-600"
                                : "text-gray-900"
                            }`}
                          >
                            {medicine.quantity}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Unit Price:</span>
                          <span className="font-medium text-gray-900">
                            ${medicine.unitPrice}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Expiry:</span>
                          <span
                            className={`font-medium ${
                              isExpired(medicine.expiryDate)
                                ? "text-red-600"
                                : isExpiringSoon(medicine.expiryDate)
                                ? "text-yellow-600"
                                : "text-gray-900"
                            }`}
                          >
                            {new Date(medicine.expiryDate).toLocaleDateString()}
                          </span>
                        </div>
                      </div>

                      {/* Status indicators */}
                      <div className="mt-3 space-y-1">
                        {medicine.quantity < 50 && (
                          <div className="flex items-center text-xs text-red-600">
                            <AlertCircle size={12} className="mr-1" />
                            Low stock
                          </div>
                        )}
                        {isExpired(medicine.expiryDate) && (
                          <div className="flex items-center text-xs text-red-600">
                            <AlertCircle size={12} className="mr-1" />
                            Expired
                          </div>
                        )}
                        {isExpiringSoon(medicine.expiryDate) &&
                          !isExpired(medicine.expiryDate) && (
                            <div className="flex items-center text-xs text-yellow-600">
                              <AlertCircle size={12} className="mr-1" />
                              Expiring soon
                            </div>
                          )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Medicine Orders Tab */}
        {activeTab === "orders" && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100">
              <div className="p-6 border-b border-gray-100">
                <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
                  <h2 className="text-lg font-bold text-gray-900 flex items-center">
                    <ClipboardList className="mr-2 text-purple-500" size={20} />
                    Medicine Orders ({filteredOrders.length})
                  </h2>
                  <div className="flex gap-3">
                    <div className="relative">
                      <Search
                        className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                        size={16}
                      />
                      <input
                        type="text"
                        placeholder="Search orders..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="all">All Status</option>
                      <option value="pending">Pending</option>
                      <option value="completed">Completed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>
                </div>
              </div>
              <div className="divide-y divide-gray-100">
                {filteredOrders.length === 0 ? (
                  <div className="p-6 text-center text-gray-500">
                    No orders found
                  </div>
                ) : (
                  filteredOrders.map((order) => (
                    <div
                      key={order._id}
                      className="p-6 hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <span className="font-medium text-gray-900">
                              Order #{order._id.slice(-6)}
                            </span>
                            <span
                              className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
                                order.status
                              )}`}
                            >
                              {order.status}
                            </span>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600">
                            <div>
                              <p className="font-medium">Patient</p>
                              <p>
                                {order.patientId?.firstName}{" "}
                                {order.patientId?.lastName ||
                                  order.patientId?.name ||
                                  "N/A"}
                              </p>
                              <p>{order.patientId?.email || "N/A"}</p>
                            </div>
                            <div>
                              <p className="font-medium">Order Date</p>
                              <p>
                                {new Date(order.orderDate).toLocaleDateString()}
                              </p>
                            </div>
                            {/* <div>
                              <p className="font-medium">Total Amount</p>
                              <p className="text-lg font-bold text-green-600">
                                ${order.totalAmount?.toFixed(2) || "0.00"}
                              </p>
                              <p className="text-xs text-gray-500">
                                {order.items?.length || 0} items
                              </p>
                            </div> */}
                          </div>
                        </div>
                        <div className="flex space-x-2">
                          {order.status === "pending" && (
                            <>
                              <button
                                onClick={() => handleCompleteOrder(order._id)}
                                disabled={loading}
                                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-1 disabled:opacity-50"
                              >
                                <Check size={16} />
                                <span>Complete</span>
                              </button>
                              <button
                                onClick={() => handleCancelOrder(order._id)}
                                disabled={loading}
                                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center space-x-1 disabled:opacity-50"
                              >
                                <X size={16} />
                                <span>Cancel</span>
                              </button>
                            </>
                          )}
                          <button
                            onClick={() => handleViewOrder(order)}
                            className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors flex items-center space-x-1"
                          >
                            <Eye size={16} />
                            <span>View</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* Staff Approvals Tab */}
        {activeTab === "approvals" && (
          <div className="space-y-8">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-xl font-bold text-gray-900 flex items-center">
                  <UserCheck className="w-6 h-6 mr-2 text-bd-green" />
                  Pending Doctors
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Specialization</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">BMDC Registration Number</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {pendingDoctors.length > 0 ? (
                      pendingDoctors.map((doc) => (
                        <tr key={doc._id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="text-sm font-medium text-gray-900">Dr. {doc.firstName} {doc.lastName}</div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{doc.specialization}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{doc.licenseNumber}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-3">
                            <button
                              onClick={() => handleApproveUser(doc._id, "doctor")}
                              className="text-green-600 hover:text-green-900 bg-green-50 px-3 py-1 rounded-full transition-colors"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => handleRejectUser(doc._id, "doctor")}
                              className="text-red-600 hover:text-red-900 bg-red-50 px-3 py-1 rounded-full transition-colors"
                            >
                              Reject
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="4" className="px-6 py-8 text-center text-gray-500">
                          No pending doctor registrations found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-xl font-bold text-gray-900 flex items-center">
                  <Package className="w-6 h-6 mr-2 text-bd-green" />
                  Pending Pharmacists
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Pharmacy</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">License Number</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {pendingPharmacists.length > 0 ? (
                      pendingPharmacists.map((pharm) => (
                        <tr key={pharm._id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="text-sm font-medium text-gray-900">{pharm.name}</div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{pharm.pharmacyName}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{pharm.licenseNumber}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-3">
                            <button
                              onClick={() => handleApproveUser(pharm._id, "pharmacist")}
                              className="text-green-600 hover:text-green-900 bg-green-50 px-3 py-1 rounded-full transition-colors"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => handleRejectUser(pharm._id, "pharmacist")}
                              className="text-red-600 hover:text-red-900 bg-red-50 px-3 py-1 rounded-full transition-colors"
                            >
                              Reject
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="4" className="px-6 py-8 text-center text-gray-500">
                          No pending pharmacist registrations found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Active Alerts Tab */}
        {activeTab === "alerts" && (
          <ActiveAlertsTab api={api} />
        )}
      </main>

      {/* Modals */}

      {/* Bed Allocation Modal */}
      <Modal
        isOpen={showAllocateModal}
        onClose={() => {
          setShowAllocateModal(false);
          setSelectedBed(null);
        }}
        title="Allocate Bed"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Bed Number
            </label>
            <input
              type="text"
              value={allocationData.bedNumber}
              readOnly
              className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Patient ID *
            </label>
            <input
              type="text"
              value={allocationData.patientId}
              onChange={(e) =>
                setAllocationData({
                  ...allocationData,
                  patientId: e.target.value,
                })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter patient ID"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Notes
            </label>
            <textarea
              value={allocationData.notes}
              onChange={(e) =>
                setAllocationData({ ...allocationData, notes: e.target.value })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              rows={3}
              placeholder="Any special notes or instructions"
            />
          </div>
          <div className="flex space-x-3 pt-4">
            <button
              onClick={handleAllocateBed}
              disabled={loading}
              className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {loading ? "Allocating..." : "Allocate Bed"}
            </button>
            <button
              onClick={() => {
                setShowAllocateModal(false);
                setSelectedBed(null);
              }}
              className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-400 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      </Modal>

      {/* Add Medicine Modal */}
      <Modal
        isOpen={showAddMedicineModal}
        onClose={() => setShowAddMedicineModal(false)}
        title="Add New Medicine"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Medicine Name *
            </label>
            <input
              type="text"
              value={medicineData.name}
              onChange={(e) =>
                setMedicineData({ ...medicineData, name: e.target.value })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter medicine name"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Quantity
              </label>
              <input
                type="number"
                value={medicineData.quantity}
                onChange={(e) =>
                  setMedicineData({
                    ...medicineData,
                    quantity: parseInt(e.target.value) || 0,
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="0"
                min="0"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Unit Price ($)
              </label>
              <input
                type="number"
                step="0.01"
                value={medicineData.unitPrice}
                onChange={(e) =>
                  setMedicineData({
                    ...medicineData,
                    unitPrice: parseFloat(e.target.value) || 0,
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="0.00"
                min="0"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Expiry Date *
            </label>
            <input
              type="date"
              value={medicineData.expiryDate}
              onChange={(e) =>
                setMedicineData({ ...medicineData, expiryDate: e.target.value })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>
          <div className="flex space-x-3 pt-4">
            <button
              onClick={handleAddMedicine}
              disabled={loading}
              className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {loading ? "Adding..." : "Add Medicine"}
            </button>
            <button
              onClick={() => setShowAddMedicineModal(false)}
              className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-400 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      </Modal>

      {/* Edit Medicine Modal */}
      <Modal
        isOpen={showEditMedicineModal}
        onClose={() => {
          setShowEditMedicineModal(false);
          setSelectedMedicine(null);
        }}
        title="Edit Medicine"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Medicine Name *
            </label>
            <input
              type="text"
              value={medicineData.name}
              onChange={(e) =>
                setMedicineData({ ...medicineData, name: e.target.value })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Quantity
              </label>
              <input
                type="number"
                value={medicineData.quantity}
                onChange={(e) =>
                  setMedicineData({
                    ...medicineData,
                    quantity: parseInt(e.target.value) || 0,
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                min="0"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Unit Price ($)
              </label>
              <input
                type="number"
                step="0.01"
                value={medicineData.unitPrice}
                onChange={(e) =>
                  setMedicineData({
                    ...medicineData,
                    unitPrice: parseFloat(e.target.value) || 0,
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                min="0"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Expiry Date *
            </label>
            <input
              type="date"
              value={medicineData.expiryDate}
              onChange={(e) =>
                setMedicineData({ ...medicineData, expiryDate: e.target.value })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>
          <div className="flex space-x-3 pt-4">
            <button
              onClick={handleEditMedicine}
              disabled={loading}
              className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {loading ? "Updating..." : "Update Medicine"}
            </button>
            <button
              onClick={() => {
                setShowEditMedicineModal(false);
                setSelectedMedicine(null);
              }}
              className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-400 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      </Modal>

      {/* View Bed Details Modal */}
      <Modal
        isOpen={showViewBedModal}
        onClose={() => {
          setShowViewBedModal(false);
          setViewingBed(null);
        }}
        title={`Bed Details - ${viewingBed?.bedNumber || "N/A"}`}
      >
        {viewingBed && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Bed Number
                </label>
                <p className="text-sm text-gray-900 bg-gray-50 p-2 rounded">
                  {viewingBed.bedNumber}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Status
                </label>
                <span
                  className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
                    viewingBed.status
                  )}`}
                >
                  {viewingBed.status}
                </span>
              </div>
            </div>

            {viewingBed.currentPatient && (
              <div className="border-t pt-4">
                <h4 className="font-medium text-gray-900 mb-3">
                  Current Patient
                </h4>
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Patient Name
                    </label>
                    <p className="text-sm text-gray-900 bg-gray-50 p-2 rounded">
                      {viewingBed.currentPatient.patientId?.firstName &&
                        viewingBed.currentPatient.patientId?.lastName}
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Patient Email
                    </label>
                    <p className="text-sm text-gray-900 bg-gray-50 p-2 rounded">
                      {viewingBed.currentPatient.patientId?.email || "N/A"}
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Assigned At
                    </label>
                    <p className="text-sm text-gray-900 bg-gray-50 p-2 rounded">
                      {new Date(
                        viewingBed.currentPatient.assignedAt
                      ).toLocaleString()}
                    </p>
                  </div>
                  {viewingBed.currentPatient.notes && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Notes
                      </label>
                      <p className="text-sm text-gray-900 bg-gray-50 p-2 rounded">
                        {viewingBed.currentPatient.notes}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {viewingBed.previousPatients &&
              viewingBed.previousPatients.length > 0 && (
                <div className="border-t pt-4">
                  <h4 className="font-medium text-gray-900 mb-3">
                    Previous Patients
                  </h4>
                  <div className="max-h-40 overflow-y-auto space-y-2">
                    {viewingBed.previousPatients.map((patient, index) => (
                      <div
                        key={index}
                        className="bg-gray-50 p-3 rounded text-sm"
                      >
                        <div className="flex justify-between items-start mb-1">
                          <span className="font-medium">
                            {patient.patientId?.firstName +
                              " " +
                              patient.patientId?.lastName || "N/A"}
                          </span>
                          <span className="text-xs text-gray-500">
                            {new Date(patient.assignedAt).toLocaleDateString()}{" "}
                            -{" "}
                            {patient.dischargedAt
                              ? new Date(
                                  patient.dischargedAt
                                ).toLocaleDateString()
                              : "Current"}
                          </span>
                        </div>
                        {patient.notes && (
                          <p className="text-gray-600 text-xs">
                            {patient.notes}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

            <div className="flex justify-end pt-4">
              <button
                onClick={() => {
                  setShowViewBedModal(false);
                  setViewingBed(null);
                }}
                className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* View Order Details Modal */}
      <Modal
        isOpen={showViewOrderModal}
        onClose={() => {
          setShowViewOrderModal(false);
          setViewingOrder(null);
        }}
        title={`Order Details - #${viewingOrder?._id?.slice(-6) || "N/A"}`}
      >
        {viewingOrder && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Order ID
                </label>
                <p className="text-sm text-gray-900 bg-gray-50 p-2 rounded">
                  {viewingOrder._id}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Status
                </label>
                <span
                  className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
                    viewingOrder.status
                  )}`}
                >
                  {viewingOrder.status}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Order Date
                </label>
                <p className="text-sm text-gray-900 bg-gray-50 p-2 rounded">
                  {new Date(viewingOrder.orderDate).toLocaleString()}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Total Amount
                </label>
                <p className="text-sm text-gray-900 bg-gray-50 p-2 rounded font-bold text-green-600">
                  ${viewingOrder.totalAmount?.toFixed(2) || "0.00"}
                </p>
              </div>
            </div>

            <div className="border-t pt-4">
              <h4 className="font-medium text-gray-900 mb-3">
                Patient Information
              </h4>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Patient Name
                  </label>
                  <p className="text-sm text-gray-900 bg-gray-50 p-2 rounded">
                    {viewingOrder.patientId?.firstName}{" "}
                    {viewingOrder.patientId?.lastName ||
                      viewingOrder.patientId?.name ||
                      "N/A"}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Patient Email
                  </label>
                  <p className="text-sm text-gray-900 bg-gray-50 p-2 rounded">
                    {viewingOrder.patientId?.email || "N/A"}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Patient ID
                  </label>
                  <p className="text-sm text-gray-900 bg-gray-50 p-2 rounded">
                    {viewingOrder.patientId?._id || "N/A"}
                  </p>
                </div>
              </div>
            </div>

            <div className="border-t pt-4">
              <h4 className="font-medium text-gray-900 mb-3">Ordered Items</h4>
              <div className="max-h-60 overflow-y-auto space-y-2">
                {viewingOrder.items && viewingOrder.items.length > 0 ? (
                  viewingOrder.items.map((item, index) => (
                    <div key={index} className="bg-gray-50 p-3 rounded border">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h5 className="font-medium text-gray-900">
                            {item.medicineName}
                          </h5>
                          <div className="text-sm text-gray-600 mt-1">
                            <p>Quantity: {item.quantity}</p>
                            <p>
                              Unit Price: $
                              {item.unitPrice?.toFixed(2) || "0.00"}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-medium text-gray-900">
                            $
                            {((item.unitPrice || 0) * item.quantity).toFixed(2)}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500 text-center py-4">
                    No items found
                  </p>
                )}
              </div>
            </div>

            <div className="flex justify-end space-x-3 pt-4 border-t">
              {viewingOrder.status === "pending" && (
                <>
                  <button
                    onClick={() => {
                      setShowViewOrderModal(false);
                      handleCompleteOrder(viewingOrder._id);
                    }}
                    disabled={loading}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-1 disabled:opacity-50"
                  >
                    <Check size={16} />
                    <span>Complete Order</span>
                  </button>
                  <button
                    onClick={() => {
                      setShowViewOrderModal(false);
                      handleCancelOrder(viewingOrder._id);
                    }}
                    disabled={loading}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center space-x-1 disabled:opacity-50"
                  >
                    <X size={16} />
                    <span>Cancel Order</span>
                  </button>
                </>
              )}
              <button
                onClick={() => {
                  setShowViewOrderModal(false);
                  setViewingOrder(null);
                }}
                className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

export default AdminDashboard;

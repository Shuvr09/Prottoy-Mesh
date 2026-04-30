"use client";

import { useState, useEffect } from "react";
import {
  Calendar,
  Clock,
  Stethoscope,
  MapPin,
  CheckCircle,
  Star,
  ArrowRight,
  ArrowLeft,
  FileText,
  ChevronLeft,
  ChevronRight,
  Users,
  Award,
  Heart,
  User,
  Mail,
  Phone,
  MapPin as Location,
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function AppointmentForm() {
  const [step, setStep] = useState(1);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [appointmentData, setAppointmentData] = useState({
    patientId: null, // This should be set from user context/session
    doctorId: "",
    scheduledTime: null,
    notes: "",
    isFollowUp: false,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [timeConflict, setTimeConflict] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Helper function to get JWT token from cookies
  const getJWTFromCookies = () => {
    let token = null;
    const cookies = document.cookie.split(";");
    for (let cookie of cookies) {
      const [name, value] = cookie.trim().split("=");
      if (name === "jwt" || name === "token" || name === "authToken") {
        token = value;
        break;
      }
    }
    if (!token && typeof localStorage !== "undefined") {
      token = localStorage.getItem("token");
    }
    return token;
  };

  // Helper function to create headers with JWT token
  const createAuthHeaders = () => {
    const token = getJWTFromCookies();
    return {
      "Content-Type": "application/json",
      ...(token && { Authorization: `jwt ${token}` }),
    };
  };

  // Get patient ID from user session/context (you'll need to implement this)
  useEffect(() => {
    // TODO: Get patient ID from your authentication context
    // For now, using a placeholder - replace with actual patient ID from session
    const currentPatientId = localStorage.getItem("patientId") || "patient-123"; // Replace with actual patient ID from session
    setAppointmentData((prev) => ({ ...prev, patientId: currentPatientId }));
  }, []);

  // Fetch doctors from API
  const fetchDoctors = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"}/api/patient/doctors`,
        {
          method: "GET",
          headers: createAuthHeaders(),
          credentials: "include", // Include cookies in the request
        }
      );

      if (!response.ok) {
        throw new Error(
          `Failed to fetch doctors: ${response.status} ${response.statusText}`
        );
      }

      const responseData = await response.json();

      // Handle the response structure based on your API
      if (responseData.success && responseData.doctors) {
        setDoctors(responseData.doctors);
      } else if (Array.isArray(responseData)) {
        // Fallback if response is directly an array
        setDoctors(responseData);
      } else {
        throw new Error("Invalid response format from server");
      }
    } catch (error) {
      console.error("Error fetching doctors:", error);
      setError(error.message);

      // Fallback to sample doctors if API fails (for development)
      setDoctors([
        {
          _id: "sample-dr-1",
          firstName: "Sarah",
          lastName: "Smith",
          email: "sarah.smith@hospital.com",
          gender: "Female",
          speciality: "General Medicine",
          qualification: "MBBS, MD",
          photo:
            "https://images.pexels.com/photos/5452293/pexels-photo-5452293.jpeg?auto=compress&cs=tinysrgb&w=150",
        },
        {
          _id: "sample-dr-2",
          firstName: "John",
          lastName: "Doe",
          email: "john.doe@hospital.com",
          gender: "Male",
          speciality: "Cardiology",
          qualification: "MBBS, MD, DM",
          photo:
            "https://images.pexels.com/photos/612608/pexels-photo-612608.jpeg?auto=compress&cs=tinysrgb&w=150",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctors();
  }, []);

  const handleNext = () => {
    if (step < 3) setStep(step + 1);
  };

  const handleBack = () => {
    if (step > 1) setStep(step - 1);
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setError(null);

    try {
      // Validate required fields
      if (
        !appointmentData.patientId ||
        !appointmentData.doctorId ||
        !appointmentData.scheduledTime ||
        !appointmentData.notes.trim()
      ) {
        throw new Error("Please fill in all required fields");
      }

      // Prepare appointment data for your backend
      const appointmentPayload = {
        patientId: appointmentData.patientId,
        doctorId: appointmentData.doctorId,
        scheduledTime: appointmentData.scheduledTime.toISOString(), // Convert to ISO string
        notes: appointmentData.notes.trim(),
        isFollowUp: appointmentData.isFollowUp,
      };

      console.log("Submitting appointment data:", appointmentPayload);

      // Note: Your route is '/appoinment' (with typo), but it should probably be '/appointment'
      // Using your current route structure
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"}/api/patient/appointment`, // Note: keeping your current spelling
        {
          method: "POST",
          headers: createAuthHeaders(),
          credentials: "include", // Include cookies in the request
          body: JSON.stringify(appointmentPayload),
        }
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.message ||
            `Failed to book appointment: ${response.status} ${response.statusText}`
        );
      }

      const result = await response.json();
      console.log("Appointment booked successfully:", result);

      // Store appointment reference for confirmation page
      if (result.appointment && result.appointment._id) {
        setAppointmentData((prev) => ({
          ...prev,
          appointmentId: result.appointment._id,
        }));
      }

      setStep(4);
    } catch (error) {
      console.error("Error booking appointment:", error);
      setError(error.message);
      
      // If conflict error, go back to step 2 and highlight the slot
      if (error.message.includes("unavailable") || error.message.includes("gap")) {
        setStep(2);
        setTimeConflict(true);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const canProceed = () => {
    switch (step) {
      case 1:
        return appointmentData.doctorId;
      case 2:
        return appointmentData.scheduledTime;
      case 3:
        return appointmentData.notes.trim().length > 0;
      default:
        return false;
    }
  };

  // Helper function to get doctor's full name
  const getDoctorFullName = (doctor) => {
    return `Dr. ${doctor.firstName} ${doctor.lastName}`;
  };

  // Helper function to get selected doctor details
  const getSelectedDoctor = () => {
    return doctors.find((doctor) => doctor._id === appointmentData.doctorId);
  };

  // Generate calendar days for the next 60 days
  const generateCalendarDays = () => {
    const today = new Date();
    const days = [];

    for (let i = 0; i < 60; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      days.push(date);
    }

    return days;
  };

  // Generate time slots from 8 AM to 8 PM
  const generateTimeSlots = () => {
    const slots = [];
    for (let hour = 8; hour <= 20; hour++) {
      for (let minute = 0; minute < 60; minute += 30) {
        const time = new Date();
        time.setHours(hour, minute, 0, 0);
        const timeString = time.toLocaleTimeString("en-US", {
          hour: "numeric",
          minute: "2-digit",
          hour12: true,
        });
        slots.push(timeString);
      }
    }
    return slots;
  };

  const formatDate = (date) => {
    return date.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
  };

  const timeSlots = generateTimeSlots();
  const calendarDays = generateCalendarDays();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-teal-50 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
            <Calendar className="w-8 h-8 text-blue-600" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Book New Appointment
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
            Schedule your visit with our experienced medical professionals
            quickly and easily.
          </p>
        </div>

        {/* Error Display */}
        {error && (
          <div className="max-w-4xl mx-auto mb-8">
            <div className="bg-red-50 border border-red-200 rounded-xl p-4">
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 bg-red-100 rounded-full flex items-center justify-center">
                  <span className="text-red-600 text-sm font-bold">!</span>
                </div>
                <div>
                  <h3 className="text-red-800 font-medium">Error</h3>
                  <p className="text-red-700 text-sm">{error}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Progress Indicator */}
        <div className="mb-12">
          <div className="flex justify-between items-center max-w-xl mx-auto">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center">
                <div
                  className={`relative w-12 h-12 rounded-full flex items-center justify-center text-sm font-semibold transition-all duration-300 ${
                    i <= step
                      ? "bg-gradient-to-r from-blue-600 to-teal-600 text-white shadow-lg transform scale-110"
                      : "bg-gray-200 text-gray-600"
                  }`}
                >
                  {i < step ? <CheckCircle className="w-6 h-6" /> : i}
                  {i <= step && (
                    <div className="absolute inset-0 rounded-full bg-gradient-to-r from-blue-600 to-teal-600 opacity-20 animate-pulse"></div>
                  )}
                </div>
                {i < 3 && (
                  <div
                    className={`w-24 h-1 mx-3 rounded-full transition-all duration-500 ${
                      i < step
                        ? "bg-gradient-to-r from-blue-600 to-teal-600"
                        : "bg-gray-200"
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-between max-w-xl mx-auto mt-4 text-sm font-medium text-gray-600">
            <span>Choose Doctor</span>
            <span>Date & Time</span>
            <span>Notes & Review</span>
          </div>
        </div>

        {/* Step Content */}
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
            <div className="bg-gradient-to-r from-blue-600 to-teal-600 px-8 py-6">
              <div className="flex items-center gap-3 text-white">
                {step === 1 && (
                  <>
                    <Stethoscope className="w-6 h-6" />{" "}
                    <span className="text-xl font-semibold">Choose Doctor</span>
                  </>
                )}
                {step === 2 && (
                  <>
                    <Calendar className="w-6 h-6" />{" "}
                    <span className="text-xl font-semibold">
                      Select Date & Time
                    </span>
                  </>
                )}
                {step === 3 && (
                  <>
                    <FileText className="w-6 h-6" />{" "}
                    <span className="text-xl font-semibold">
                      Add Notes & Review
                    </span>
                  </>
                )}
                {step === 4 && (
                  <>
                    <CheckCircle className="w-6 h-6 text-green-300" />{" "}
                    <span className="text-xl font-semibold">
                      Appointment Confirmed
                    </span>
                  </>
                )}
              </div>
              <p className="text-blue-100 mt-2">
                {step === 1 &&
                  "Select your preferred doctor from our available medical professionals"}
                {step === 2 &&
                  "Choose your preferred date and time for the appointment"}
                {step === 3 &&
                  "Add any notes about your visit and review the details"}
                {step === 4 && "Your appointment has been successfully booked"}
              </p>
            </div>

            <div className="p-8">
              {step === 1 && (
                <div className="space-y-8">
                  {loading ? (
                    <div className="text-center py-12">
                      <div className="inline-block w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4"></div>
                      <p className="text-gray-600">
                        Loading available doctors...
                      </p>
                    </div>
                  ) : (
                    <div>
                      <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center flex-1">
                          <h3 className="text-lg font-semibold text-gray-900 whitespace-nowrap">
                            Available Doctors ({doctors.length})
                          </h3>
                          <div className="flex-1 max-w-sm ml-4 relative">
                            <input
                              type="text"
                              placeholder="Search by name or specialty..."
                              value={searchQuery}
                              onChange={(e) => setSearchQuery(e.target.value)}
                              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                            />
                          </div>
                        </div>
                        {error && (
                          <button
                            onClick={fetchDoctors}
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 text-sm ml-4"
                          >
                            Retry
                          </button>
                        )}
                      </div>
                      <div className="space-y-4">
                        {doctors.filter(doc => 
                          getDoctorFullName(doc).toLowerCase().includes(searchQuery.toLowerCase()) || 
                          doc.speciality?.toLowerCase().includes(searchQuery.toLowerCase())
                        ).map((doctor) => (
                          <div
                            key={doctor._id}
                            onClick={() =>
                              setAppointmentData({
                                ...appointmentData,
                                doctorId: doctor._id,
                              })
                            }
                            className={`p-6 rounded-xl cursor-pointer transition-all duration-200 border-2 ${
                              appointmentData.doctorId === doctor._id
                                ? "border-blue-600 bg-blue-50 shadow-lg"
                                : "border-gray-200 hover:border-blue-300 hover:bg-gray-50"
                            }`}
                          >
                            <div className="flex items-center gap-4">
                              <div className="relative">
                                <img
                                  src={
                                    doctor.photo ||
                                    "https://cdn-icons-png.flaticon.com/512/387/387561.png"
                                  }
                                  alt={getDoctorFullName(doctor)}
                                  className="w-16 h-16 rounded-full object-cover border-4 border-white shadow-md"
                                  onError={(e) => {
                                    e.target.src =
                                      "https://cdn-icons-png.flaticon.com/512/387/387561.png";
                                  }}
                                />
                                <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-500 rounded-full border-2 border-white flex items-center justify-center">
                                  <div className="w-2 h-2 bg-white rounded-full"></div>
                                </div>
                              </div>
                              <div className="flex-1">
                                <div className="flex items-center gap-3 mb-2">
                                  <h4 className="font-semibold text-lg text-gray-900">
                                    {getDoctorFullName(doctor)}
                                  </h4>
                                  <span className="px-3 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full">
                                    Available
                                  </span>
                                  <div className="flex items-center gap-1">
                                    <User className="w-4 h-4 text-gray-400" />
                                    <span className="text-xs text-gray-500 capitalize">
                                      {doctor.gender}
                                    </span>
                                  </div>
                                </div>
                                <div className="flex items-center gap-6 text-sm text-gray-600 mb-2">
                                  <div className="flex items-center gap-1">
                                    <Stethoscope className="w-4 h-4 text-blue-500" />
                                    <span className="font-medium">
                                      {doctor.speciality}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-1">
                                    <Award className="w-4 h-4 text-purple-500" />
                                    <span>{doctor.qualification}</span>
                                  </div>
                                </div>
                                <div className="flex items-center gap-1 text-sm text-gray-500">
                                  <Mail className="w-4 h-4" />
                                  <span>{doctor.email}</span>
                                </div>
                              </div>
                              {appointmentData.doctorId === doctor._id && (
                                <div className="flex items-center justify-center w-8 h-8 bg-blue-600 rounded-full">
                                  <CheckCircle className="w-5 h-5 text-white" />
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {step === 2 && (
                <div className="space-y-8">
                  {/* Date Selection */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                      <Calendar className="w-5 h-5 text-blue-600" />
                      Select Date
                    </h3>
                    <div className="grid grid-cols-4 sm:grid-cols-7 lg:grid-cols-10 gap-3 max-h-64 overflow-y-auto p-2">
                      {calendarDays.map((date, index) => {
                        const isSelected =
                          appointmentData.scheduledTime &&
                          appointmentData.scheduledTime.toDateString() ===
                            date.toDateString();
                        const isToday =
                          date.toDateString() === new Date().toDateString();

                        return (
                          <button
                            key={index}
                            onClick={() => {
                              if (appointmentData.scheduledTime) {
                                const newDateTime = new Date(
                                  appointmentData.scheduledTime
                                );
                                newDateTime.setFullYear(
                                  date.getFullYear(),
                                  date.getMonth(),
                                  date.getDate()
                                );
                                setAppointmentData({
                                  ...appointmentData,
                                  scheduledTime: newDateTime,
                                });
                              } else {
                                const newDateTime = new Date(date);
                                newDateTime.setHours(9, 0, 0, 0); // Default to 9 AM
                                setAppointmentData({
                                  ...appointmentData,
                                  scheduledTime: newDateTime,
                                });
                              }
                              // Clear conflict error when user changes selection
                              setTimeConflict(false);
                              setError(null);
                            }}
                            className={`p-3 rounded-xl text-center transition-all duration-200 border-2 ${
                              isSelected && timeConflict
                                ? "bg-red-500 border-red-600 text-white shadow-lg transform scale-105 animate-pulse"
                                : isSelected
                                ? "bg-gradient-to-r from-blue-600 to-teal-600 text-white border-blue-600 shadow-lg transform scale-105"
                                : isToday
                                ? "bg-yellow-50 border-yellow-300 text-yellow-800 hover:bg-yellow-100"
                                : "bg-gray-50 hover:bg-blue-50 border-gray-200 hover:border-blue-300 text-gray-700"
                            }`}
                          >
                            <div className="text-xs font-medium">
                              {formatDate(date)}
                            </div>
                            {isToday && (
                              <div className="text-xs mt-1 font-bold">
                                Today
                              </div>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Time Selection */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                      <Clock className="w-5 h-5 text-blue-600" />
                      Select Time
                    </h3>
                    <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-3 max-h-64 overflow-y-auto p-2">
                      {timeSlots.map((time) => {
                        const isSelected =
                          appointmentData.scheduledTime &&
                          appointmentData.scheduledTime.toLocaleTimeString(
                            "en-US",
                            {
                              hour: "numeric",
                              minute: "2-digit",
                              hour12: true,
                            }
                          ) === time;

                        return (
                          <button
                            key={time}
                            onClick={() => {
                              if (appointmentData.scheduledTime) {
                                const [timeStr, period] = time.split(" ");
                                const [hours, minutes] = timeStr.split(":");
                                let hour = parseInt(hours);

                                if (period === "PM" && hour !== 12) {
                                  hour += 12;
                                } else if (period === "AM" && hour === 12) {
                                  hour = 0;
                                }

                                const newDateTime = new Date(
                                  appointmentData.scheduledTime
                                );
                                newDateTime.setHours(
                                  hour,
                                  parseInt(minutes),
                                  0,
                                  0
                                );
                                setAppointmentData({
                                  ...appointmentData,
                                  scheduledTime: newDateTime,
                                });
                              }
                            }}
                            className={`p-3 rounded-lg text-sm font-medium transition-all duration-200 border-2 ${
                              isSelected && timeConflict
                                ? "bg-red-500 border-red-600 text-white shadow-lg animate-pulse"
                                : isSelected
                                ? "bg-gradient-to-r from-blue-600 to-teal-600 text-white border-blue-600 shadow-lg"
                                : "bg-white hover:bg-blue-50 border-gray-200 hover:border-blue-300 text-gray-700"
                            }`}
                          >
                            {time}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-8">
                  {/* Follow-up Toggle */}
                  <div>
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={appointmentData.isFollowUp}
                        onChange={(e) =>
                          setAppointmentData({
                            ...appointmentData,
                            isFollowUp: e.target.checked,
                          })
                        }
                        className="w-5 h-5 text-blue-600 border-2 border-gray-300 rounded focus:ring-blue-500"
                      />
                      <span className="text-lg font-medium text-gray-700">
                        This is a follow-up appointment
                      </span>
                    </label>
                  </div>

                  {/* Notes */}
                  <div>
                    <label className="block text-lg font-semibold text-gray-900 mb-3">
                      Notes about your visit *
                    </label>
                    <textarea
                      value={appointmentData.notes}
                      onChange={(e) =>
                        setAppointmentData({
                          ...appointmentData,
                          notes: e.target.value,
                        })
                      }
                      placeholder="Please describe your symptoms, concerns, or reason for the visit. Include any relevant details that might help the doctor prepare for your appointment."
                      rows={6}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none transition-colors duration-200 resize-none"
                    />
                    <p className="text-sm text-gray-500 mt-2">
                      Be as specific as possible to help your doctor provide the
                      best care.
                    </p>
                  </div>

                  {/* Appointment Summary */}
                  <div className="border-t border-gray-200 pt-8">
                    <h3 className="text-xl font-bold text-gray-900 mb-6">
                      Appointment Summary
                    </h3>
                    <div className="bg-gradient-to-r from-blue-50 to-teal-50 rounded-xl p-6 space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="flex justify-between">
                          <span className="text-gray-600 font-medium">
                            Doctor:
                          </span>
                          <span className="font-semibold text-gray-900">
                            {getSelectedDoctor()
                              ? getDoctorFullName(getSelectedDoctor())
                              : "Not selected"}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600 font-medium">
                            Speciality:
                          </span>
                          <span className="font-semibold text-gray-900">
                            {getSelectedDoctor()?.speciality || "N/A"}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600 font-medium">
                            Patient ID:
                          </span>
                          <span className="font-semibold text-gray-900">
                            {appointmentData.patientId}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600 font-medium">
                            Scheduled Time:
                          </span>
                          <span className="font-semibold text-gray-900">
                            {appointmentData.scheduledTime?.toLocaleString()}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600 font-medium">
                            Type:
                          </span>
                          <span className="font-semibold text-gray-900">
                            {appointmentData.isFollowUp
                              ? "Follow-up Appointment"
                              : "New Appointment"}
                          </span>
                        </div>
                      </div>
                      <div className="mt-4">
                        <span className="text-gray-600 font-medium">
                          Notes:
                        </span>
                        <p className="text-gray-900 mt-1">
                          {appointmentData.notes}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {step === 4 && (
                <div className="text-center space-y-8">
                  <div className="w-24 h-24 bg-gradient-to-r from-green-400 to-green-600 rounded-full flex items-center justify-center mx-auto shadow-lg">
                    <CheckCircle className="w-12 h-12 text-white" />
                  </div>
                  <div>
                    <h3 className="text-3xl font-bold text-green-600 mb-4">
                      Appointment Confirmed!
                    </h3>
                    <p className="text-gray-600 text-lg leading-relaxed">
                      Your appointment has been successfully booked. You will
                      receive a confirmation email shortly with all the details.
                    </p>
                  </div>
                  <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-6 rounded-xl border border-green-200">
                    <h4 className="font-bold text-lg text-gray-900 mb-4">
                      Appointment Details:
                    </h4>
                    <div className="space-y-2 text-sm">
                      <p>
                        <strong>Doctor:</strong>{" "}
                        {getSelectedDoctor()
                          ? getDoctorFullName(getSelectedDoctor())
                          : "N/A"}
                      </p>
                      <p>
                        <strong>Speciality:</strong>{" "}
                        {getSelectedDoctor()?.speciality || "N/A"}
                      </p>
                      <p>
                        <strong>Patient ID:</strong> {appointmentData.patientId}
                      </p>
                      <p>
                        <strong>Scheduled Time:</strong>{" "}
                        {appointmentData.scheduledTime?.toLocaleString()}
                      </p>
                      <p>
                        <strong>Type:</strong>{" "}
                        {appointmentData.isFollowUp
                          ? "Follow-up"
                          : "New Appointment"}
                      </p>
                      <p>
                        <strong>Notes:</strong> {appointmentData.notes}
                      </p>
                      {appointmentData.appointmentId && (
                        <p>
                          <strong>Appointment ID:</strong>{" "}
                          <span className="font-mono bg-gray-100 px-2 py-1 rounded">
                            {appointmentData.appointmentId}
                          </span>
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <button
                      onClick={() => window.print()}
                      className="px-6 py-3 bg-white border-2 border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors duration-200 font-medium"
                    >
                      Print Details
                    </button>
                    <button
                      onClick={() => {
                        // Reset form for new appointment
                        setStep(1);
                        setAppointmentData({
                          patientId: appointmentData.patientId,
                          doctorId: "",
                          scheduledTime: null,
                          notes: "",
                          isFollowUp: false,
                        });
                        setError(null);
                      }}
                      className="px-6 py-3 bg-gradient-to-r from-blue-600 to-teal-600 text-white rounded-xl hover:from-blue-700 hover:to-teal-700 transition-all duration-200 font-medium shadow-lg"
                    >
                      Book Another Appointment
                    </button>
                   <button
                      
                      className="px-6 py-3 bg-white border-2 border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors duration-200 font-medium"
                    >
                       <Link
                  href="/patient-dash"
                    >
                  Go to Dashboard
                </Link>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Navigation Buttons */}
          {step < 4 && (
            <div className="flex justify-between mt-8">
              <button
                onClick={handleBack}
                disabled={step === 1}
                className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all duration-200 ${
                  step === 1
                    ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                    : "bg-white border-2 border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400"
                }`}
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </button>
              <button
                onClick={step === 3 ? handleSubmit : handleNext}
                disabled={!canProceed() || isSubmitting}
                className={`flex items-center gap-2 px-8 py-3 rounded-xl font-medium transition-all duration-200 min-w-[160px] justify-center ${
                  canProceed() && !isSubmitting
                    ? "bg-gradient-to-r from-blue-600 to-teal-600 text-white hover:from-blue-700 hover:to-teal-700 shadow-lg"
                    : "bg-gray-200 text-gray-400 cursor-not-allowed"
                }`}
              >
                {isSubmitting ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Booking...
                  </div>
                ) : step === 3 ? (
                  <>
                    Confirm Appointment
                    <CheckCircle className="w-4 h-4" />
                  </>
                ) : (
                  <>
                    Next
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

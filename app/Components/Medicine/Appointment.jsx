"use client";

import { useState } from "react";
import {
  Calendar,
  Clock,
  User,
  Stethoscope,
  MapPin,
  Phone,
  Mail,
  CheckCircle,
  Star,
  ArrowRight,
  ArrowLeft,
} from "lucide-react";


export default function Appointment() {
  const [step, setStep] = useState(1);
  const [appointmentData, setAppointmentData] = useState({
    date: null,
    time: "",
    doctor: "",
    specialty: "",
    patientName: "",
    email: "",
    phone: "",
    reason: "",
    appointmentType: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Sample doctors data
  const doctors = [
    {
      id: "dr-smith",
      name: "Dr. Sarah Smith",
      specialty: "cardiology",
      experience: "15 years",
      rating: 4.9,
      location: "Main Building",
      availableToday: true,
      image:
        "https://images.pexels.com/photos/5452293/pexels-photo-5452293.jpeg?auto=compress&cs=tinysrgb&w=150",
    },
    {
      id: "dr-johnson",
      name: "Dr. Michael Johnson",
      specialty: "cardiology",
      experience: "12 years",
      rating: 4.8,
      location: "Heart Center",
      availableToday: false,
      image:
        "https://images.pexels.com/photos/6789955/pexels-photo-6789955.jpeg?auto=compress&cs=tinysrgb&w=150",
    },
    {
      id: "dr-brown",
      name: "Dr. Emily Brown",
      specialty: "dermatology",
      experience: "10 years",
      rating: 4.9,
      location: "Skin Care Center",
      availableToday: true,
      image:
        "https://images.pexels.com/photos/5452201/pexels-photo-5452201.jpeg?auto=compress&cs=tinysrgb&w=150",
    },
    {
      id: "dr-wilson",
      name: "Dr. James Wilson",
      specialty: "general",
      experience: "18 years",
      rating: 4.7,
      location: "General Medicine",
      availableToday: true,
      image:
        "https://images.pexels.com/photos/6749778/pexels-photo-6749778.jpeg?auto=compress&cs=tinysrgb&w=150",
    },
    {
      id: "dr-davis",
      name: "Dr. Lisa Davis",
      specialty: "neurology",
      experience: "14 years",
      rating: 4.8,
      location: "Neurology Wing",
      availableToday: true,
      image:
        "https://images.pexels.com/photos/5452268/pexels-photo-5452268.jpeg?auto=compress&cs=tinysrgb&w=150",
    },
    {
      id: "dr-anderson",
      name: "Dr. Robert Anderson",
      specialty: "orthopedics",
      experience: "20 years",
      rating: 4.9,
      location: "Orthopedic Center",
      availableToday: false,
      image:
        "https://images.pexels.com/photos/6749777/pexels-photo-6749777.jpeg?auto=compress&cs=tinysrgb&w=150",
    },
    {
      id: "dr-martinez",
      name: "Dr. Maria Martinez",
      specialty: "pediatrics",
      experience: "8 years",
      rating: 4.8,
      location: "Children's Wing",
      availableToday: true,
      image:
        "https://images.pexels.com/photos/5452274/pexels-photo-5452274.jpeg?auto=compress&cs=tinysrgb&w=150",
    },
  ];

  // Time slots
  const timeSlots = {
    morning: [
      "9:00 AM",
      "9:30 AM",
      "10:00 AM",
      "10:30 AM",
      "11:00 AM",
      "11:30 AM",
    ],
    afternoon: [
      "1:00 PM",
      "1:30 PM",
      "2:00 PM",
      "2:30 PM",
      "3:00 PM",
      "3:30 PM",
    ],
    evening: ["4:00 PM", "4:30 PM", "5:00 PM", "5:30 PM", "6:00 PM", "6:30 PM"],
  };

  const unavailableSlots = ["10:30 AM", "2:00 PM", "5:00 PM"];

  const handleNext = () => {
    if (step < 4) setStep(step + 1);
  };

  const handleBack = () => {
    if (step > 1) setStep(step - 1);
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 2000));
    setIsSubmitting(false);
    setStep(5);
  };

  const canProceed = () => {
    switch (step) {
      case 1:
        return appointmentData.date && appointmentData.time;
      case 2:
        return appointmentData.doctor && appointmentData.specialty;
      case 3:
        return (
          appointmentData.patientName &&
          appointmentData.email &&
          appointmentData.phone
        );
      case 4:
        return appointmentData.reason && appointmentData.appointmentType;
      default:
        return false;
    }
  };

  const generateCalendarDays = () => {
    const today = new Date();
    const days = [];

    for (let i = 0; i < 30; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);

      // Skip Sundays
      if (date.getDay() !== 0) {
        days.push(date);
      }
    }

    return days.slice(0, 21); // Show 3 weeks
  };

  const formatDate = (date) => {
    return date.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
  };

  const filteredDoctors = doctors.filter(
    (doctor) =>
      !appointmentData.specialty ||
      doctor.specialty === appointmentData.specialty
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-teal-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
            <Calendar className="w-8 h-8 text-blue-600" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Book Your Appointment
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
            Schedule your visit with our experienced medical professionals.
            We're here to provide you with the best care possible.
          </p>
        </div>


        {/* Progress Indicator */}
        <div className="mb-12">
          <div className="flex justify-between items-center max-w-2xl mx-auto">
            {[1, 2, 3, 4].map((i) => (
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
                {i < 4 && (
                  <div
                    className={`w-20 h-1 mx-3 rounded-full transition-all duration-500 ${
                      i < step
                        ? "bg-gradient-to-r from-blue-600 to-teal-600"
                        : "bg-gray-200"
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-between max-w-2xl mx-auto mt-4 text-sm font-medium text-gray-600">
            <span>Date & Time</span>
            <span>Doctor</span>
            <span>Details</span>
            <span>Review</span>
          </div>
        </div>

        {/* Step Content */}
        <div className="max-w-3xl mx-auto">
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
            <div className="bg-gradient-to-r from-blue-600 to-teal-600 px-8 py-6">
              <div className="flex items-center gap-3 text-white">
                {step === 1 && (
                  <>
                    <Calendar className="w-6 h-6" />{" "}
                    <span className="text-xl font-semibold">
                      Select Date & Time
                    </span>
                  </>
                )}
                {step === 2 && (
                  <>
                    <Stethoscope className="w-6 h-6" />{" "}
                    <span className="text-xl font-semibold">Choose Doctor</span>
                  </>
                )}
                {step === 3 && (
                  <>
                    <User className="w-6 h-6" />{" "}
                    <span className="text-xl font-semibold">
                      Patient Information
                    </span>
                  </>
                )}
                {step === 4 && (
                  <>
                    <CheckCircle className="w-6 h-6" />{" "}
                    <span className="text-xl font-semibold">
                      Review & Confirm
                    </span>
                  </>
                )}
                {step === 5 && (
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
                  "Select your preferred date and time for the appointment"}
                {step === 2 && "Choose your doctor and specialty"}
                {step === 3 && "Please provide your contact information"}
                {step === 4 &&
                  "Review your appointment details before confirming"}
                {step === 5 && "Your appointment has been successfully booked"}
              </p>
            </div>

            <div className="p-8">
              {step === 1 && (
                <div className="space-y-8">
                  {/* Date Selection */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                      <Calendar className="w-5 h-5 text-blue-600" />
                      Select Date
                    </h3>
                    <div className="grid grid-cols-3 sm:grid-cols-7 gap-3">
                      {generateCalendarDays().map((date, index) => {
                        const isSelected =
                          appointmentData.date &&
                          appointmentData.date.toDateString() ===
                            date.toDateString();

                        return (
                          <button
                            key={index}
                            onClick={() =>
                              setAppointmentData({ ...appointmentData, date })
                            }
                            className={`p-3 rounded-xl text-center transition-all duration-200 border-2 ${
                              isSelected
                                ? "bg-gradient-to-r from-blue-600 to-teal-600 text-white border-blue-600 shadow-lg transform scale-105"
                                : "bg-gray-50 hover:bg-blue-50 border-gray-200 hover:border-blue-300 text-gray-700"
                            }`}
                          >
                            <div className="text-xs font-medium">
                              {formatDate(date)}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Time Selection */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                      <Clock className="w-5 h-5 text-blue-600" />
                      Available Time Slots
                    </h3>

                    {Object.entries(timeSlots).map(([period, slots]) => (
                      <div key={period} className="mb-6">
                        <h4 className="font-medium text-gray-700 mb-3 capitalize flex items-center gap-2">
                          <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                          {period}
                        </h4>
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                          {slots.map((time) => {
                            const isUnavailable =
                              unavailableSlots.includes(time);
                            const isSelected = appointmentData.time === time;

                            return (
                              <button
                                key={time}
                                onClick={() =>
                                  !isUnavailable &&
                                  setAppointmentData({
                                    ...appointmentData,
                                    time,
                                  })
                                }
                                disabled={isUnavailable}
                                className={`p-3 rounded-lg text-sm font-medium transition-all duration-200 border-2 ${
                                  isSelected
                                    ? "bg-gradient-to-r from-blue-600 to-teal-600 text-white border-blue-600 shadow-lg"
                                    : isUnavailable
                                    ? "bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed"
                                    : "bg-white hover:bg-blue-50 border-gray-200 hover:border-blue-300 text-gray-700"
                                }`}
                              >
                                {time}
                                {isUnavailable && (
                                  <div className="text-xs text-red-500 mt-1">
                                    Booked
                                  </div>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-8">
                  {/* Specialty Selection */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">
                      Select Specialty
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                      {[
                        "cardiology",
                        "dermatology",
                        "general",
                        "neurology",
                        "orthopedics",
                        "pediatrics",
                      ].map((specialty) => (
                        <button
                          key={specialty}
                          onClick={() =>
                            setAppointmentData({
                              ...appointmentData,
                              specialty,
                              doctor: "",
                            })
                          }
                          className={`p-4 rounded-xl text-center transition-all duration-200 border-2 capitalize ${
                            appointmentData.specialty === specialty
                              ? "bg-gradient-to-r from-blue-600 to-teal-600 text-white border-blue-600 shadow-lg"
                              : "bg-gray-50 hover:bg-blue-50 border-gray-200 hover:border-blue-300 text-gray-700"
                          }`}
                        >
                          <Stethoscope className="w-6 h-6 mx-auto mb-2" />
                          <div className="font-medium">{specialty}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Doctor Selection */}
                  {appointmentData.specialty && (
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">
                        Choose Doctor
                      </h3>
                      <div className="space-y-4">
                        {filteredDoctors.map((doctor) => (
                          <div
                            key={doctor.id}
                            onClick={() =>
                              setAppointmentData({
                                ...appointmentData,
                                doctor: doctor.name,
                              })
                            }
                            className={`p-6 rounded-xl cursor-pointer transition-all duration-200 border-2 ${
                              appointmentData.doctor === doctor.name
                                ? "border-blue-600 bg-blue-50 shadow-lg"
                                : "border-gray-200 hover:border-blue-300 hover:bg-gray-50"
                            }`}
                          >
                            <div className="flex items-center gap-4">
                              <img
                                src={doctor.image}
                                alt={doctor.name}
                                className="w-16 h-16 rounded-full object-cover border-4 border-white shadow-md"
                              />
                              <div className="flex-1">
                                <div className="flex items-center gap-3 mb-2">
                                  <h4 className="font-semibold text-lg text-gray-900">
                                    {doctor.name}
                                  </h4>
                                  {doctor.availableToday && (
                                    <span className="px-3 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full">
                                      Available Today
                                    </span>
                                  )}
                                </div>
                                <div className="flex items-center gap-6 text-sm text-gray-600">
                                  <div className="flex items-center gap-1">
                                    <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                                    <span className="font-medium">
                                      {doctor.rating}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-1">
                                    <Calendar className="w-4 h-4" />
                                    <span>{doctor.experience} experience</span>
                                  </div>
                                  <div className="flex items-center gap-1">
                                    <MapPin className="w-4 h-4" />
                                    <span>{doctor.location}</span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {step === 3 && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        value={appointmentData.patientName}
                        onChange={(e) =>
                          setAppointmentData({
                            ...appointmentData,
                            patientName: e.target.value,
                          })
                        }
                        placeholder="Enter your full name"
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none transition-colors duration-200"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        value={appointmentData.email}
                        onChange={(e) =>
                          setAppointmentData({
                            ...appointmentData,
                            email: e.target.value,
                          })
                        }
                        placeholder="Enter your email"
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none transition-colors duration-200"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      value={appointmentData.phone}
                      onChange={(e) =>
                        setAppointmentData({
                          ...appointmentData,
                          phone: e.target.value,
                        })
                      }
                      placeholder="Enter your phone number"
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none transition-colors duration-200"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Appointment Type *
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {["consultation", "follow-up", "checkup", "urgent"].map(
                        (type) => (
                          <button
                            key={type}
                            onClick={() =>
                              setAppointmentData({
                                ...appointmentData,
                                appointmentType: type,
                              })
                            }
                            className={`p-3 rounded-lg text-sm font-medium transition-all duration-200 border-2 capitalize ${
                              appointmentData.appointmentType === type
                                ? "bg-gradient-to-r from-blue-600 to-teal-600 text-white border-blue-600"
                                : "bg-gray-50 hover:bg-blue-50 border-gray-200 hover:border-blue-300 text-gray-700"
                            }`}
                          >
                            {type}
                          </button>
                        )
                      )}
                    </div>
                  </div>
                </div>
              )}

              {step === 4 && (
                <div className="space-y-8">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Reason for Visit *
                    </label>
                    <textarea
                      value={appointmentData.reason}
                      onChange={(e) =>
                        setAppointmentData({
                          ...appointmentData,
                          reason: e.target.value,
                        })
                      }
                      placeholder="Please describe your symptoms or reason for the visit"
                      rows={4}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none transition-colors duration-200 resize-none"
                    />
                  </div>

                  <div className="border-t border-gray-200 pt-8">
                    <h3 className="text-xl font-bold text-gray-900 mb-6">
                      Appointment Summary
                    </h3>
                    <div className="bg-gradient-to-r from-blue-50 to-teal-50 rounded-xl p-6 space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="flex justify-between">
                          <span className="text-gray-600 font-medium">
                            Date:
                          </span>
                          <span className="font-semibold text-gray-900">
                            {appointmentData.date?.toLocaleDateString()}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600 font-medium">
                            Time:
                          </span>
                          <span className="font-semibold text-gray-900">
                            {appointmentData.time}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600 font-medium">
                            Doctor:
                          </span>
                          <span className="font-semibold text-gray-900">
                            {appointmentData.doctor}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600 font-medium">
                            Specialty:
                          </span>
                          <span className="font-semibold text-gray-900 capitalize">
                            {appointmentData.specialty}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600 font-medium">
                            Patient:
                          </span>
                          <span className="font-semibold text-gray-900">
                            {appointmentData.patientName}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600 font-medium">
                            Type:
                          </span>
                          <span className="font-semibold text-gray-900 capitalize">
                            {appointmentData.appointmentType}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {step === 5 && (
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
                        <strong>Date:</strong>{" "}
                        {appointmentData.date?.toLocaleDateString()}
                      </p>
                      <p>
                        <strong>Time:</strong> {appointmentData.time}
                      </p>
                      <p>
                        <strong>Doctor:</strong> {appointmentData.doctor}
                      </p>
                      <p>
                        <strong>Reference ID:</strong>{" "}
                        <span className="font-mono bg-gray-100 px-2 py-1 rounded">
                          APT-
                          {Math.random()
                            .toString(36)
                            .substr(2, 9)
                            .toUpperCase()}
                        </span>
                      </p>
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
                      onClick={() => (window.location.href = "/")}
                      className="px-6 py-3 bg-gradient-to-r from-blue-600 to-teal-600 text-white rounded-xl hover:from-blue-700 hover:to-teal-700 transition-all duration-200 font-medium shadow-lg"
                    >
                      Back to Home
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Navigation Buttons */}
          {step < 5 && (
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
                onClick={step === 4 ? handleSubmit : handleNext}
                disabled={!canProceed()}
                className={`flex items-center gap-2 px-8 py-3 rounded-xl font-medium transition-all duration-200 min-w-[160px] justify-center ${
                  canProceed()
                    ? "bg-gradient-to-r from-blue-600 to-teal-600 text-white hover:from-blue-700 hover:to-teal-700 shadow-lg"
                    : "bg-gray-200 text-gray-400 cursor-not-allowed"
                }`}
              >
                {isSubmitting ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Booking...
                  </div>
                ) : step === 4 ? (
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

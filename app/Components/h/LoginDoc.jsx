"use client";
import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import axios from "axios"; // Add axios for API calls

const LoginDoc = () => {
  // State for email and password
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isClient, setIsClient] = useState(false); // Track if client-side

  // Email animation states
  const emailPlaceholder = "Enter your email";
  const [emailDisplayedText, setEmailDisplayedText] = useState("");
  const [emailIndex, setEmailIndex] = useState(0);
  const [emailAnimationActive, setEmailAnimationActive] = useState(true);

  // Password animation states
  const passwordPlaceholder = "Enter your password";
  const [passwordDisplayedText, setPasswordDisplayedText] = useState("");
  const [passwordIndex, setPasswordIndex] = useState(0);
  const [passwordAnimationActive, setPasswordAnimationActive] = useState(true);

  // Ensure animation runs after component mounts (client-side)
  useEffect(() => {
    setIsClient(true); // Set to true once the component has mounted
  }, []);

  // Email animation effect (runs only after client mount)
  useEffect(() => {
    if (!isClient || !emailAnimationActive) return;

    const typeEmail = () => {
      if (emailIndex < emailPlaceholder.length) {
        setEmailDisplayedText(
          (prev) => prev + emailPlaceholder.charAt(emailIndex)
        );
        setEmailIndex(emailIndex + 1);
      } else {
        setTimeout(() => {
          setEmailDisplayedText("");
          setEmailIndex(0);
        }, 1000);
      }
    };

    const emailInterval = setInterval(typeEmail, 100);
    return () => clearInterval(emailInterval);
  }, [emailIndex, emailAnimationActive, isClient]);

  // Password animation effect (runs only after client mount)
  useEffect(() => {
    if (!isClient || !passwordAnimationActive) return;

    const typePassword = () => {
      if (passwordIndex < passwordPlaceholder.length) {
        setPasswordDisplayedText(
          (prev) => prev + passwordPlaceholder.charAt(passwordIndex)
        );
        setPasswordIndex(passwordIndex + 1);
      } else {
        setTimeout(() => {
          setPasswordDisplayedText("");
          setPasswordIndex(0);
        }, 1000);
      }
    };

    const passwordInterval = setInterval(typePassword, 100);
    return () => clearInterval(passwordInterval);
  }, [passwordIndex, passwordAnimationActive, isClient]);

  // Handle input focus - stop animation
  const handleEmailFocus = () => {
    setEmailAnimationActive(false);
    setEmailDisplayedText("");
  };

  const handlePasswordFocus = () => {
    setPasswordAnimationActive(false);
    setPasswordDisplayedText("");
  };

  // Handle form submission
  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      // Sending the login credentials to the backend
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"}/api/auth/signin/doctor`, // Your backend endpoint for login
        { email, password },
        {
          withCredentials: true,
        }
      );

      // Check if the response is successful
      if (response.data.success) {
        // Store the token in localStorage (or in cookies for better security)
        localStorage.setItem("doctorToken", response.data.token);

        // Optionally set the token in cookies if you want better security
        // document.cookie = `doctorToken=${response.data.token}; path=/; secure; HttpOnly;`

        alert("Doctor logged in successfully");

        // Redirect the user to the dashboard after successful login
        window.location.href = "/doctor-dash"; // Or another page depending on your application
      }
    } catch (error) {
      // Catch any errors that occur during the request
      console.error("Login Error:", error);

      // Handle different types of error responses
      if (error.response) {
        // If the error has a response, it means the server returned an error
        setError(
          error.response?.data?.message || "An error occurred during login."
        );
      } else {
        // If no response is returned, show a generic error message
        setError("An unexpected error occurred. Please try again.");
      }
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="container mx-auto p-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-6 items-center max-w-6xl mx-auto">
          {/* Login Form */}
          <div className="bg-white border border-slate-300 rounded-2xl p-8 shadow-lg w-full max-w-md mx-auto">
            <div className="space-y-6">
              <div>
                <div className="grid grid-cols-2 items-center">
                  <h1 className="text-2xl font-semibold text-slate-900">
                    Doctor Log In
                  </h1>
                </div>
                <p className="text-slate-600 mt-4">
                  Log in to your account and explore CUET Medical Center.
                </p>
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-medium text-slate-900 mb-2">
                  Email
                </label>
                <div className="relative">
                  <input
                    type="email"
                    name="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    onFocus={handleEmailFocus}
                    className="w-full border border-slate-300 rounded-lg py-3 px-4 text-sm text-slate-900 outline-blue-600 placeholder-transparent"
                    placeholder=" "
                  />
                  {/* Animated placeholder */}
                  <span
                    className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400 text-sm pointer-events-none transition-opacity duration-500"
                    style={{
                      opacity:
                        emailAnimationActive && emailDisplayedText ? 1 : 0,
                    }}
                  >
                    {emailDisplayedText}
                  </span>
                </div>
              </div>

              {/* Password */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="block text-sm font-medium text-slate-900">
                    Password
                  </label>
                  <Link href="/forgot-password" className="text-sm text-blue-600 hover:underline">
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <input
                    type="password"
                    name="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    onFocus={handlePasswordFocus}
                    className="w-full border border-slate-300 rounded-lg py-3 px-4 text-sm text-slate-900 outline-blue-600 placeholder-transparent"
                    placeholder=" "
                  />
                  {/* Animated placeholder */}
                  <span
                    className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400 text-sm pointer-events-none transition-opacity duration-500"
                    style={{
                      opacity:
                        passwordAnimationActive && passwordDisplayedText
                          ? 1
                          : 0,
                    }}
                  >
                    {passwordDisplayedText}
                  </span>
                </div>
              </div>

              {/* Error message */}
              {error && <p className="text-red-500 text-sm">{error}</p>}

              {/* Submit Button */}
              <div className="pt-4">
                <Button
                  variant="default"
                  className="w-full py-3 text-[15px] font-medium tracking-wide shadow-lg hover:bg-blue-700 transition-colors"
                  onClick={handleLogin}
                >
                  Log In
                </Button>
              </div>

              {/* Sign Up */}
              <p className="text-center text-sm text-slate-600 mt-4">
                Don't have a Doctor account?
                <Link
                  href="/signup/doctor"
                  className="text-blue-600 font-medium hover:underline ml-1"
                >
                  Register here
                </Link>
              </p>
            </div>
          </div>

          <div className="text-center space-y-6 max-lg:mt-8">
            <img
              src="https://readymadeui.com/login-image.webp"
              alt="Login illustration"
              className="w-full max-lg:w-4/5 mx-auto rounded-lg"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginDoc;

"use client";
import React, { useEffect } from "react";
import { AlertCircle, ArrowLeft, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

const CheckoutFail = () => {
  useEffect(() => {
    // Auto-redirect after 10 seconds
    const timer = setTimeout(() => {
      window.location.href = "/signupPatient";
    }, 10000);

    return () => clearTimeout(timer);
  }, []);

  const handleRetry = () => {
    window.location.href = "/signupPatient";
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8F7F3]">
      <div className="bg-white border border-slate-300 rounded-2xl p-8 shadow-lg w-full max-w-md mx-auto text-center">
        <div className="mb-6">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-10 h-10 text-red-600" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 mb-2">
            Payment Failed
          </h1>
          <p className="text-slate-600">
            We were unable to process your payment. Please try again or use a
            different payment method.
          </p>
        </div>

        <div className="space-y-4">
          <Button
            onClick={handleRetry}
            className="w-full py-3 text-[15px] font-medium tracking-wide shadow-lg hover:bg-blue-700 transition-colors"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Try Again Sign Up
          </Button>

          <Link href="/">
            <Button
              variant="outline"
              className="w-full py-3 text-[15px] font-medium"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Home
            </Button>
          </Link>

          <p className="text-sm text-slate-500">
            Redirecting back in 10 seconds...
          </p>
        </div>
      </div>
    </div>
  );
};

export default CheckoutFail;

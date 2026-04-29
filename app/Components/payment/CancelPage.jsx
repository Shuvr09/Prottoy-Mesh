"use client";
import React, { useEffect } from "react";
import { XCircle, ArrowLeft, CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

const CheckoutCancel = () => {
  useEffect(() => {
    // Auto-redirect after 8 seconds
    const timer = setTimeout(() => {
      window.location.href = "/signupPatient";
    }, 8000);

    return () => clearTimeout(timer);
  }, []);

  const handleRetry = () => {
    window.location.href = "/signupPatient";
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8F7F3]">
      <div className="bg-white border border-slate-300 rounded-2xl p-8 shadow-lg w-full max-w-md mx-auto text-center">
        <div className="mb-6">
          <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <XCircle className="w-10 h-10 text-orange-600" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 mb-2">
            Payment Cancelled
          </h1>
          <p className="text-slate-600">
            Your payment was cancelled. You need to complete the payment to
            register your account.
          </p>
        </div>

        <div className="space-y-4">
          <Button
            onClick={handleRetry}
            className="w-full py-3 text-[15px] font-medium tracking-wide shadow-lg hover:bg-blue-700 transition-colors"
          >
            <CreditCard className="w-4 h-4 mr-2" />
            Try SignUp Again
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
            Returning to signup in 8 seconds...
          </p>
        </div>
      </div>
    </div>
  );
};

export default CheckoutCancel;

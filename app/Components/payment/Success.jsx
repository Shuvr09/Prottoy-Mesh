"use client";
import React, { useEffect } from "react";
import { CheckCircle, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const Success = () => {
  useEffect(() => {
    // Auto-redirect to signupPatient step 3 after 3 seconds
    const timer = setTimeout(() => {
      window.location.href = "/signupPatient?payment_status=success&step=3";
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  const handleContinue = () => {
    // Redirect to signupPatient step 3 with payment success status
    window.location.href = "/signupPatient?payment_status=success&step=3";
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8F7F3]">
      <div className="bg-white border border-slate-300 rounded-2xl p-8 shadow-lg w-full max-w-md mx-auto text-center">
        <div className="mb-6">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-10 h-10 text-green-600" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 mb-2">
            Payment Successful!
          </h1>
          <p className="text-slate-600">
            Your payment has been processed successfully. You will be redirected
            to complete your registration.
          </p>
        </div>

        <div className="space-y-4">
          <Button
            onClick={handleContinue}
            className="w-full py-3 text-[15px] font-medium tracking-wide shadow-lg hover:bg-blue-700 transition-colors"
          >
            Continue Registration
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>

          <p className="text-sm text-slate-500">
            Redirecting automatically in 3 seconds...
          </p>
        </div>
      </div>
    </div>
  );
};

export default Success;

"use client";
import { useState } from "react";

export default function CheckoutPage() {
  const [loading, setLoading] = useState(false);

  const handleCheckout = async () => {
    setLoading(true);

    // ✅ Redirect directly via browser, NOT using axios
    window.location.href = "http://localhost:5242/api/Cart/checkout";
  };

  return (
    <div style={{ padding: "2rem", textAlign: "center" }}>
      <h1>Checkout</h1>
      <button
        onClick={handleCheckout}
        disabled={loading}
        style={{
          backgroundColor: "#00b894",
          color: "white",
          padding: "12px 24px",
          fontSize: "18px",
          borderRadius: "8px",
          border: "none",
          cursor: loading ? "not-allowed" : "pointer",
        }}
      >
        {loading ? "Redirecting..." : "Pay Now"}
      </button>
    </div>
  );
}

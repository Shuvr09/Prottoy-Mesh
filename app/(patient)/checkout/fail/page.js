"use client";
import { useEffect, useState } from "react";

export default function Page() {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    // Wait until after hydration
    setIsMounted(true);
  }, []);

  if (!isMounted) return null;

  return (
    <div style={{ textAlign: "center", marginTop: "2rem" }}>
      <h1 style={{ color: "red" }}>❌ Payment Failed</h1>
      <p>Something went wrong. Please try again.</p>
    </div>
  );
}

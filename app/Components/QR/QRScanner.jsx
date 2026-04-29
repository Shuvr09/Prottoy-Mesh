"use client";
import { useEffect, useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";
import ScannedPatientCard from "./ScannedPatientCard";

export default function QRScanner() {
  const [scannedData, setScannedData] = useState(null);
  const [error, setError] = useState("");
  const [scanning, setScanning] = useState(false);
  const scannerRef = useRef(null);
  const html5QrRef = useRef(null);

  const startScanner = async () => {
    setError("");
    setScannedData(null);
    setScanning(true);

    try {
      const html5QrCode = new Html5Qrcode("qr-reader");
      html5QrRef.current = html5QrCode;

      await html5QrCode.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 250, height: 250 } },
        (decodedText) => {
          try {
            const data = JSON.parse(decodedText);
            setScannedData(data);
            html5QrCode.stop().catch(() => {});
            setScanning(false);
          } catch {
            setError("Invalid QR code format");
          }
        },
        () => {}
      );
    } catch (err) {
      setError("Camera access denied or not available");
      setScanning(false);
    }
  };

  const stopScanner = () => {
    if (html5QrRef.current) {
      html5QrRef.current.stop().catch(() => {});
    }
    setScanning(false);
  };

  useEffect(() => {
    return () => {
      if (html5QrRef.current) {
        html5QrRef.current.stop().catch(() => {});
      }
    };
  }, []);

  return (
    <div className="max-w-lg mx-auto">
      <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-lg">
        <h3 className="text-lg font-bold text-bd-green mb-1 text-center">QR স্ক্যানার</h3>
        <p className="text-xs text-gray-400 mb-4 text-center">Scan a patient QR code to view info</p>

        {error && (
          <div className="bg-red-50 text-bd-red text-sm p-3 rounded-xl border border-red-100 mb-4">{error}</div>
        )}

        <div id="qr-reader" ref={scannerRef} className="rounded-xl overflow-hidden mb-4" />

        <div className="flex gap-3">
          {!scanning ? (
            <button onClick={startScanner} className="flex-1 py-2.5 bg-bd-green text-white rounded-xl font-medium text-sm hover:bg-bd-green-dark transition-colors">
              📷 Start Scanner
            </button>
          ) : (
            <button onClick={stopScanner} className="flex-1 py-2.5 bg-bd-red text-white rounded-xl font-medium text-sm hover:bg-bd-red-dark transition-colors">
              ⏹ Stop Scanner
            </button>
          )}
        </div>
      </div>

      {scannedData && (
        <div className="mt-6">
          <ScannedPatientCard data={scannedData} />
        </div>
      )}
    </div>
  );
}

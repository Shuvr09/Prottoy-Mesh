"use client";
import QRScanner from "@/app/Components/QR/QRScanner";

export default function ScanPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900">QR স্ক্যান করুন</h1>
        <p className="text-gray-500 mt-1">Scan a patient&apos;s QR code to view their health information</p>
      </div>
      <QRScanner />
    </div>
  );
}

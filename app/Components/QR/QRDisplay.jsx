"use client";
import QRCode from "react-qr-code";
import { useRef } from "react";

export default function QRDisplay({ qrData, patientName }) {
  const printRef = useRef();

  const handlePrint = () => {
    const printContent = printRef.current;
    const win = window.open("", "", "width=400,height=600");
    win.document.write(`<html><head><title>QR Health Card — ${patientName}</title>
      <style>body{font-family:sans-serif;text-align:center;padding:40px}
      .card{border:2px solid #006A4E;border-radius:16px;padding:30px;max-width:320px;margin:auto}
      h2{color:#006A4E;margin:0 0 4px} .sub{color:#888;font-size:12px;margin-bottom:20px}
      .footer{color:#F42A41;font-size:10px;margin-top:16px;font-weight:bold}</style></head>
      <body><div class="card"><h2>প্রত্যয় মেশ</h2><p class="sub">Prottoy Mesh Health QR Card</p>
      ${printContent.innerHTML}<p style="font-size:14px;font-weight:bold;margin-top:12px">${patientName}</p>
      <p class="footer">Scan to view medical information</p></div></body></html>`);
    win.document.close();
    win.focus();
    win.print();
    win.close();
  };

  if (!qrData) return null;

  return (
    <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-lg text-center">
      <h3 className="text-lg font-bold text-bd-green mb-1">আপনার স্বাস্থ্য QR কোড</h3>
      <p className="text-xs text-gray-400 mb-4">Your Health QR Code — Scan to view info</p>
      <div ref={printRef} className="inline-block bg-white p-4 rounded-xl border-2 border-emerald-100">
        <QRCode value={qrData} size={200} fgColor="#006A4E" level="H" />
      </div>
      <p className="text-sm font-semibold text-gray-700 mt-3">{patientName}</p>
      <button onClick={handlePrint}
        className="mt-4 px-6 py-2 bg-bd-green text-white rounded-xl font-medium text-sm hover:bg-bd-green-dark transition-colors no-print">
        🖨️ Print QR Card
      </button>
    </div>
  );
}

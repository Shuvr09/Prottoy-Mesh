import React from "react";
import Link from "next/link";

function Footer() {
  return (
    <div>
      <footer className="footer bg-gray-50 text-base-content p-10">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <div className="w-10 h-10 rounded-full bg-bd-green flex items-center justify-center">
              <svg className="w-6 h-6 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 2L12 22M2 12L22 12" strokeLinecap="round" />
                <circle cx="12" cy="12" r="9" />
              </svg>
            </div>
            <div>
              <p className="text-lg font-bold text-bd-green leading-tight">প্রত্যয় মেশ</p>
              <p className="text-[9px] font-semibold text-bd-red tracking-widest uppercase">Prottoy Mesh</p>
            </div>
          </div>
          <p className="text-sm text-gray-500 max-w-xs">
            A centralized digital healthcare management system for Bangladesh.
            Connecting patients, doctors, and pharmacists nationwide.
          </p>
        </div>
        <nav>
          <h6 className="footer-title text-bd-green">Services</h6>
          <a className="link link-hover text-gray-600">Appointment Booking</a>
          <a className="link link-hover text-gray-600">QR Health Card</a>
          <a className="link link-hover text-gray-600">Medicine Management</a>
          <a className="link link-hover text-gray-600">Doctor Directory</a>
        </nav>
        <nav>
          <h6 className="footer-title text-bd-green">Important Links</h6>
          <a href="https://dghs.gov.bd" target="_blank" rel="noopener noreferrer" className="link link-hover text-gray-600">DGHS Bangladesh</a>
          <a href="https://mohfw.gov.bd" target="_blank" rel="noopener noreferrer" className="link link-hover text-gray-600">Ministry of Health</a>
          <a className="link link-hover text-gray-600">Emergency: 999</a>
          <a className="link link-hover text-gray-600">Health Hotline: 16263</a>
        </nav>
        <nav>
          <h6 className="footer-title text-bd-green">Legal</h6>
          <a className="link link-hover text-gray-600">Terms of Use</a>
          <a className="link link-hover text-gray-600">Privacy Policy</a>
          <a className="link link-hover text-gray-600">Data Protection</a>
        </nav>
      </footer>
      <footer className="footer bg-bd-green text-white border-t px-10 py-4">
        <aside className="grid-flow-col items-center">
          <p className="text-sm">
            © {new Date().getFullYear()} Prottoy Mesh — প্রত্যয় মেশ
            <br />
            <span className="text-emerald-200 text-xs">
              Centralized Healthcare Management System
            </span>
          </p>
        </aside>
        <nav className="md:place-self-center md:justify-self-end">
          <div className="flex flex-col md:flex-row gap-2 md:gap-3 items-center md:items-end">
            <span className="text-white text-sm font-medium">Developed by Suvra Chandra Das</span>
            <span className="hidden md:inline text-emerald-200">|</span>
            <span className="text-emerald-200 text-xs">🇧🇩 Made in Bangladesh</span>
          </div>
        </nav>
      </footer>
    </div>
  );
}

export default Footer;

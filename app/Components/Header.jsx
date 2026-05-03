"use client";
import { Link as ScrollLink } from "react-scroll";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Dialog,
  DialogPanel,
} from "@headlessui/react";
import { Bars3Icon, XMarkIcon } from "@heroicons/react/24/outline";
import { Button } from "@/components/ui/button";

export default function Header() {
  const pathname = usePathname();
  const hideNavLinks = ["/login", "/signup"];
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isHome = pathname === "/";

  return (
    <header className="bg-white border-b border-gray-100 sticky top-0 z-50">
      <nav
        aria-label="Global"
        className="mx-auto flex items-center justify-between py-2 px-6 lg:px-8 container"
      >
        {/* Logo */}
        <div className="flex lg:flex-1">
          <Link href="/" className="flex items-center gap-2 -m-1.5 p-1.5">
            <div className="w-10 h-10 rounded-full bg-bd-green flex items-center justify-center">
              <svg className="w-6 h-6 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 2L12 22M2 12L22 12" strokeLinecap="round" />
                <circle cx="12" cy="12" r="9" />
              </svg>
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-bold text-bd-green leading-tight">
                প্রত্যয় মেশ
              </span>
              <span className="text-[10px] font-semibold text-bd-red tracking-widest uppercase leading-tight">
                Prottoy Mesh
              </span>
            </div>
          </Link>
        </div>

        {/* Mobile hamburger */}
        <div className="flex lg:hidden">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="-m-2.5 inline-flex items-center justify-center rounded-md p-2.5 text-gray-700"
          >
            <span className="sr-only">Open main menu</span>
            <Bars3Icon aria-hidden="true" className="size-6" />
          </button>
        </div>

        {/* Desktop nav links */}
        {isHome && (
          <div className="hidden lg:flex lg:gap-x-8">
            <ScrollLink
              to="services"
              spy={true}
              smooth={true}
              duration={500}
              className="text-sm font-semibold text-gray-700 hover:text-bd-green cursor-pointer transition-colors"
            >
              Services
            </ScrollLink>
            <ScrollLink
              to="about"
              spy={true}
              smooth={true}
              duration={500}
              className="text-sm font-semibold text-gray-700 hover:text-bd-green cursor-pointer transition-colors"
            >
              About
            </ScrollLink>
            <Link
              href="/scan"
              className="text-sm font-semibold text-gray-700 hover:text-bd-green cursor-pointer transition-colors"
            >
              Scan QR
            </Link>
            <Link
              href="/alert-zone"
              className="text-sm font-semibold text-gray-700 hover:text-bd-green cursor-pointer transition-colors flex items-center gap-1"
            >
              <span className="text-xs">🗺️</span> Alert Zone
            </Link>
          </div>
        )}

        {/* Desktop auth buttons */}
        <div className="hidden lg:flex lg:flex-1 lg:justify-end gap-3">
          <Link href="/login">
            <Button
              variant="outline"
              className="border-bd-green text-bd-green hover:bg-bd-green hover:text-white transition-all duration-200"
            >
              Log In
            </Button>
          </Link>

          {/* Sign Up Dropdown */}
          <div className="dropdown dropdown-hover dropdown-end">
            <div tabIndex={0} role="button">
              <Button className="bg-bd-green text-white hover:bg-bd-green-dark shadow-lg shadow-emerald-500/20 transition-all duration-200">
                Sign Up
              </Button>
            </div>
            <ul
              tabIndex={0}
              className="dropdown-content menu bg-white rounded-xl z-[100] w-48 p-2 shadow-xl border border-gray-100 mt-1"
            >
              <li>
                <Link
                  href="/signup/patient"
                  className="text-gray-700 hover:bg-emerald-50 hover:text-bd-green rounded-lg p-3 transition-colors flex items-center gap-2"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  Patient
                </Link>
              </li>
              <li>
                <Link
                  href="/signup/doctor"
                  className="text-gray-700 hover:bg-emerald-50 hover:text-bd-green rounded-lg p-3 transition-colors flex items-center gap-2"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.26 10.147a60.438 60.438 0 0 0-.491 6.347A48.62 48.62 0 0 1 12 20.904a48.62 48.62 0 0 1 8.232-4.41 60.46 60.46 0 0 0-.491-6.347m-15.482 0a50.636 50.636 0 0 0-2.658-.813A59.906 59.906 0 0 1 12 3.493a59.903 59.903 0 0 1 10.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.717 50.717 0 0 1 12 13.489a50.702 50.702 0 0 1 7.74-3.342" />
                  </svg>
                  Doctor
                </Link>
              </li>
              <li>
                <Link
                  href="/signup/pharmacist"
                  className="text-gray-700 hover:bg-emerald-50 hover:text-bd-green rounded-lg p-3 transition-colors flex items-center gap-2"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 3.104v5.714a2.25 2.25 0 0 1-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 0 1 4.5 0m0 0v5.714c0 .597.237 1.17.659 1.591L19.8 15.3M14.25 3.104c.251.023.501.05.75.082M19.8 15.3l-1.57.393A9.065 9.065 0 0 1 12 15a9.065 9.065 0 0 0-6.23.693L5 14.5m14.8.8 1.402 1.402c1.232 1.232.65 3.318-1.067 3.611A48.309 48.309 0 0 1 12 21c-2.773 0-5.491-.235-8.135-.687-1.718-.293-2.3-2.379-1.067-3.61L5 14.5" />
                  </svg>
                  Pharmacist
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </nav>

      {/* Mobile menu */}
      <Dialog
        open={mobileMenuOpen}
        onClose={setMobileMenuOpen}
        className="lg:hidden"
      >
        <div className="fixed inset-0 z-10" />
        <DialogPanel className="fixed inset-y-0 right-0 z-50 w-full overflow-y-auto bg-white px-6 py-6 sm:max-w-sm sm:ring-1 sm:ring-gray-900/10">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2 -m-1.5 p-1.5">
              <div className="w-8 h-8 rounded-full bg-bd-green flex items-center justify-center">
                <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 2L12 22M2 12L22 12" strokeLinecap="round" />
                  <circle cx="12" cy="12" r="9" />
                </svg>
              </div>
              <span className="text-sm font-bold text-bd-green">Prottoy Mesh</span>
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="-m-2.5 rounded-md p-2.5 text-gray-700"
            >
              <span className="sr-only">Close menu</span>
              <XMarkIcon aria-hidden="true" className="size-6" />
            </button>
          </div>
          <div className="mt-6 flow-root">
            <div className="-my-6 divide-y divide-gray-200">
              <div className="space-y-1 py-6">
                <Link href="/" onClick={() => setMobileMenuOpen(false)} className="block rounded-lg px-3 py-2.5 text-base font-semibold text-gray-900 hover:bg-emerald-50">
                  Home
                </Link>
                <Link href="/scan" onClick={() => setMobileMenuOpen(false)} className="block rounded-lg px-3 py-2.5 text-base font-semibold text-gray-900 hover:bg-emerald-50">
                  Scan QR
                </Link>
                <Link href="/alert-zone" onClick={() => setMobileMenuOpen(false)} className="block rounded-lg px-3 py-2.5 text-base font-semibold text-gray-900 hover:bg-emerald-50">
                  🗺️ Alert Zone
                </Link>
              </div>
              <div className="py-6 space-y-1">
                <Link href="/login" onClick={() => setMobileMenuOpen(false)} className="block rounded-lg px-3 py-2.5 text-base font-semibold text-bd-green hover:bg-emerald-50">
                  Log In
                </Link>
                <Link href="/signup/patient" onClick={() => setMobileMenuOpen(false)} className="block rounded-lg px-3 py-2.5 text-base font-semibold text-gray-900 hover:bg-emerald-50">
                  Sign Up — Patient
                </Link>
                <Link href="/signup/doctor" onClick={() => setMobileMenuOpen(false)} className="block rounded-lg px-3 py-2.5 text-base font-semibold text-gray-900 hover:bg-emerald-50">
                  Sign Up — Doctor
                </Link>
                <Link href="/signup/pharmacist" onClick={() => setMobileMenuOpen(false)} className="block rounded-lg px-3 py-2.5 text-base font-semibold text-gray-900 hover:bg-emerald-50">
                  Sign Up — Pharmacist
                </Link>
              </div>
            </div>
          </div>
        </DialogPanel>
      </Dialog>
    </header>
  );
}

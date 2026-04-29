"use client";

import { Link as ScrollLink } from "react-scroll";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Dialog, DialogPanel } from "@headlessui/react";
import {
  Menu,
  X,
  User,
  Users,
  Shield,
  Bell,
  ShoppingCart,
  Moon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import logo from "@/public/image/logo2.png"; // Ensure you have a logo image in the public directory
import Image from "next/image";

export default function Header() {
  const pathname = usePathname();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="bg-white border-b border-gray-200">
      <nav
        aria-label="Global"
        className="mx-auto flex items-center justify-between py-1 px-6 lg:px-8 container"
      >
        {/* Logo Section */}
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2">
            <Image src={logo} alt="logo" width={90} height={40} />
          </Link>
        </div>

        {/* Mobile menu button */}

        {/* Right side - User actions */}
        <div className="flex items-center gap-4">
          {/* <Button variant="ghost" size="icon" className="relative">
            <Bell className="w-5 h-5 text-gray-600" />
          </Button> */}
          <Button variant="ghost" size="icon" className="relative">
            <ShoppingCart className="w-5 h-5 text-gray-600" />
            <Badge className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-gray-600 text-white text-xs flex items-center justify-center p-0">
              3
            </Badge>
          </Button>
          <Button variant="ghost" size="icon">
            <Moon className="w-5 h-5 text-gray-600" />
          </Button>

          {/* User Profile */}
          <div className="hidden lg:flex items-center gap-2">
            <Avatar className="w-8 h-8">
              <AvatarImage src="/placeholder.svg?height=32&width=32" />
              <AvatarFallback>D</AvatarFallback>
            </Avatar>
            <span className="text-blue-600 font-medium">Hello, Daulat</span>
          </div>
        </div>
      </nav>

      {/* Mobile Menu Dialog */}
      <Dialog
        open={mobileMenuOpen}
        onClose={setMobileMenuOpen}
        className="lg:hidden"
      >
        <div className="fixed inset-0 z-10" />
        <DialogPanel className="fixed inset-y-0 right-0 z-10 w-full overflow-y-auto bg-white px-6 py-6 sm:max-w-sm sm:ring-1 sm:ring-gray-900/10">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center">
                <Shield className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-green-600">ERES</span>
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="-m-2.5 rounded-md p-2.5 text-gray-700"
            >
              <span className="sr-only">Close menu</span>
              <X aria-hidden="true" className="size-6" />
            </button>
          </div>

          <div className="mt-6 flow-root">
            <div className="-my-6 divide-y divide-gray-500/10">
              <div className="space-y-2 py-6">
                <ScrollLink
                  to="doctor"
                  smooth={true}
                  duration={500}
                  className="-mx-3 block rounded-lg px-3 py-2 text-base/7 font-semibold text-gray-900 hover:bg-gray-50 cursor-pointer"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Doctor
                </ScrollLink>
                <ScrollLink
                  to="services"
                  smooth={true}
                  duration={500}
                  className="-mx-3 block rounded-lg px-3 py-2 text-base/7 font-semibold text-gray-900 hover:bg-gray-50 cursor-pointer"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Services
                </ScrollLink>
                <ScrollLink
                  to="about"
                  smooth={true}
                  duration={500}
                  className="-mx-3 block rounded-lg px-3 py-2 text-base/7 font-semibold text-gray-900 hover:bg-gray-50 cursor-pointer"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  About
                </ScrollLink>
              </div>

              <div className="py-6 space-y-2">
                <div className="text-sm font-medium text-gray-500 px-3">
                  Login
                </div>
                <Link
                  href="/logindoc"
                  className="-mx-3 flex items-center rounded-lg px-3 py-2 text-base/7 font-semibold text-gray-900 hover:bg-gray-50"
                >
                  <User className="w-4 h-4 mr-2" />
                  Doctor Login
                </Link>
                <Link
                  href="/login"
                  className="-mx-3 flex items-center rounded-lg px-3 py-2 text-base/7 font-semibold text-gray-900 hover:bg-gray-50"
                >
                  <Users className="w-4 h-4 mr-2" />
                  Patient Login
                </Link>

                <div className="text-sm font-medium text-gray-500 px-3 pt-4">
                  Sign Up
                </div>
                <Link
                  href="/signup/doctor"
                  className="-mx-3 flex items-center rounded-lg px-3 py-2 text-base/7 font-semibold text-indigo-600 hover:bg-indigo-50"
                >
                  <User className="w-4 h-4 mr-2" />
                  Doctor Sign Up
                </Link>
                <Link
                  href="/signup/patient"
                  className="-mx-3 flex items-center rounded-lg px-3 py-2 text-base/7 font-semibold text-indigo-600 hover:bg-indigo-50"
                >
                  <Users className="w-4 h-4 mr-2" />
                  Patient Sign Up
                </Link>
              </div>
            </div>
          </div>
        </DialogPanel>
      </Dialog>
    </header>
  );
}

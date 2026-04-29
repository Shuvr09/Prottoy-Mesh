"use client";
import { Button } from "@/components/ui/button";
import { MoveUpRight, Shield, QrCode, Stethoscope } from "lucide-react";
import Link from "next/link";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/pagination";
import { Autoplay, Pagination } from "swiper/modules";

function Banner() {
  return (
    <>
      <Swiper
        spaceBetween={30}
        centeredSlides={true}
        autoplay={{ delay: 6000, disableOnInteraction: false }}
        pagination={{ clickable: true }}
        modules={[Autoplay, Pagination]}
        className="mySwiper"
      >
        {/* Slide 1 — Main Hero */}
        <SwiperSlide>
          <div className="grid grid-cols-1 items-center md:grid-cols-2 gap-8 py-8">
            <div data-aos="fade-right" data-aos-duration="1200">
              <div className="inline-flex items-center gap-2 bg-emerald-50 text-bd-green px-4 py-1.5 rounded-full text-sm font-medium mb-4">
                <Shield size={14} />
                Trusted National Health Platform
              </div>
              <h1 className="text-5xl lg:text-6xl font-bold leading-tight text-gray-900">
                সবার জন্য{" "}
                <span className="text-bd-green">প্রত্যয় মেশ</span>
              </h1>
              <h2 className="text-2xl lg:text-3xl font-semibold text-gray-600 mt-2">
                Healthcare for{" "}
                <span className="text-bd-red">All Bangladeshis</span>
              </h2>
              <p className="text-lg py-4 md:pe-16 text-gray-500 leading-relaxed">
                A centralized digital healthcare platform connecting patients,
                doctors, and pharmacists. Book appointments, manage prescriptions,
                and carry your medical identity via QR code.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link href="/signup/patient">
                  <Button
                    size="lg"
                    className="bg-bd-green text-white hover:bg-bd-green-dark shadow-xl shadow-emerald-500/20"
                  >
                    <QrCode size={18} className="mr-2" />
                    Register as Patient
                  </Button>
                </Link>
                <Link href="/signup/doctor">
                  <Button size="lg" variant="secondary" className="border border-gray-200">
                    Join as Doctor <MoveUpRight size={18} className="ml-1" />
                  </Button>
                </Link>
              </div>
            </div>
            <div
              className="flex justify-center"
              data-aos="fade-left"
              data-aos-duration="1500"
            >
              <div className="relative w-72 h-72 lg:w-96 lg:h-96">
                {/* Decorative circles */}
                <div className="absolute inset-0 bg-gradient-to-br from-emerald-100 to-emerald-50 rounded-full animate-pulse" />
                <div className="absolute inset-4 bg-white rounded-full shadow-2xl flex items-center justify-center">
                  <div className="text-center">
                    <div className="w-20 h-20 mx-auto bg-bd-green rounded-2xl flex items-center justify-center mb-3 shadow-lg">
                      <svg className="w-12 h-12 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <path d="M12 2L12 22M2 12L22 12" strokeLinecap="round" />
                        <circle cx="12" cy="12" r="9" />
                      </svg>
                    </div>
                    <p className="text-2xl font-bold text-bd-green">
                      প্রত্যয় মেশ
                    </p>
                    <p className="text-xs text-gray-400 font-medium tracking-wider uppercase">
                      Prottoy Mesh
                    </p>
                  </div>
                </div>
                {/* Floating badges */}
                <div className="absolute top-8 -left-4 bg-white rounded-xl shadow-lg p-3 flex items-center gap-2 animate-bounce" style={{ animationDuration: "3s" }}>
                  <Stethoscope size={16} className="text-bd-green" />
                  <span className="text-xs font-semibold text-gray-700">10,000+ Doctors</span>
                </div>
                <div className="absolute bottom-12 -right-4 bg-white rounded-xl shadow-lg p-3 flex items-center gap-2 animate-bounce" style={{ animationDuration: "4s" }}>
                  <QrCode size={16} className="text-bd-red" />
                  <span className="text-xs font-semibold text-gray-700">QR Health ID</span>
                </div>
              </div>
            </div>
          </div>
        </SwiperSlide>

        {/* Slide 2 — QR Feature */}
        <SwiperSlide>
          <div className="grid grid-cols-1 items-center md:grid-cols-2 gap-8 py-8">
            <div>
              <h1 className="text-5xl lg:text-6xl font-bold leading-tight text-gray-900">
                Your Health,{" "}
                <span className="text-bd-green">One QR Code</span>
              </h1>
              <p className="text-lg py-4 md:pe-16 text-gray-500 leading-relaxed">
                Carry your complete medical identity in a single QR code. 
                Any doctor or pharmacist can scan it instantly — even offline —
                to view your blood group, conditions, and vital health data.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link href="/signup/patient">
                  <Button
                    size="lg"
                    className="bg-bd-green text-white hover:bg-bd-green-dark shadow-xl"
                  >
                    Get Your Health QR
                  </Button>
                </Link>
                <Link href="/scan">
                  <Button size="lg" variant="secondary" className="border border-gray-200">
                    Scan a QR <MoveUpRight size={18} className="ml-1" />
                  </Button>
                </Link>
              </div>
            </div>
            <div className="flex justify-center">
              <div className="relative w-72 h-72 lg:w-80 lg:h-80 bg-gradient-to-br from-red-50 to-emerald-50 rounded-3xl flex items-center justify-center shadow-inner">
                <div className="bg-white p-6 rounded-2xl shadow-2xl text-center">
                  <QrCode size={120} className="text-bd-green mx-auto" strokeWidth={1} />
                  <p className="text-sm font-bold text-gray-700 mt-3">Patient Health QR</p>
                  <p className="text-xs text-gray-400">Scan to view medical info</p>
                </div>
              </div>
            </div>
          </div>
        </SwiperSlide>
      </Swiper>

      {/* Trust badges */}
      <div className="container py-8">
        <div className="flex flex-wrap items-center justify-center gap-8 text-gray-400">
          <div className="flex items-center gap-2">
            <Shield size={20} className="text-bd-green" />
            <span className="text-sm font-medium">DGHS Aligned</span>
          </div>
          <div className="h-4 w-px bg-gray-200" />
          <div className="flex items-center gap-2">
            <svg className="w-5 h-5 text-bd-green" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z" />
            </svg>
            <span className="text-sm font-medium">End-to-End Secure</span>
          </div>
          <div className="h-4 w-px bg-gray-200" />
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium">🇧🇩 Made in Bangladesh</span>
          </div>
          <div className="h-4 w-px bg-gray-200" />
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium">64 Districts Covered</span>
          </div>
        </div>
      </div>
    </>
  );
}

export default Banner;

import React from "react";
import { QrCode, UserCheck, Pill, CalendarCheck } from "lucide-react";

const features = [
  {
    icon: QrCode,
    title: "QR Health Identity",
    titleBn: "কিউআর স্বাস্থ্য পরিচয়",
    description:
      "Every registered patient receives a unique QR code containing their medical profile. Works offline — any healthcare provider can scan it instantly.",
    color: "bg-emerald-50 text-bd-green",
  },
  {
    icon: UserCheck,
    title: "Verified Providers",
    titleBn: "যাচাইকৃত সেবাদাতা",
    description:
      "All doctors and pharmacists are verified through BMDC registration and drug license validation before they can access the platform.",
    color: "bg-red-50 text-bd-red",
  },
  {
    icon: CalendarCheck,
    title: "Smart Appointments",
    titleBn: "স্মার্ট অ্যাপয়েন্টমেন্ট",
    description:
      "Book appointments with conflict detection — the system automatically ensures 30-minute gaps between patients for quality consultations.",
    color: "bg-blue-50 text-blue-600",
  },
  {
    icon: Pill,
    title: "Medicine Management",
    titleBn: "ওষুধ ব্যবস্থাপনা",
    description:
      "Centralized medicine inventory with order tracking, stock management, and AI-powered medicine information lookup.",
    color: "bg-amber-50 text-amber-600",
  },
];

function Solution() {
  return (
    <div className="py-16" id="solution">
      <div className="text-center mb-12" data-aos="fade-up" data-aos-duration="800">
        <h2 className="text-lg font-medium text-bd-green mb-2">— কেন প্রত্যয় মেশ?</h2>
        <h1 className="text-3xl lg:text-4xl font-bold text-gray-900">
          Why Choose <span className="text-bd-green">Prottoy</span>{" "}
          <span className="text-bd-red">Mesh</span>?
        </h1>
        <p className="text-gray-500 mt-3 max-w-2xl mx-auto">
          A modern healthcare platform designed specifically for the needs of
          Bangladeshi citizens, powered by technology and built with trust.
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {features.map((feature, index) => {
          const Icon = feature.icon;
          return (
            <div
              key={index}
              className="flex gap-5 p-6 rounded-2xl border border-gray-100 hover:shadow-lg hover:border-emerald-100 transition-all duration-300 group"
              data-aos="fade-up"
              data-aos-duration="800"
              data-aos-delay={index * 150}
            >
              <div
                className={`w-14 h-14 rounded-xl flex items-center justify-center flex-shrink-0 ${feature.color} group-hover:scale-110 transition-transform`}
              >
                <Icon size={28} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900">{feature.title}</h3>
                <p className="text-xs text-bd-green font-medium mb-2">
                  {feature.titleBn}
                </p>
                <p className="text-sm text-gray-500 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default Solution;

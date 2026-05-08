import React from "react";

function AboutUs() {
  return (
    <div className="py-16" id="about">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
        <div data-aos="fade-right" data-aos-duration="1000">
          <h2 className="text-lg font-medium text-bd-green mb-2">— আমাদের সম্পর্কে</h2>
          <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 leading-tight mb-4">
            Building a <span className="text-bd-green">Healthier</span>{" "}
            <span className="text-bd-red">Bangladesh</span>
          </h1>
          <p className="text-gray-500 leading-relaxed mb-6">
            Prottoy Mesh is a centralized healthcare management platform
            designed to bridge the gap between patients and healthcare providers
            across Bangladesh. Our mission is to make quality healthcare
            accessible, transparent, and efficient for every citizen — from
            Dhaka to the remotest upazila.
          </p>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-emerald-50 p-4 rounded-xl">
              <p className="text-2xl font-bold text-bd-green">64</p>
              <p className="text-sm text-gray-600">Districts Covered</p>
            </div>
            <div className="bg-red-50 p-4 rounded-xl">
              <p className="text-2xl font-bold text-bd-red">490+</p>
              <p className="text-sm text-gray-600">Upazilas Connected</p>
            </div>
            <div className="bg-emerald-50 p-4 rounded-xl">
              <p className="text-2xl font-bold text-bd-green">QR</p>
              <p className="text-sm text-gray-600">Offline Health ID</p>
            </div>
            <div className="bg-red-50 p-4 rounded-xl">
              <p className="text-2xl font-bold text-bd-red">24/7</p>
              <p className="text-sm text-gray-600">Digital Access</p>
            </div>
          </div>
        </div>
        <div
          className="bg-gradient-to-br from-emerald-50 to-red-50 rounded-3xl p-10 text-center"
          data-aos="fade-left"
          data-aos-duration="1000"
        >
          <div className="w-24 h-24 mx-auto bg-bd-green rounded-2xl flex items-center justify-center mb-6 shadow-xl">
            <svg className="w-14 h-14 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M12 2L12 22M2 12L22 12" strokeLinecap="round" />
              <circle cx="12" cy="12" r="9" />
            </svg>
          </div>
          <h3 className="text-2xl font-bold text-bd-green mb-2">আমাদের লক্ষ্য</h3>
          <h4 className="text-lg font-semibold text-gray-700 mb-4">Our Mission</h4>
          <p className="text-gray-500 leading-relaxed text-sm">
            To provide a unified digital health ecosystem that empowers every
            Bangladeshi citizen with easy access to medical records, healthcare
            professionals, and essential medicines — ensuring no one is left
            behind in the journey toward universal health coverage.
          </p>
        </div>
      </div>
    </div>
  );
}

export default AboutUs;

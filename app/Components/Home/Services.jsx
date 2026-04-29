import React from "react";
import { Stethoscope, Heart, Brain, Bone, FlaskConical, Eye } from "lucide-react";

const services = [
  {
    title: "General Medicine",
    titleBn: "সাধারণ চিকিৎসা",
    description: "Comprehensive primary healthcare services including diagnosis, treatment, and preventive care for common ailments across Bangladesh.",
    icon: Stethoscope,
  },
  {
    title: "Cardiology",
    titleBn: "হৃদরোগ",
    description: "Expert cardiac care with advanced diagnostics for heart conditions, hypertension management, and cardiovascular health monitoring.",
    icon: Heart,
  },
  {
    title: "Neurology",
    titleBn: "স্নায়ুবিজ্ঞান",
    description: "Specialized neurological services for brain and nervous system disorders, including stroke management and epilepsy treatment.",
    icon: Brain,
  },
  {
    title: "Orthopedics",
    titleBn: "অর্থোপেডিক্স",
    description: "Complete bone and joint care — from fracture treatment to joint replacement surgeries and physiotherapy rehabilitation.",
    icon: Bone,
  },
  {
    title: "Pathology",
    titleBn: "প্যাথলজি",
    description: "Accurate diagnostic laboratory services with blood tests, biopsies, and disease screening across district-level health facilities.",
    icon: FlaskConical,
  },
  {
    title: "Ophthalmology",
    titleBn: "চক্ষুবিজ্ঞান",
    description: "Complete eye care services including vision testing, cataract surgery, and treatment of common eye conditions.",
    icon: Eye,
  },
];

function Services() {
  return (
    <div className="bg-bd-green py-20 px-6 lg:px-8 text-white rounded-3xl" id="services">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <h2 className="text-lg font-medium pb-2 text-emerald-200">
            — বিশেষায়িত সেবা
          </h2>
          <h1 className="text-3xl lg:text-4xl font-bold leading-tight">
            <span className="text-bd-red">Specialized</span> Healthcare Services
            Across Bangladesh
          </h1>
        </div>
        <div className="flex items-end">
          <p className="text-emerald-100 text-sm leading-relaxed">
            Prottoy Mesh connects you with specialist doctors in every major
            medical field. Find the right care at the right time, no matter where
            you are in Bangladesh.
          </p>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-12">
        {services.map((service, index) => {
          const Icon = service.icon;
          return (
            <div
              key={index}
              className="bg-white/10 backdrop-blur-sm p-8 rounded-2xl hover:bg-white hover:text-gray-900 cursor-pointer transition-all duration-500 group hover:shadow-2xl hover:scale-[1.02]"
              data-aos="zoom-in"
              data-aos-duration="800"
              data-aos-delay={index * 100}
            >
              <div className="w-12 h-12 bg-emerald-400/20 group-hover:bg-emerald-100 rounded-xl flex items-center justify-center mb-4 transition-colors">
                <Icon size={24} className="text-white group-hover:text-bd-green" />
              </div>
              <h2 className="text-xl font-bold pb-1">{service.title}</h2>
              <p className="text-xs text-emerald-200 group-hover:text-bd-green font-medium mb-2">
                {service.titleBn}
              </p>
              <p className="text-sm text-emerald-100 group-hover:text-gray-600 leading-relaxed">
                {service.description}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default Services;

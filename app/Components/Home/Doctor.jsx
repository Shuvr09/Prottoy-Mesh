import React from "react";

const doctors = [
  { name: "Dr. Sadia Khan", specialization: "Dentist", qualification: "MBBS, BDS, FCPS", img: "/image/female.jpg" },
  { name: "Dr. Ali Ahmed", specialization: "Medicine", qualification: "MBBS, FCPS (Medicine)", img: "/image/doc1.jpg" },
  { name: "Dr. Farhana Akter", specialization: "Cardiologist", qualification: "MBBS, MD (Cardiology)", img: "/image/doc2.jpg" },
  { name: "Dr. Harun Khan", specialization: "Gastroenterology", qualification: "MBBS, FCPS, MRCP", img: "/image/doc3.jpg" },
  { name: "Dr. Niyaz Murshed", specialization: "Cardiologist", qualification: "MBBS, FCPS (Medicine)", img: "/image/doc4.jpg" },
];

function Doctor() {
  return (
    <div className="container mx-auto my-10" id="doctor">
      <div className="text-center py-1 mb-6">
        <h2 className="text-lg font-medium text-bd-green mb-1">— আমাদের ডাক্তারগণ</h2>
        <h1 className="text-3xl font-bold">
          Our <span className="text-bd-green">Specialist</span> Doctors
        </h1>
      </div>
      <div className="relative">
        <div className="carousel rounded-box w-full gap-x-4 mt-6 mb-10">
          {doctors.map((doc, i) => (
            <div key={i} className="carousel-item">
              <div className="card bg-base-100 w-80 shadow-lg hover:shadow-xl cursor-pointer transition-all duration-300 hover:scale-[1.02] border border-gray-100 rounded-2xl overflow-hidden">
                <figure>
                  <img src={doc.img} alt={doc.name} className="w-full h-72 object-cover" />
                </figure>
                <div className="card-body rounded-b-2xl">
                  <h2 className="card-title text-gray-800">
                    {doc.name}
                    <div className="badge bg-bd-green text-white border-0 text-xs px-3 py-1">
                      {doc.specialization}
                    </div>
                  </h2>
                  <p className="text-sm text-gray-500">{doc.qualification}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Doctor;

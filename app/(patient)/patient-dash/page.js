import Dashboard from "@/app/Components/PatientDashboard/Dashboard";
import React from "react";
import Dropdown from "@/app/Components/PatientDashboard/Dropdown";

function page() {
  return (
    <div className="bg-gray-100">
      {/* <Dropdown/> */}
      <Dashboard />
    </div>
  );
}

export default page;

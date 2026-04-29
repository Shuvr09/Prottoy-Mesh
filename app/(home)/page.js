"use client";
import Banner from "../Components/Home/Banner";
import Solution from "../Components/Home/Solution";
import StatsCard from "../Components/Home/StatsCard";
import AboutUs from "../Components/Home/AboutUs";
import Services from "../Components/Home/Services";

import Footer from "../Components/Home/Footer";
import AOS from "aos";
import "aos/dist/aos.css";
import { useEffect } from "react";

export default function Home() {
  useEffect(() => {
    AOS.init();
  }, []);
  return (
    <>
      <div className="container mx-auto p-6 lg:px-8">
        <Banner />
        <StatsCard />
        <Solution />

        <Services />
        <AboutUs />
        <Footer />
      </div>
    </>
  );
}

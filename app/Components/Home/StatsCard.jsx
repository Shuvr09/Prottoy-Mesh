"use client";
import React, { useRef, useState, useEffect } from "react";
import CountUp from "react-countup";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";

const StatsCard = () => {
  const [stats, setStats] = useState([
    { label: "Patients", value: 0, icon: "👤" },
    { label: "Doctors", value: 0, icon: "🩺" },
    { label: "Pharmacists", value: 0, icon: "💊" },
    { label: "Districts", value: 64, icon: "🗺️" },
  ]);

  const cardRef = useRef(null);
  const [startCounting, setStartCounting] = useState(false);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"}/api/public/stats`);
        const data = await response.json();
        if (data.success) {
          setStats([
            { label: "Patients", value: data.stats.patients, icon: "👤" },
            { label: "Doctors", value: data.stats.doctors, icon: "🩺" },
            { label: "Pharmacists", value: data.stats.pharmacists, icon: "💊" },
            { label: "Districts", value: 64, icon: "🗺️" },
          ]);
        }
      } catch (error) {
        console.error("Failed to fetch stats:", error);
      }
    };
    fetchStats();

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setStartCounting(true);
          observer.disconnect();
        }
      },
      { threshold: 0.3 }
    );

    if (cardRef.current) {
      observer.observe(cardRef.current);
    }

    return () => {
      if (observer && observer.disconnect) observer.disconnect();
    };
  }, []);

  return (
    <div className="py-12">
      <Card
        ref={cardRef}
        className="w-full max-w-4xl mx-auto shadow-lg hover:shadow-2xl transition-shadow duration-300 border-t-4 border-t-bd-green"
        data-aos="zoom-in"
        data-aos-duration="1000"
      >
        <CardHeader>
          <CardTitle className="text-center text-2xl font-bold text-bd-green">
            জাতীয় স্বাস্থ্য পরিসংখ্যান
          </CardTitle>
          <CardDescription className="text-center text-gray-500">
            Prottoy Mesh — National Health Statistics
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {stats.map((stat, index) => (
              <div key={index} className="flex flex-col items-center">
                <span className="text-2xl mb-1">{stat.icon}</span>
                <span className="text-4xl font-bold text-bd-green">
                  {startCounting ? (
                    <CountUp end={stat.value} duration={4} separator="," />
                  ) : (
                    "0"
                  )}
                  +
                </span>
                <span className="text-sm text-muted-foreground font-medium">
                  {stat.label}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default StatsCard;

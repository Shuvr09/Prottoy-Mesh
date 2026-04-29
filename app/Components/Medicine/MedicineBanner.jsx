"use client";
import React from "react";
import RotatingText from "./RotatingText";
// Import Swiper React components
import { Swiper, SwiperSlide } from "swiper/react";
import medi1 from "@/public/image/medi1.png";
import medi2 from "@/public/image/medi2.png";
import medi3 from "@/public/image/medi3.png";
// Import Swiper styles
import "swiper/css";
import "swiper/css/pagination";
import { Button } from "@/components/ui/button";
import { MoveUpRight } from "lucide-react";
import Image from "next/image";
import ScrambledText from "./ScrambledText";

// import required modules
import { Pagination } from "swiper/modules";

export default function MedicalBanner() {
  return (
    <>
      <Swiper pagination={true} modules={[Pagination]} className="mySwiper bg-green-100">
        <SwiperSlide>
          <div className=" mx-auto px-6 ml-18 ">
            <div className=" grid grid-cols-1 items-center md:grid-cols-2">
              <div className="">
                <h1 className="text-7xl font-bold leading-tight">
                  <RotatingText
                    texts={["Authentic", "Reliable", "Certified", "Genuine"]}
                    mainClassName=" text-blue-800 overflow-hidden   rounded-lg"
                    staggerFrom={"last"}
                    initial={{ y: "100%" }}
                    animate={{ y: 0 }}
                    exit={{ y: "-120%" }}
                    staggerDuration={0.025}
                    splitLevelClassName="overflow-hidden pb-0.5 sm:pb-1 md:pb-1"
                    transition={{ type: "spring", damping: 30, stiffness: 400 }}
                    rotationInterval={3000}
                  />{" "}
                 <h1 className="text-6xl">Medicine
                  Shop</h1> 
                </h1>

                <p
                  className="text-lg py-4 md:pe-20"
                  data-aos="fade-right"
                  data-aos-duration="1200"
                  data-aos-easing="ease-in-out"
                >
                  <ScrambledText
                    className="scrambled-text-demo"
                    radius={100}
                    duration={1.2}
                    speed={0.5}
                    scrambleChars=".:"
                  >
                    Lorem ipsum dolor sit amet consectetur adipisicing elit.
                    Similique pariatur dignissimos porro eius quam doloremque et
                    enim velit nobis maxime.
                  </ScrambledText>
                </p>
                <div className="flex gap-5">
                  <Button
                    size="lg"
                    className="bg-blue-800 text-white hover:bg-blue-700 shadow-xl"
                  >
                    Explore Medicines
                  </Button>
                  <Button size="lg" variant="secondary">
                    Experience Medical Centre <MoveUpRight size={24} />{" "}
                  </Button>
                </div>
              </div>
              <div
                className="flex justify-center data"
                data-aos="fade-left"
                data-aos-duration="1500"
                data-aos-easing="ease-in-out"
              >
                <Image src={medi1} alt="img" width={300} height={200} />
              </div>
            </div>
          </div>
        </SwiperSlide>
         <SwiperSlide>
          <div className="container mx-auto px-6 ml-19 ">
            <div className=" grid grid-cols-1 items-center py-5 md:grid-cols-2">
              <div className="">
                <h1 className="text-7xl font-bold leading-tight">
                  <RotatingText
                    texts={["Authentic", "Reliable", "Certified", "Genuine"]}
                    mainClassName=" text-blue-800 overflow-hidden   rounded-lg"
                    staggerFrom={"last"}
                    initial={{ y: "100%" }}
                    animate={{ y: 0 }}
                    exit={{ y: "-120%" }}
                    staggerDuration={0.025}
                    splitLevelClassName="overflow-hidden pb-0.5 sm:pb-1 md:pb-1"
                    transition={{ type: "spring", damping: 30, stiffness: 400 }}
                    rotationInterval={3000}
                  />{" "}
                 <h1 className="text-6xl">Medicine
                  Shop</h1> 
                </h1>

                <p
                  className="text-lg py-4 md:pe-20"
                  data-aos="fade-right"
                  data-aos-duration="1200"
                  data-aos-easing="ease-in-out"
                >
                  <ScrambledText
                    className="scrambled-text-demo"
                    radius={100}
                    duration={1.2}
                    speed={0.5}
                    scrambleChars=".:"
                  >
                    Lorem ipsum dolor sit amet consectetur adipisicing elit.
                    Similique pariatur dignissimos porro eius quam doloremque et
                    enim velit nobis maxime.
                  </ScrambledText>
                </p>
                <div className="flex gap-5">
                  <Button
                    size="lg"
                    className="bg-blue-800 text-white hover:bg-blue-700 shadow-xl"
                  >
                    Explore Medicines
                  </Button>
                  <Button size="lg" variant="secondary">
                    Experience Medical Centre <MoveUpRight size={24} />{" "}
                  </Button>
                </div>
              </div>
              <div
                className="flex justify-center data"
                data-aos="fade-left"
                data-aos-duration="1500"
                data-aos-easing="ease-in-out"
              >
                <Image src={medi3} alt="img" width={500} height={300} className="p-6"/>
              </div>
            </div>
          </div>
        </SwiperSlide>
        
       
      </Swiper>
    </>
  );
}

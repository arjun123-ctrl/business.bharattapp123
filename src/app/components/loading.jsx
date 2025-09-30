"use client";
import React from "react";
export default function Loading() {
  return (
    <div className="relative w-full h-screen bg-[#e5e5e5] flex items-center justify-center overflow-hidden">
      {/* Rocket + Trail */}
      <div className="relative animate-[speeder_0.4s_linear_infinite]">
        {/* Rocket flames */}
        <span className="block absolute top-[-19px] left-[60px] h-[5px] w-[35px] bg-black rounded-[2px_10px_1px_0]">
          <span className="absolute h-[1px] w-[30px] bg-black animate-[fazer1_0.2s_linear_infinite]" />
          <span className="absolute top-[3px] h-[1px] w-[30px] bg-black animate-[fazer2_0.4s_linear_infinite]" />
          <span className="absolute top-[1px] h-[1px] w-[30px] bg-black animate-[fazer3_0.4s_linear_infinite] delay-[1s]" />
          <span className="absolute top-[4px] h-[1px] w-[30px] bg-black animate-[fazer4_1s_linear_infinite] delay-[1s]" />
        </span>

        {/* Rocket shape */}
        <div className="base relative">
          <span className="absolute w-0 h-0 border-t-[6px] border-b-[6px] border-transparent border-r-[100px] border-r-black">
            <span className="before:content-[''] before:absolute before:h-[22px] before:w-[22px] before:rounded-full before:bg-black before:-top-[16px] before:-right-[110px]" />
            <span className="after:content-[''] after:absolute after:w-0 after:h-0 after:border-t-0 after:border-b-[16px] after:border-r-[55px] after:border-transparent after:border-r-black after:-top-[16px] after:-right-[98px]" />
          </span>
          <div className="face absolute h-[12px] w-[20px] bg-black rounded-t-[20px] -rotate-[40deg] -top-[15px] -right-[125px]">
            <span className="after:content-[''] after:absolute after:h-[12px] after:w-[12px] after:bg-black after:top-[7px] after:right-[4px] after:rotate-[40deg] after:origin-center after:rounded-bl-[2px]" />
          </div>
        </div>
      </div>

      {/* Speed trail lines */}
      <div className="absolute inset-0">
        <span className="absolute top-[20%] h-[2px] w-[20%] bg-black animate-[lf_0.6s_linear_infinite] delay-[-5s]" />
        <span className="absolute top-[40%] h-[2px] w-[20%] bg-black animate-[lf2_0.8s_linear_infinite] delay-[-1s]" />
        <span className="absolute top-[60%] h-[2px] w-[20%] bg-black animate-[lf3_0.6s_linear_infinite]" />
        <span className="absolute top-[80%] h-[2px] w-[20%] bg-black animate-[lf4_0.5s_linear_infinite] delay-[-3s]" />
      </div>

      {/* Keyframes */}
      <style jsx>{`
        @keyframes speeder {
          0% {
            transform: translate(2px, 1px) rotate(0deg);
          }
          10% {
            transform: translate(-1px, -3px) rotate(-1deg);
          }
          20% {
            transform: translate(-2px, 0px) rotate(1deg);
          }
          30% {
            transform: translate(1px, 2px) rotate(0deg);
          }
          40% {
            transform: translate(1px, -1px) rotate(1deg);
          }
          50% {
            transform: translate(-1px, 3px) rotate(-1deg);
          }
          60% {
            transform: translate(-1px, 1px) rotate(0deg);
          }
          70% {
            transform: translate(3px, 1px) rotate(-1deg);
          }
          80% {
            transform: translate(-2px, -1px) rotate(1deg);
          }
          90% {
            transform: translate(2px, 1px) rotate(0deg);
          }
          100% {
            transform: translate(1px, -2px) rotate(-1deg);
          }
        }

        @keyframes fazer1 {
          0% {
            left: 0;
          }
          100% {
            left: -80px;
            opacity: 0;
          }
        }

        @keyframes fazer2 {
          0% {
            left: 0;
          }
          100% {
            left: -100px;
            opacity: 0;
          }
        }

        @keyframes fazer3 {
          0% {
            left: 0;
          }
          100% {
            left: -50px;
            opacity: 0;
          }
        }

        @keyframes fazer4 {
          0% {
            left: 0;
          }
          100% {
            left: -150px;
            opacity: 0;
          }
        }

        @keyframes lf {
          0% {
            left: 200%;
          }
          100% {
            left: -200%;
            opacity: 0;
          }
        }

        @keyframes lf2 {
          0% {
            left: 200%;
          }
          100% {
            left: -200%;
            opacity: 0;
          }
        }

        @keyframes lf3 {
          0% {
            left: 200%;
          }
          100% {
            left: -100%;
            opacity: 0;
          }
        }

        @keyframes lf4 {
          0% {
            left: 200%;
          }
          100% {
            left: -100%;
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
}

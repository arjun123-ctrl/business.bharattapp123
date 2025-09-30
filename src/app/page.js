"use client";

import { useEffect } from "react";
import WelcomeScreen from "./components/WelcomeScreen";



export default function Landing(params) {
  
  useEffect(() => {
    const timer = setTimeout(() => {
        window.location.href="/my-products/Home"
    }, 500); // Show splash screen for 3 seconds

    return () => clearTimeout(timer);
}, []);

  return(
    <WelcomeScreen/>
  )
}
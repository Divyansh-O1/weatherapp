// src/IntroScreen.jsx
import { motion } from "framer-motion";
import { useEffect, useState } from "react";

export default function IntroScreen({ onFinish }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onFinish(); // Notify parent after delay
    }, 2500); // show intro for 2.5 seconds

    return () => clearTimeout(timer);
  }, [onFinish]);

  return (
    <motion.div
      className="text-center text-white h-screen flex flex-col justify-center items-center bg-gradient-to-br from-blue-500 to-cyan-600"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1.5 }}
    >
      <h1 className="text-4xl font-bold mb-2">Weather App</h1>
      <p className="text-xl">Made by DIVYANSH</p>
    </motion.div>
  );
}

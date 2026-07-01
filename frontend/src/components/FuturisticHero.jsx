import React from 'react';
import { motion } from 'framer-motion';

export const FuturisticHero = () => {
  return (
    <div className="relative w-full h-[600px] flex items-center justify-center overflow-hidden bg-black rounded-3xl border border-zinc-800/50 mb-16">
      
      {/* Background radial gradient to give depth */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,0,0,0.1)_0%,transparent_60%)]" />

      {/* The 3D-like morphing glowing blob */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px]">
        {/* Deep red glow */}
        <motion.div 
          animate={{ 
            scale: [1, 1.2, 1],
            rotate: [0, 90, 0],
            borderRadius: ["40% 60% 70% 30%", "60% 40% 30% 70%", "40% 60% 70% 30%"]
          }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
          className="absolute inset-0 bg-red-600/40 blur-[80px]"
        />
        
        {/* Core textured shape */}
        <motion.div 
          animate={{ 
            rotate: [0, -180, -360],
            borderRadius: ["30% 70% 70% 30% / 30% 30% 70% 70%", "50% 50% 20% 80% / 25% 80% 20% 75%", "30% 70% 70% 30% / 30% 30% 70% 70%"]
          }}
          transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
          className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,#ff3333_0%,#990000_50%,#330000_100%)] shadow-[inset_0_0_50px_rgba(255,0,0,0.8)] overflow-hidden"
          style={{
            /* Striped pattern overlay to simulate the 3D scan lines */
            backgroundImage: `
              repeating-linear-gradient(
                45deg,
                transparent,
                transparent 10px,
                rgba(0,0,0,0.8) 10px,
                rgba(0,0,0,0.8) 20px
              ),
              radial-gradient(circle at 30% 30%, #ff3333 0%, #990000 50%, #330000 100%)
            `
          }}
        />

        {/* Floating particles/dots around the blob */}
        {[...Array(15)].map((_, i) => (
          <motion.div
            key={i}
            animate={{
              y: [0, -30, 0],
              x: [0, (Math.random() - 0.5) * 50, 0],
              opacity: [0, 1, 0]
            }}
            transition={{
              duration: 3 + Math.random() * 2,
              repeat: Infinity,
              delay: Math.random() * 2,
              ease: "easeInOut"
            }}
            className="absolute w-1.5 h-1.5 bg-red-500 rounded-full blur-[1px]"
            style={{
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
              boxShadow: '0 0 10px #ff0000'
            }}
          />
        ))}
      </div>

      {/* Main Text */}
      <motion.h1 
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 1.5, ease: "easeOut" }}
        className="relative z-10 text-5xl md:text-8xl font-black text-white tracking-tighter uppercase drop-shadow-[0_10px_30px_rgba(0,0,0,0.8)]"
      >
        Build Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-400 to-red-600">Dreams</span>
      </motion.h1>

      {/* Audio Wave Simulation at the bottom */}
      <div className="absolute bottom-24 flex items-center justify-center gap-1 w-full z-10">
        {[...Array(40)].map((_, i) => (
          <motion.div
            key={i}
            animate={{
              height: [4, 10 + Math.random() * 20, 4]
            }}
            transition={{
              duration: 0.5 + Math.random() * 0.5,
              repeat: Infinity,
              repeatType: "reverse",
              ease: "easeInOut",
              delay: Math.random() * 0.5
            }}
            className="w-1 bg-red-600 rounded-full shadow-[0_0_8px_#ff0000]"
          />
        ))}
      </div>

      {/* Scroll to explore Button */}
      <motion.a 
        href="#apis"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1, duration: 1 }}
        className="absolute bottom-8 z-10 px-6 py-2.5 rounded-full border border-zinc-700 bg-black/50 backdrop-blur-md text-white text-sm font-medium flex items-center gap-2 hover:bg-zinc-800 transition-colors"
      >
        Scroll to explore
        <motion.span
          animate={{ y: [0, 4, 0] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
        >
          ↓
        </motion.span>
      </motion.a>

    </div>
  );
};

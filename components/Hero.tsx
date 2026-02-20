
import React, { useRef } from 'react';
import { motion, useScroll, useTransform, useSpring } from 'framer-motion';
import { COLORS } from '../constants';

interface HeroProps {
  onEnter: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onEnter }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  const { scrollY } = useScroll();
  const springConfig = { stiffness: 100, damping: 30 };
  const mouseX = useSpring(0, springConfig);
  const mouseY = useSpring(0, springConfig);

  const handleMouseMove = (e: React.MouseEvent) => {
    const { clientX, clientY } = e;
    const { innerWidth, innerHeight } = window;
    const x = (clientX / innerWidth - 0.5) * 20; 
    const y = (clientY / innerHeight - 0.5) * 20;
    mouseX.set(x);
    mouseY.set(y);
  };

  return (
    <div 
      ref={containerRef}
      className="relative w-full h-screen overflow-hidden flex flex-col items-center justify-center cursor-pointer bg-[#19120F]"
      onMouseMove={handleMouseMove}
      onClick={onEnter}
    >
      {/* Background Liquid Simulation */}
      <div className="absolute inset-0 opacity-40">
        <motion.div 
            style={{ x: mouseX, y: mouseY, scale: 1.1 }}
            className="w-full h-full bg-[url('https://images.unsplash.com/photo-1509042239860-f550ce710b93?q=80&w=2574&auto=format&fit=crop')] bg-cover bg-center grayscale-[20%] sepia-[50%]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#19120F] via-[#19120F]/50 to-transparent" />
      </div>

      {/* Warm Glow Overlay */}
      <motion.div 
        style={{ x: useSpring(mouseX, { stiffness: 50 }), y: useSpring(mouseY, { stiffness: 50 }) }}
        className="absolute top-1/3 w-96 h-96 rounded-full blur-[120px] opacity-30 mix-blend-screen pointer-events-none"
        initial={{ backgroundColor: COLORS.CREMA_GOLD }}
        animate={{ 
          scale: [1, 1.1, 1], 
          opacity: [0.2, 0.4, 0.2] 
        }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Text Content */}
      <div className="relative z-10 text-center">
        <motion.h1 
          initial={{ opacity: 0, y: 20, letterSpacing: '0.5em' }}
          animate={{ opacity: 1, y: 0, letterSpacing: '0.2em' }}
          transition={{ duration: 1.5, delay: 0.5 }}
          className="text-crema-gold text-xs md:text-sm uppercase font-bold tracking-[0.3em] mb-6"
        >
          Coffee Alchemy
        </motion.h1>
        
        <motion.h2 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.5, delay: 0.8 }}
          className="text-6xl md:text-8xl font-black text-transparent bg-clip-text bg-gradient-to-br from-[#FDFBF7] to-[#A89F91] font-serif tracking-tighter"
        >
          液态<br />几何
        </motion.h2>
        
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2, duration: 1 }}
          className="mt-12"
        >
             <span className="text-[#A89F91] text-[10px] tracking-[0.2em] border-b border-[#A89F91]/30 pb-1">点击进入咖啡厅</span>
        </motion.div>
      </div>
    </div>
  );
};
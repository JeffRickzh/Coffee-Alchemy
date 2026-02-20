import React, { useState, useRef, useEffect } from 'react';
import { Hero } from './components/Hero';
import { MainMenu } from './components/MainMenu';
import { Galaxy } from './components/Galaxy';
import { Lab } from './components/Lab';
import { Wiki } from './components/Wiki';
import { Gallery } from './components/Gallery';
import { AppState, CoffeeRecipe } from './types';
import { AnimatePresence, motion } from 'framer-motion';
import { Volume2, VolumeX } from 'lucide-react';
import { COLORS } from './constants';

export default function App() {
  const [appState, setAppState] = useState<AppState>(AppState.HERO);
  const [selectedRecipe, setSelectedRecipe] = useState<CoffeeRecipe | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    if (audioRef.current) {
        audioRef.current.volume = 0.3;
    }
  }, []);

  const toggleMute = () => {
    if (audioRef.current) {
        if (isMuted) {
            audioRef.current.play();
            audioRef.current.muted = false;
        } else {
            audioRef.current.muted = true;
        }
        setIsMuted(!isMuted);
    }
  };

  const handleNavigate = (newState: AppState) => {
      setAppState(newState);
      if (audioRef.current && audioRef.current.paused && !isMuted) {
        audioRef.current.play().catch(e => console.log("Audio play blocked", e));
    }
  };
  
  const navigateToLab = (recipe: CoffeeRecipe | null) => {
    setSelectedRecipe(recipe);
    setAppState(AppState.LAB);
  };

  const navigateBack = () => {
    if (appState === AppState.LAB) setAppState(AppState.GALAXY);
    else if (appState === AppState.GALAXY || appState === AppState.WIKI || appState === AppState.GALLERY) setAppState(AppState.MENU);
    else setAppState(AppState.HERO);
  };

  // Determine global background to avoid flash
  const bg = appState === AppState.LAB ? COLORS.LAB_BG : COLORS.CANVAS;

  return (
    <main className="w-full h-full text-white overflow-hidden transition-colors duration-700" style={{ backgroundColor: bg }}>
        {/* Background Music - Gymnopédie No.1 by Erik Satie */}
        <audio ref={audioRef} loop>
            <source src="https://ia800504.us.archive.org/11/items/ErikSatieGymnopedieNo1/ErikSatieGymnopedieNo1.mp3" type="audio/mpeg" />
            <source src="https://upload.wikimedia.org/wikipedia/commons/3/36/Erik_Satie_-_Gymnopedie_No_1.ogg" type="audio/ogg" />
        </audio>
        
        {/* Audio Control - MOVED TO TOP RIGHT */}
        <div className="absolute top-6 right-6 z-50">
            <button 
                onClick={toggleMute}
                className={`p-2 rounded-full transition-colors backdrop-blur-md ${appState === AppState.LAB ? 'bg-[#3B2621]/10 text-[#3B2621] hover:bg-[#3B2621]/20' : 'bg-white/10 text-white/70 hover:text-white hover:bg-white/20'}`}
            >
                {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
            </button>
        </div>

      <AnimatePresence mode="wait">
        {appState === AppState.HERO && (
          <motion.div 
            key="hero"
            className="absolute inset-0"
            exit={{ opacity: 0, y: -50 }}
            transition={{ duration: 0.8 }}
          >
            <Hero onEnter={() => handleNavigate(AppState.MENU)} />
          </motion.div>
        )}

        {appState === AppState.MENU && (
          <motion.div 
            key="menu"
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            transition={{ duration: 0.5 }}
          >
            <MainMenu onNavigate={handleNavigate} />
          </motion.div>
        )}

        {appState === AppState.GALAXY && (
          <motion.div 
            key="galaxy"
            className="absolute inset-0"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Galaxy onSelectRecipe={navigateToLab} onBack={navigateBack} />
          </motion.div>
        )}

        {appState === AppState.LAB && (
           <motion.div 
             key="lab"
             className="absolute inset-0"
             initial={{ opacity: 0, y: 50 }}
             animate={{ opacity: 1, y: 0 }}
             exit={{ opacity: 0, y: 50 }}
             transition={{ duration: 0.5 }}
           >
             <Lab initialRecipe={selectedRecipe} onBack={navigateBack} />
           </motion.div>
        )}

        {appState === AppState.WIKI && (
           <motion.div 
             key="wiki"
             className="absolute inset-0"
             initial={{ opacity: 0, x: 50 }}
             animate={{ opacity: 1, x: 0 }}
             exit={{ opacity: 0, x: 50 }}
             transition={{ duration: 0.5 }}
           >
             <Wiki onBack={navigateBack} />
           </motion.div>
        )}

        {appState === AppState.GALLERY && (
           <motion.div 
             key="gallery"
             className="absolute inset-0"
             initial={{ opacity: 0, x: -50 }}
             animate={{ opacity: 1, x: 0 }}
             exit={{ opacity: 0, x: -50 }}
             transition={{ duration: 0.5 }}
           >
             <Gallery onBack={navigateBack} />
           </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
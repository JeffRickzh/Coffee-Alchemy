
import React from 'react';
import { motion } from 'framer-motion';
import { CoffeeRecipe } from '../types';
import { RECIPES, COLORS } from '../constants';
import { ChevronLeft } from 'lucide-react';

interface GalaxyProps {
  onSelectRecipe: (recipe: CoffeeRecipe | null) => void;
  onBack: () => void;
}

// Helper to render the specific icon for each coffee type
const RecipeIcon: React.FC<{ id: string }> = ({ id }) => {
    switch (id) {
        case 'espresso':
            return (
                <div className="w-12 h-12 rounded-full bg-[#19120F] flex items-center justify-center relative border border-white/10 overflow-hidden shadow-inner">
                    <div className="w-6 h-6 rounded-full bg-[#3B2621] shadow-[0_0_10px_#D4A017] border-2 border-[#D4A017]" />
                </div>
            );
        case 'americano':
            return (
                <div className="w-12 h-12 rounded-full bg-[#19120F] flex items-center justify-center relative border border-white/10 overflow-hidden">
                    <div className="absolute inset-0 bg-[#A4B8C4]/20" />
                    <div className="w-8 h-8 rounded-full bg-[#3B2621]/80 blur-sm" />
                </div>
            );
        case 'macchiato':
             return (
                <div className="w-12 h-12 rounded-full bg-[#3B2621] flex items-center justify-center relative border border-white/10 overflow-hidden shadow-inner">
                     <div className="w-3 h-3 rounded-full bg-white blur-[2px] absolute top-3 right-4" />
                </div>
            );
        case 'flat_white':
             return (
                <div className="w-12 h-12 rounded-full bg-[#E6DCC3] flex items-center justify-center relative border border-white/10 overflow-hidden">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-t from-[#C0A080] to-transparent opacity-50" />
                </div>
            );
        case 'cappuccino':
             return (
                <div className="w-12 h-12 rounded-full bg-[#3B2621] flex items-center justify-center relative border-4 border-[#FDFBF7] shadow-[inset_0_0_10px_rgba(0,0,0,0.5)] box-border">
                    <div className="w-6 h-6 rounded-full bg-[#C99E7E] opacity-80 blur-sm" />
                </div>
            );
        case 'latte':
             return (
                <div className="w-12 h-12 rounded-full bg-[#FDFBF7] flex items-center justify-center relative border border-white/10">
                    <div className="w-8 h-8 rounded-full bg-[#E5D2BC] blur-md" />
                </div>
            );
        case 'mocha':
             return (
                <div className="w-12 h-12 rounded-full bg-[#4A3728] flex items-center justify-center relative border border-white/10">
                     <div className="w-10 h-10 rounded-full border border-dashed border-[#8B4513]" />
                </div>
            );
        default:
            return <div className="w-12 h-12 rounded-full bg-white/10" />;
    }
};

export const Galaxy: React.FC<GalaxyProps> = ({ onSelectRecipe, onBack }) => {
  return (
    <div className="w-full h-screen bg-[#19120F] relative flex flex-col items-center justify-center overflow-hidden">
        {/* Navigation */}
        <div className="absolute top-0 left-0 w-full p-6 flex justify-between items-center z-20">
            <button 
                onClick={onBack}
                className="text-white/50 hover:text-white transition-colors flex items-center gap-2"
            >
                <ChevronLeft size={20} />
                <span className="text-xs uppercase tracking-widest">主菜单</span>
            </button>
        </div>

        {/* Ambient Background */}
        <div className="absolute inset-0 pointer-events-none">
             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-orange-900/10 blur-[100px] rounded-full" />
        </div>

        {/* Orbits */}
        <div className="absolute z-0 opacity-20">
             <motion.div 
                className="w-[600px] h-[600px] rounded-full border border-white/10"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ duration: 1.5, ease: "circOut" }}
             />
             <motion.div 
                className="w-[400px] h-[400px] rounded-full border border-white/10 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ duration: 1.2, ease: "circOut", delay: 0.1 }}
             />
        </div>

        <motion.div 
            className="text-center mb-12 z-10"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
        >
             <h2 className="text-3xl font-bold text-white mb-2 font-serif">咖啡星系</h2>
             <p className="text-[#A89F91] text-xs tracking-widest uppercase">选择配方或自由探索</p>
        </motion.div>

        <div className="grid grid-cols-4 gap-6 max-w-5xl z-10 p-4">
            {/* 1. Free Style Button */}
            <motion.button
                onClick={() => onSelectRecipe(null)}
                whileHover={{ scale: 1.05, backgroundColor: 'rgba(255,255,255,0.08)' }}
                whileTap={{ scale: 0.95 }}
                className="aspect-square rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md p-6 flex flex-col items-center justify-center gap-4 group transition-all"
            >
                 <div className="w-12 h-12 rounded-full border border-dashed border-white/30 group-hover:border-crema-gold group-hover:animate-spin transition-colors" />
                 <span className="text-white/80 font-medium text-sm">自由创作</span>
            </motion.button>

            {/* 2-8. Preset Recipes (7 total) */}
            {RECIPES.map((recipe, index) => (
                <motion.button
                    key={recipe.id}
                    onClick={() => onSelectRecipe(recipe)}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.1 }}
                    whileHover={{ scale: 1.05, backgroundColor: 'rgba(255,255,255,0.08)' }}
                    whileTap={{ scale: 0.95 }}
                    className="aspect-square rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md p-6 flex flex-col items-center justify-center gap-4 relative overflow-hidden group transition-all"
                >
                    <RecipeIcon id={recipe.id} />
                    
                    <div className="text-center">
                        <span className="text-white/90 font-medium text-sm block group-hover:text-crema-gold transition-colors font-serif">
                            {recipe.name.split('(')[0]}
                        </span>
                        <span className="text-[10px] text-white/40 uppercase tracking-widest mt-1 block">
                             {recipe.name.split('(')[1]?.replace(')', '') || 'Custom'}
                        </span>
                    </div>
                </motion.button>
            ))}
        </div>
    </div>
  );
};


import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence, LayoutGroup } from 'framer-motion';
import { IngredientType, CoffeeRecipe, FlavorProfile, GalleryItem, IngredientCategory, SpecificIngredient } from '../types';
import { COLORS, INGREDIENT_COLORS, INGREDIENT_PHYSICS, INGREDIENT_MENU, POETIC_LINES, FORTUNES } from '../constants';
import { ChevronLeft, RotateCcw, Sparkles, Camera, X, Loader2, Download, Save, Check } from 'lucide-react';
import { FlavorRadar } from './RadarChart';
import { analyzeBrew, generateCoffeeImage } from '../services/geminiService';
import { v4 as uuidv4 } from 'uuid';
import { saveItem } from '../services/db';

interface LabProps {
  initialRecipe: CoffeeRecipe | null;
  onBack: () => void;
}

// --- Constants ---
const MAX_VOLUME_ML = 300;

// --- Helper: Color Mixing ---
const hexToRgb = (hex: string) => {
  const shorthandRegex = /^#?([a-f\d])([a-f\d])([a-f\d])$/i;
  hex = hex.replace(shorthandRegex, (m, r, g, b) => {
    return r + r + g + g + b + b;
  });

  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : { r: 0, g: 0, b: 0 };
};

const rgbToHex = (r: number, g: number, b: number) => {
  return "#" + ((1 << 24) + (Math.round(r) << 16) + (Math.round(g) << 8) + Math.round(b)).toString(16).slice(1);
};

const mixColors = (baseColor: string, baseVol: number, newColor: string, newVol: number) => {
  if (baseVol <= 0.1 && newVol <= 0) return baseColor;
  if (baseVol <= 0.1) return newColor;
  if (newVol <= 0) return baseColor;

  const c1 = hexToRgb(baseColor);
  const c2 = hexToRgb(newColor);
  const total = baseVol + newVol;

  const r = (c1.r * baseVol + c2.r * newVol) / total;
  const g = (c1.g * baseVol + c2.g * newVol) / total;
  const b = (c1.b * baseVol + c2.b * newVol) / total;

  return rgbToHex(r, g, b);
};

// --- Helper: Canvas Composition for Saving ---
const createCompositeImage = async (
    imageSrc: string, 
    flavor: FlavorProfile, 
    detectedName: string,
    composition: Record<IngredientType, number>
): Promise<string> => {
    return new Promise((resolve, reject) => {
        const canvas = document.createElement('canvas');
        // Set canvas size (1200x600 for a nice 2:1 aspect ratio card)
        const width = 1200;
        const height = 600;
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        
        if (!ctx) {
            reject("Canvas context failed");
            return;
        }

        const img = new Image();
        img.crossOrigin = "anonymous";
        
        img.onload = () => {
            // 1. Draw Coffee Image (Left Half)
            ctx.drawImage(img, 0, 0, 600, 600);

            // 2. Draw Receipt Background (Right Half)
            ctx.fillStyle = '#FFFBF0'; // Paper color
            ctx.fillRect(600, 0, 600, 600);
            
            // Optional: Add simple noise/texture overlay hint
            ctx.fillStyle = 'rgba(25, 18, 15, 0.03)';
            for(let i=0; i<3000; i++) {
                 ctx.fillRect(600 + Math.random()*600, Math.random()*600, 2, 2);
            }

            // 3. Draw Text
            ctx.fillStyle = '#19120F';
            ctx.textBaseline = 'top';

            // Title
            ctx.font = 'bold 30px sans-serif'; 
            ctx.textAlign = 'center';
            ctx.fillText("COFFEE ALCHEMY", 900, 40);

            // Date
            ctx.font = '16px monospace';
            const dateStr = new Date().toLocaleString('zh-CN');
            ctx.fillText(dateStr, 900, 80);
            
            // Divider
            ctx.fillText("--------------------------------", 900, 100);

            // Coffee Name
            ctx.font = 'bold 48px serif';
            ctx.fillText(flavor.name || detectedName, 900, 140);

            // Tags
            if (flavor.tags && flavor.tags.length > 0) {
                 ctx.font = '16px sans-serif';
                 ctx.fillStyle = '#555';
                 ctx.fillText(flavor.tags.join("   "), 900, 200);
            }

            // Composition (Chinese Mapping)
            const ING_CN: Record<string, string> = {
                espresso: "浓缩咖啡",
                milk: "香醇牛奶",
                foam: "绵密奶泡",
                water: "纯净水",
                syrup: "风味糖浆",
                powder: "特调粉末"
            };

            ctx.font = '14px monospace';
            ctx.fillStyle = '#333';
            ctx.textAlign = 'left';
            let yPos = 240;
            (Object.entries(composition) as [string, number][]).forEach(([key, val]) => {
                if (val > 1) {
                    const cnName = ING_CN[key] || key;
                    // Manual padding for alignment since monospace works poorly with mixed CN/EN in canvas
                    const spacing = "　".repeat(Math.max(0, 6 - cnName.length)); 
                    ctx.fillText(`${cnName}${spacing} ... ${Math.round(val)}ml`, 720, yPos);
                    yPos += 25;
                }
            });

            // Description (Multiline)
            ctx.font = 'italic 20px serif';
            ctx.fillStyle = '#3B2621';
            ctx.textAlign = 'center';
            const desc = flavor.description || "";
            // Simple word wrap
            const words = desc.split('');
            let line = '';
            let lineY = 400;
            const maxWidth = 450;
            for(let n = 0; n < words.length; n++) {
                const testLine = line + words[n];
                const metrics = ctx.measureText(testLine);
                if (metrics.width > maxWidth && n > 0) {
                    ctx.fillText(line, 900, lineY);
                    line = words[n];
                    lineY += 30;
                } else {
                    line = testLine;
                }
            }
            ctx.fillText(line, 900, lineY);

            // Fortune
            ctx.font = 'bold 16px serif';
            ctx.fillStyle = '#19120F';
            ctx.fillText(`运势：${flavor.fortune}`, 900, 520);

            // Footer
            ctx.font = '10px sans-serif';
            ctx.fillStyle = '#999';
            ctx.fillText("THANK YOU FOR VISITING", 900, 560);

            resolve(canvas.toDataURL('image/png'));
        };

        img.onerror = (e) => reject(e);
        img.src = imageSrc;
    });
};

// --- Local Poetic Engine ---
const generatePoeticProfile = (
    composition: Record<IngredientType, number>, 
    currentName: string,
    specificsUsed: string[]
): FlavorProfile => {
    // 1. Calculate Stats
    // Cast to number[] to fix 'unknown' type error in reduce
    const total = (Object.values(composition) as number[]).reduce((a, b) => a + b, 0) || 1;
    const espressoRatio = (composition.espresso / total);
    const milkRatio = (composition.milk + composition.foam) / total;
    const syrupRatio = composition.syrup / total;
    const waterRatio = composition.water / total;

    // Base stats
    let bitterness = Math.round(espressoRatio * 90 + waterRatio * 20);
    let sweetness = Math.round(milkRatio * 40 + syrupRatio * 100);
    let body = Math.round(milkRatio * 70 + composition.espresso * 0.5); // simplified
    let acidity = Math.round(espressoRatio * 40 + (specificsUsed.includes('pour_over') ? 30 : 0));

    // Clamp
    bitterness = Math.min(100, Math.max(0, bitterness));
    sweetness = Math.min(100, Math.max(0, sweetness));
    body = Math.min(100, Math.max(0, body));
    acidity = Math.min(100, Math.max(0, acidity));

    // 2. Determine Category (Gentle, Calm, Intense)
    let category: 'gentle' | 'calm' | 'intense' = 'calm';
    if (bitterness > 60 || acidity > 60) category = 'intense';
    else if (sweetness > 60 || milkRatio > 0.6) category = 'gentle';

    // 3. Pick random line (Randomized every time)
    const lines = POETIC_LINES[category];
    const description = lines[Math.floor(Math.random() * lines.length)];

    // 4. Pick random fortune (Randomized every time)
    const fortunes = FORTUNES[category];
    const fortune = fortunes[Math.floor(Math.random() * fortunes.length)];

    // 5. Generate Tags
    const tags = [];
    if (sweetness > 60) tags.push("#甜感主导");
    if (body > 60) tags.push("#丝滑乳感");
    if (bitterness > 70) tags.push("#强烈冲击");
    if (category === 'gentle') tags.push("#温柔治愈");
    if (specificsUsed.includes('lemon_juice')) tags.push("#清新柑橘");
    if (specificsUsed.includes('cocoa')) tags.push("#微苦回甘");
    if (specificsUsed.includes('sea_salt_foam')) tags.push("#咸甜交织");
    if (specificsUsed.includes('coconut')) tags.push("#热带风情");
    if (specificsUsed.includes('dark_roast')) tags.push("#深烘焙");

    // 6. Dynamic Naming for Freestyle
    // Always attempt to generate a name if it's a default or already generated one
    let dynamicName = currentName;
    const isGenerated = currentName === "自由创作" || currentName === "准备就绪" || currentName.includes("特调") || currentName.includes("圆舞曲") || currentName.includes("印象");
    
    if (isGenerated) {
        const adjectives = category === 'gentle' ? ['晨曦', '温柔', '丝绒', '白昼', '棉花'] : category === 'intense' ? ['午夜', '深渊', '烈焰', '雷霆', '极夜'] : ['静谧', '大地', '森林', '微风', '初秋'];
        const nouns = ['特调', '圆舞曲', '印象', '诗篇', '回响', '幻境'];
        const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
        const noun = nouns[Math.floor(Math.random() * nouns.length)];
        dynamicName = `${adj}${noun}`;
    }

    return {
        name: dynamicName,
        bitterness,
        sweetness,
        body,
        acidity,
        description,
        fortune,
        tags
    };
};

// --- Powder Visuals ---
const PowderStream: React.FC<{ color: string }> = ({ color }) => {
    const particles = Array.from({ length: 24 }).map((_, i) => ({
        id: i,
        delay: Math.random() * 0.5,
        duration: 0.8 + Math.random() * 0.5,
        xOffset: Math.random() * 40 - 20, 
        size: 2 + Math.random() * 3
    }));

    return (
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-0 h-full pointer-events-none z-30">
             {particles.map(p => (
                 <motion.div 
                    key={p.id}
                    initial={{ y: -10, x: 0, opacity: 0, rotate: 0 }}
                    animate={{ 
                        y: 300,
                        x: p.xOffset, 
                        opacity: [0, 1, 0],
                        rotate: 360
                    }}
                    transition={{
                        duration: p.duration,
                        repeat: Infinity,
                        delay: p.delay,
                        ease: "linear"
                    }}
                    style={{ 
                        width: p.size, 
                        height: p.size, 
                        backgroundColor: color,
                        borderRadius: '50%',
                        position: 'absolute'
                    }}
                 />
             ))}
        </div>
    );
};

// --- Liquid Stream Visuals ---
const LiquidStream: React.FC<{ color: string, width: number, opacity: number, fillPercent: number }> = ({ color, width, opacity, fillPercent }) => {
    // Determine the height of the stream relative to container.
    // If fillPercent is 0 (empty), height should be ~100% (to bottom).
    // If fillPercent is 50, height should be ~50%.
    // We add a small buffer (e.g., 2-3%) to ensure it visually connects with the surface.
    const streamHeight = Math.max(0, 100 - fillPercent + 3);

    return (
        <motion.div
            initial={{ height: 0 }}
            animate={{ 
                height: `${streamHeight}%`,
                width: Math.max(2, width),
                opacity: opacity,
                backgroundColor: color
            }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ 
                height: { duration: 0.1 }, // Fast update for height
                width: { type: "spring", stiffness: 300, damping: 20 },
                opacity: { duration: 0.2 },
                backgroundColor: { duration: 0.2 }
            }}
            className="absolute top-0 left-1/2 -translate-x-1/2 z-30 origin-top"
            style={{ 
                boxShadow: `0 0 5px ${color}`
            }}
        >
             <motion.div 
                 className="w-full h-full opacity-30"
                 style={{ background: 'linear-gradient(to bottom, transparent 0%, rgba(255,255,255,0.4) 50%, transparent 100%)', backgroundSize: '100% 20px' }}
                 animate={{ backgroundPosition: '0 200px' }}
                 transition={{ repeat: Infinity, duration: 0.5, ease: "linear" }}
             />
        </motion.div>
    );
};

export const Lab: React.FC<LabProps> = ({ initialRecipe, onBack }) => {
  // --- Simulation State ---
  const [liquidVolume, setLiquidVolume] = useState(0);
  const [liquidColor, setLiquidColor] = useState<string>(INGREDIENT_COLORS.water); 
  const [foamVolume, setFoamVolume] = useState(0);
  const [composition, setComposition] = useState<Record<IngredientType, number>>({
    espresso: 0, milk: 0, foam: 0, water: 0, syrup: 0, powder: 0
  });

  // Track specific subtypes used for tagging (e.g. 'oat_milk', 'lemon')
  const [specificsUsed, setSpecificsUsed] = useState<Set<string>>(new Set());

  // Physics State Ref (Source of Truth)
  const physicsState = useRef({
      liquidVolume: 0,
      foamVolume: 0,
      liquidColor: INGREDIENT_COLORS.water,
      composition: { espresso: 0, milk: 0, foam: 0, water: 0, syrup: 0, powder: 0 }
  });

  // Pouring State
  const [activePour, setActivePour] = useState<SpecificIngredient | null>(null);
  const pourLoopRef = useRef<number | null>(null);

  // Menu State
  const [selectedCategory, setSelectedCategory] = useState<IngredientCategory>('coffee'); // Default to coffee for Tab view

  // --- UI/AI State ---
  const [detectedName, setDetectedName] = useState<string>('空杯');
  const [flavor, setFlavor] = useState<FlavorProfile>({ 
    bitterness: 0, acidity: 0, body: 0, sweetness: 0, description: "杯中空无一物，只有期待。", name: "准备就绪", fortune: "今日暂无运势。" 
  });
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  
  // --- Image Gen State ---
  const [showImageModal, setShowImageModal] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [loadingStep, setLoadingStep] = useState<string>("");
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'success' | 'error'>('idle');

  // Initialize from recipe
  useEffect(() => {
    if (initialRecipe) {
      // 1. Calculate composition from recipe
      const newComposition = { espresso: 0, milk: 0, foam: 0, water: 0, syrup: 0, powder: 0 };
      let newLiquidVol = 0;
      let newFoamVol = 0;
      let newLiquidColor: string | null = null;
      
      const newSpecifics = new Set<string>();

      // Sum ratios to normalize ideal volume
      const totalRatio = Object.values(initialRecipe.ratios).reduce((a, b) => a + (b || 0), 0);
      const scale = totalRatio > 0 ? (initialRecipe.idealVolume / totalRatio) : 1;

      Object.entries(initialRecipe.ratios).forEach(([type, ratio]) => {
          if (!ratio) return;
          const amount = ratio * scale;
          const ingType = type as IngredientType;
          newComposition[ingType] = amount;

          // Default mappings for specific tags
          if (ingType === 'espresso') newSpecifics.add('dark_roast');
          if (ingType === 'milk') newSpecifics.add('whole_milk');
          if (ingType === 'syrup') newSpecifics.add('syrup');
          if (ingType === 'powder') newSpecifics.add('cocoa');

          // Handle Physics Vol
          if (ingType === 'foam' || ingType === 'powder') {
              newFoamVol += amount;
          } else {
              // Mix Color
              const ingColor = INGREDIENT_COLORS[ingType];
              if (!newLiquidColor) {
                  newLiquidColor = ingColor;
              } else {
                  newLiquidColor = mixColors(newLiquidColor, newLiquidVol, ingColor, amount);
              }
              newLiquidVol += amount;
          }
      });

      // Update Physics Ref
      physicsState.current = {
          liquidVolume: newLiquidVol,
          foamVolume: newFoamVol,
          liquidColor: newLiquidColor || INGREDIENT_COLORS.water,
          composition: newComposition
      };

      // Update React State
      setLiquidVolume(newLiquidVol);
      setFoamVolume(newFoamVol);
      setLiquidColor(newLiquidColor || INGREDIENT_COLORS.water);
      setComposition(newComposition);
      setSpecificsUsed(newSpecifics);
      setDetectedName(initialRecipe.name);

      // Trigger initial flavor profile
      const initialFlavor = generatePoeticProfile(newComposition, initialRecipe.name, Array.from(newSpecifics));
      setFlavor(initialFlavor);

    } else {
      // Freestyle Mode initialization
      setDetectedName("自由创作");
      handleReset();
    }
  }, [initialRecipe]);

  // --- Physics Loop ---
  const updatePhysics = useCallback(() => {
    if (!activePour) return;

    const baseType = activePour.baseType;
    const physics = INGREDIENT_PHYSICS[baseType];
    const flowRate = physics.flowRate * activePour.flowRateModifier;
    
    // Safety check for max volume
    const currentTotal = physicsState.current.liquidVolume + physicsState.current.foamVolume;
    if (currentTotal >= MAX_VOLUME_ML) {
        setActivePour(null);
        return;
    }

    // Update Refs (Physics Source of Truth)
    if (baseType === 'foam' || baseType === 'powder') {
       physicsState.current.foamVolume += flowRate;
       physicsState.current.composition[baseType] += flowRate;
    } else {
       // Liquid mixing
       const prevVol = physicsState.current.liquidVolume;
       physicsState.current.liquidColor = mixColors(
           physicsState.current.liquidColor, 
           prevVol, 
           activePour.color, 
           flowRate
       );
       physicsState.current.liquidVolume += flowRate;
       // Add to specific type count
       physicsState.current.composition[baseType] += flowRate;
    }

    // Add specific tag
    setSpecificsUsed(prev => new Set(prev).add(activePour.id));

    // Sync to React State for render
    setLiquidVolume(physicsState.current.liquidVolume);
    setLiquidColor(physicsState.current.liquidColor);
    setFoamVolume(physicsState.current.foamVolume);
    setComposition({...physicsState.current.composition});

    pourLoopRef.current = requestAnimationFrame(updatePhysics);
  }, [activePour]);

  useEffect(() => {
    if (activePour) {
      pourLoopRef.current = requestAnimationFrame(updatePhysics);
    }
    return () => {
      if (pourLoopRef.current) cancelAnimationFrame(pourLoopRef.current);
    };
  }, [activePour, updatePhysics]);

  const handlePourStart = (ingredient: SpecificIngredient) => {
      setActivePour(ingredient);
  };

  const handlePourEnd = () => {
      setActivePour(null);
  };

  const handleReset = () => {
      physicsState.current = {
          liquidVolume: 0,
          foamVolume: 0,
          liquidColor: INGREDIENT_COLORS.water,
          composition: { espresso: 0, milk: 0, foam: 0, water: 0, syrup: 0, powder: 0 }
      };
      setLiquidVolume(0);
      setFoamVolume(0);
      setComposition({ espresso: 0, milk: 0, foam: 0, water: 0, syrup: 0, powder: 0 });
      setDetectedName(initialRecipe ? initialRecipe.name : "自由创作");
      setGeneratedImage(null);
      setSpecificsUsed(new Set());
      setFlavor({ 
        bitterness: 0, acidity: 0, body: 0, sweetness: 0, description: "杯中空无一物，只有期待。", name: "准备就绪", fortune: "今日暂无运势。" 
      });
  };

  const handleAnalyze = async () => {
      setIsAnalyzing(true);
      
      // Force a small delay to feel like processing
      await new Promise(r => setTimeout(r, 600));

      // Use local poetic engine.
      // NOTE: We pass 'detectedName' but the function might override it if it's "Free Style"
      const localProfile = generatePoeticProfile(composition, detectedName, Array.from(specificsUsed));
      setFlavor(localProfile);
      
      // If the engine generated a new dynamic name, update it for image gen
      if (localProfile.name && localProfile.name !== detectedName) {
          setDetectedName(localProfile.name);
      }
      
      setIsAnalyzing(false);
  };

  const handleGenerateImage = async () => {
      setShowImageModal(true);
      setIsGeneratingImage(true);
      setLoadingStep("正在构思光影...");
      
      // Generate prompt
      const prompt = `
        Hyper-realistic professional macro photography of a ${detectedName || 'specialty coffee'} in a clear, handleless glass cup.
        
        Composition:
        - ${Math.round(composition.espresso)}ml Espresso
        - ${Math.round(composition.milk)}ml Milk
        - ${Math.round(composition.foam)}ml Foam
        - ${Math.round(composition.syrup + composition.water)}ml Water/Syrup
        
        Style Requirements:
        - Homogeneous mixture, completely blended liquid, smooth color gradient.
        - NO distinct horizontal layers, NO separation between milk and coffee.
        - A smooth, unified liquid texture with natural swirls (ombre effect).
        - Photorealistic, 8k resolution, macro lens.
        - NO measurement lines, NO beaker markings, NO scientific scales on the glass.
        - Soft, warm cinematic lighting, elegant cafe atmosphere.
        - The liquid should look organic and delicious, mixed perfectly.
      `;

      try {
        const img = await generateCoffeeImage(prompt);
        if (img) setGeneratedImage(img);
        else setLoadingStep("生成失败，请重试");
      } catch (e) {
        setLoadingStep("连接错误");
      } finally {
        setIsGeneratingImage(false);
      }
  };

  const handleSaveToGallery = async () => {
     if (generatedImage && saveStatus === 'idle') {
        setSaveStatus('saving');
        try {
            const composite = await createCompositeImage(generatedImage, flavor, detectedName, composition);
            const newItem: GalleryItem = {
                id: uuidv4(),
                imageData: composite,
                name: flavor.name || detectedName,
                date: Date.now()
            };
            await saveItem(newItem);
            
            // Success Feedback
            setSaveStatus('success');
            setTimeout(() => setSaveStatus('idle'), 2500);

        } catch (e) {
            console.error("Save failed", e);
            setSaveStatus('error');
            setTimeout(() => setSaveStatus('idle'), 2000);
        }
     }
  };

  const handleDownload = async () => {
      if (generatedImage) {
          try {
              const composite = await createCompositeImage(generatedImage, flavor, detectedName, composition);
              const link = document.createElement('a');
              link.href = composite;
              link.download = `coffee-alchemy-${Date.now()}.png`;
              document.body.appendChild(link);
              link.click();
              document.body.removeChild(link);
          } catch (e) {
              console.error("Download failed", e);
          }
      }
  };

  const totalVol = liquidVolume + foamVolume;
  const liquidHeightPercent = (liquidVolume / MAX_VOLUME_ML) * 100;
  const foamHeightPercent = (foamVolume / MAX_VOLUME_ML) * 100;
  const fillPercent = Math.min(100, (totalVol / MAX_VOLUME_ML) * 100);

  return (
    <div className="w-full h-screen bg-[#F4E4D0] flex relative overflow-hidden text-[#3B2621]">
      
      {/* --- COLUMN 1: LEFT PANEL (Analysis & Radar) --- */}
      <div className="w-[20%] min-w-[240px] h-full flex flex-col justify-center px-6 relative z-10 border-r border-[#3B2621]/5 bg-[#F4E4D0]/50 backdrop-blur-sm">
          {/* Back Button */}
          <button 
              onClick={onBack} 
              className="absolute top-8 left-8 flex items-center gap-2 text-[#3B2621]/60 hover:text-[#3B2621] transition-colors"
          >
              <ChevronLeft size={20} />
              <span className="font-serif text-sm">实验室</span>
          </button>

          {/* Radar Chart Container */}
          <div className="w-full aspect-square max-h-[220px] mb-8 mt-12 opacity-90 hover:opacity-100 transition-opacity">
               <FlavorRadar data={flavor} />
          </div>

          {/* Flavor Text Content */}
          <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              key={flavor.name + flavor.description} // Re-animate when description changes
              className="space-y-4 pr-2"
          >
              <h1 className="text-4xl font-serif font-black text-[#3B2621] tracking-tight leading-none">
                  {flavor.name}
              </h1>
              <p className="text-sm font-serif text-[#3B2621]/80 leading-relaxed text-justify border-l-2 border-[#3B2621]/10 pl-3">
                  {flavor.description}
              </p>
              
              {/* Tags */}
              <div className="flex flex-wrap gap-2 pt-2">
                  {flavor.tags?.slice(0, 3).map(t => (
                      <span key={t} className="text-[10px] uppercase border border-[#3B2621]/20 px-2 py-1 rounded-sm text-[#3B2621]/60">
                          {t}
                      </span>
                  ))}
              </div>
          </motion.div>

          {/* Analyze Button */}
          <div className="mt-8">
              <button 
                  onClick={handleAnalyze} 
                  disabled={isAnalyzing}
                  className="flex items-center gap-2 bg-[#3B2621] text-[#F4E4D0] px-5 py-3 rounded-full font-bold text-xs shadow-lg hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed group w-full justify-center"
              >
                  {isAnalyzing ? <Loader2 size={16} className="animate-spin"/> : <Sparkles size={16} className="group-hover:text-[#D4A017] transition-colors"/>}
                  <span>AI 诗人品鉴</span>
              </button>
          </div>
      </div>

      {/* --- COLUMN 2: CENTER PANEL (Cup & Controls) --- */}
      <div className="flex-1 h-full relative flex flex-col items-center justify-center bg-gradient-to-b from-white/20 to-transparent">
          
          {/* Floating Controls (Top Right of Center Area) */}
          <div className="absolute top-10 right-10 flex gap-4 z-20">
               <button onClick={handleReset} className="w-12 h-12 rounded-full border border-[#3B2621]/20 flex items-center justify-center hover:bg-[#3B2621] hover:text-[#F4E4D0] transition-colors bg-[#F4E4D0]/80 backdrop-blur-sm shadow-sm" title="倒掉重做">
                  <RotateCcw size={20} />
               </button>
               <button 
                onClick={handleGenerateImage}
                disabled={totalVol < 10}
                className="w-12 h-12 rounded-full border border-[#3B2621]/20 flex items-center justify-center hover:bg-[#3B2621] hover:text-[#F4E4D0] transition-colors bg-[#F4E4D0]/80 backdrop-blur-sm shadow-sm disabled:opacity-50" 
                title="纪念此刻"
               >
                  <Camera size={20} />
               </button>
          </div>

          {/* Cup Simulation */}
          <div className="relative flex items-center justify-center">
               {/* Glass Container - Resized to ~75% for elegance (w-64 h-96 approx) */}
               <div className="relative w-[16rem] h-[24rem] border-x-4 border-b-6 border-[#3B2621]/15 bg-white/5 backdrop-blur-[2px] rounded-b-[3rem] shadow-2xl overflow-hidden z-10 transition-all duration-500">
                   {/* Liquid Layer */}
                   <motion.div 
                        className="absolute bottom-0 left-0 w-full"
                        style={{ 
                            height: `${liquidHeightPercent}%`, 
                            backgroundColor: liquidColor,
                        }}
                        transition={{ type: "spring", stiffness: 100, damping: 20 }}
                   />
                   
                   {/* Foam Layer */}
                   <motion.div 
                        className="absolute left-0 w-full"
                        style={{ 
                            bottom: `${liquidHeightPercent}%`, 
                            height: `${foamHeightPercent}%`,
                            backgroundColor: '#FFFFFF',
                            opacity: 0.95
                        }}
                   />

                   {/* Highlights/Reflections */}
                   <div className="absolute inset-0 bg-gradient-to-r from-white/20 via-transparent to-white/5 pointer-events-none" />
                   <div className="absolute top-0 right-4 w-4 h-full bg-white/10 blur-xl pointer-events-none" />
                   
                   {/* Pour Streams */}
                   <AnimatePresence>
                        {activePour && (
                            activePour.baseType === 'powder' ? (
                                <PowderStream key="powder" color={activePour.color} />
                            ) : (
                                <LiquidStream 
                                    key="liquid"
                                    color={activePour.color} 
                                    width={activePour.viscosityModifier * 8} 
                                    opacity={activePour.baseType === 'water' ? 0.6 : 1}
                                    fillPercent={fillPercent}
                                />
                            )
                        )}
                   </AnimatePresence>
               </div>
               
               {/* Shadow */}
               <div className="absolute -bottom-8 w-40 h-3 bg-[#3B2621]/20 rounded-full blur-lg" />
          </div>
      </div>

      {/* --- COLUMN 3: RIGHT SIDEBAR (Ingredients - Replaced with Tab View) --- */}
      <div className="w-[240px] h-full bg-[#F4E4D0] border-l border-[#3B2621]/10 flex flex-col z-20 shadow-[-10px_0_30px_rgba(59,38,33,0.03)]">
           <div className="p-6 border-b border-[#3B2621]/10 flex items-center justify-center">
               <h3 className="font-serif font-bold text-[#3B2621] text-xl tracking-widest">原料台</h3>
           </div>

           {/* Tabs */}
           <div className="flex w-full border-b border-[#3B2621]/10 bg-[#FFFBF0]">
               {(['coffee', 'milk', 'sweet', 'flavor'] as IngredientCategory[]).map(cat => (
                   <button
                       key={cat}
                       onClick={() => setSelectedCategory(cat)}
                       className={`flex-1 py-4 text-lg transition-colors relative flex justify-center items-center ${selectedCategory === cat ? 'bg-[#3B2621]/5 text-[#3B2621]' : 'text-[#3B2621]/40 hover:bg-[#3B2621]/5'}`}
                   >
                        {cat === 'coffee' && '☕'}
                        {cat === 'milk' && '🥛'}
                        {cat === 'sweet' && '🍯'}
                        {cat === 'flavor' && '🍋'}
                        {selectedCategory === cat && (
                            <motion.div layoutId="tab-indicator" className="absolute bottom-0 left-0 w-full h-1 bg-[#3B2621]" />
                        )}
                   </button>
               ))}
           </div>
           
           {/* List - Scrollable with bottom padding to prevent cut-off */}
           <div className="flex-1 overflow-y-auto p-4 space-y-3 no-scrollbar pb-32">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={selectedCategory}
                        initial={{ opacity: 0, x: 10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -10 }}
                        transition={{ duration: 0.2 }}
                        className="space-y-3"
                    >
                        {INGREDIENT_MENU[selectedCategory].map(item => (
                            <motion.button
                                key={item.id}
                                onMouseDown={() => handlePourStart(item)}
                                onMouseUp={handlePourEnd}
                                onMouseLeave={handlePourEnd}
                                onTouchStart={() => handlePourStart(item)}
                                onTouchEnd={handlePourEnd}
                                whileTap={{ scale: 0.95 }}
                                className="w-full py-4 rounded-xl text-base font-bold transition-all select-none border border-[#3B2621]/10 bg-white hover:bg-[#3B2621] hover:text-[#F4E4D0] text-[#3B2621] shadow-sm text-center"
                            >
                                {item.name}
                            </motion.button>
                        ))}
                    </motion.div>
                </AnimatePresence>
           </div>
      </div>

      {/* --- Modals --- */}
      
      {/* Generated Image Modal */}
      <AnimatePresence>
        {showImageModal && (
            <motion.div
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-md"
            >
                <motion.div 
                    initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }}
                    className="bg-[#FFFBF0] rounded-2xl max-w-5xl w-full overflow-hidden shadow-2xl flex flex-col md:flex-row max-h-[90vh]"
                >
                    {/* Left: Image Area */}
                    <div className="w-full md:w-1/2 bg-black flex items-center justify-center relative aspect-square md:h-auto">
                        {isGeneratingImage ? (
                            <div className="text-white/50 flex flex-col items-center gap-4">
                                <Loader2 size={32} className="animate-spin" />
                                <span className="text-sm font-light tracking-widest">{loadingStep}</span>
                            </div>
                        ) : generatedImage ? (
                            <img src={generatedImage} alt="AI Coffee" className="w-full h-full object-cover" />
                        ) : (
                            <div className="text-white/30">生成失败</div>
                        )}
                        
                        {/* Close Button Mobile */}
                        <button onClick={() => setShowImageModal(false)} className="absolute top-4 right-4 text-white md:hidden bg-black/20 p-2 rounded-full"><X /></button>
                    </div>

                    {/* Right: Receipt/Details */}
                    <div className="w-full md:w-1/2 p-8 flex flex-col relative bg-[url('https://www.transparenttextures.com/patterns/cream-paper.png')]">
                         <button onClick={() => setShowImageModal(false)} className="absolute top-6 right-6 text-[#3B2621]/50 hover:text-[#3B2621] hidden md:block"><X /></button>
                         
                         <div className="flex-1 flex flex-col items-center text-center space-y-6 overflow-y-auto no-scrollbar py-4">
                             <div className="border-b-2 border-dotted border-[#3B2621]/20 w-full pb-6">
                                <h2 className="text-3xl font-serif font-black text-[#3B2621] mb-2">{flavor.name}</h2>
                                <p className="text-xs font-mono text-[#3B2621]/60">{new Date().toLocaleString('zh-CN')}</p>
                             </div>

                             <div className="space-y-4">
                                 <p className="text-lg font-serif italic text-[#3B2621]/80 leading-relaxed px-4">
                                     “{flavor.description}”
                                 </p>
                                 <div className="flex flex-wrap gap-2 justify-center">
                                     {flavor.tags?.map(t => (
                                         <span key={t} className="text-[10px] uppercase border border-[#3B2621]/20 px-2 py-1 rounded-sm text-[#3B2621]/60">
                                             {t}
                                         </span>
                                     ))}
                                 </div>
                             </div>

                             <div className="w-full bg-[#3B2621]/5 p-6 rounded-lg my-4">
                                 <h3 className="text-sm font-bold text-[#3B2621] mb-4 uppercase tracking-widest">今日运势</h3>
                                 <p className="font-serif text-[#D4A017] font-bold text-lg">{flavor.fortune}</p>
                             </div>
                             
                             {/* Receipt Composition List */}
                             <div className="w-full text-left text-xs font-mono text-[#3B2621]/60 space-y-1 pl-8 border-l-2 border-[#3B2621]/10">
                                {Object.entries(composition).map(([key, rawVal]) => {
                                    const val = rawVal as number;
                                    if (val <= 1) return null;
                                    const ING_CN: Record<string, string> = {
                                        espresso: "浓缩咖啡",
                                        milk: "香醇牛奶",
                                        foam: "绵密奶泡",
                                        water: "纯净水",
                                        syrup: "风味糖浆",
                                        powder: "特调粉末"
                                    };
                                    return (
                                        <div key={key} className="flex justify-between">
                                            <span>{ING_CN[key] || key}</span>
                                            <span>{Math.round(val)}ml</span>
                                        </div>
                                    );
                                })}
                             </div>
                         </div>

                         {/* Actions */}
                         <div className="mt-6 flex gap-4 pt-6 border-t border-[#3B2621]/10">
                             <button 
                                onClick={handleSaveToGallery}
                                disabled={!generatedImage || saveStatus !== 'idle'}
                                className={`flex-1 py-3 rounded-lg font-bold flex items-center justify-center gap-2 transition-all duration-300 disabled:opacity-50
                                    ${saveStatus === 'success' 
                                        ? 'bg-green-600 text-white shadow-[0_0_20px_rgba(76,175,80,0.5)]' 
                                        : saveStatus === 'error'
                                        ? 'bg-red-600 text-white'
                                        : 'bg-[#3B2621] text-[#FDFBF7] hover:bg-[#2A1A15]'
                                    }`}
                             >
                                 {saveStatus === 'saving' ? (
                                     <Loader2 size={18} className="animate-spin" />
                                 ) : saveStatus === 'success' ? (
                                    <motion.div 
                                        initial={{ scale: 0.5 }} animate={{ scale: 1 }}
                                        className="flex items-center gap-2"
                                    >
                                        <Check size={18} /> <span>已收藏</span>
                                    </motion.div>
                                 ) : saveStatus === 'error' ? (
                                    <span>保存失败</span>
                                 ) : (
                                    <>
                                        <Save size={18} /> 收藏至画廊
                                    </>
                                 )}
                             </button>
                             <button 
                                onClick={handleDownload}
                                disabled={!generatedImage}
                                className="flex-1 py-3 border border-[#3B2621] text-[#3B2621] rounded-lg font-bold flex items-center justify-center gap-2 hover:bg-[#3B2621]/5 transition-colors disabled:opacity-50"
                             >
                                 <Download size={18} /> 下载小票
                             </button>
                         </div>
                    </div>
                </motion.div>
            </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};

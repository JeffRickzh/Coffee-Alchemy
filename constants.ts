
import { CoffeeRecipe, IngredientType, WikiItem, SpecificIngredient, IngredientCategory } from './types';

// Palette
export const COLORS = {
  CANVAS: '#19120F', 
  LAB_BG: '#F4E4D0', 
  CREMA_GOLD: '#D4A017',
  MILK_WHITE: '#FDFBF7', 
  BERRY_RED: '#FF3B30',
  WATER_BLUE: '#C8E6FF',
  ESPRESSO_DARK: '#3B2621',
  SYRUP_AMBER: '#8B4513',
  GLASS_BORDER: 'rgba(59, 38, 33, 0.3)',
  GLASS_HIGHLIGHT: 'rgba(255,255,255,0.4)'
};

export const INGREDIENT_COLORS: Record<IngredientType, string> = {
  espresso: '#3B2621',
  milk: '#FDFBF7',
  foam: '#FFFFFF',
  water: '#A4B8C4', 
  syrup: '#8B4513',
  powder: '#5D4037'
};

// Expanded Ingredient Menu System
export const INGREDIENT_MENU: Record<IngredientCategory, SpecificIngredient[]> = {
  coffee: [
    { id: 'dark_roast', name: '深烘浓缩', baseType: 'espresso', color: '#2A1A15', viscosityModifier: 1.0, flowRateModifier: 1.0 },
    { id: 'medium_roast', name: '中烘浓缩', baseType: 'espresso', color: '#4A3025', viscosityModifier: 0.9, flowRateModifier: 1.1 },
    { id: 'cold_brew', name: '冷萃液', baseType: 'espresso', color: '#301810', viscosityModifier: 0.8, flowRateModifier: 1.2 },
    { id: 'pour_over', name: '手冲浅烘', baseType: 'water', color: '#6F4E37', viscosityModifier: 0.7, flowRateModifier: 1.3 },
  ],
  milk: [
    { id: 'whole_milk', name: '全脂奶', baseType: 'milk', color: '#FDFBF7', viscosityModifier: 1.0, flowRateModifier: 1.0 },
    { id: 'foam', name: '奶泡', baseType: 'foam', color: '#FFFFFF', viscosityModifier: 1.0, flowRateModifier: 1.0 },
    { id: 'oat_milk', name: '燕麦奶', baseType: 'milk', color: '#EBE5D5', viscosityModifier: 1.1, flowRateModifier: 0.9 },
  ],
  sweet: [
    { id: 'syrup', name: '糖浆', baseType: 'syrup', color: '#8B4513', viscosityModifier: 1.0, flowRateModifier: 1.0 },
    { id: 'honey', name: '蜂蜜', baseType: 'syrup', color: '#D4A017', viscosityModifier: 1.3, flowRateModifier: 0.7 },
    { id: 'caramel', name: '焦糖酱', baseType: 'syrup', color: '#C67129', viscosityModifier: 1.2, flowRateModifier: 0.8 },
  ],
  flavor: [
    { id: 'cocoa', name: '可可粉', baseType: 'powder', color: '#5D4037', viscosityModifier: 1.0, flowRateModifier: 1.0 },
    { id: 'coconut', name: '椰子碎', baseType: 'powder', color: '#FFFFFF', viscosityModifier: 1.0, flowRateModifier: 1.0 },
    { id: 'passion_fruit', name: '百香果酱', baseType: 'syrup', color: '#FFC107', viscosityModifier: 1.1, flowRateModifier: 0.9 },
    { id: 'sea_salt_foam', name: '海盐奶盖', baseType: 'foam', color: '#FFFEF0', viscosityModifier: 1.2, flowRateModifier: 0.8 },
    { id: 'lemon_juice', name: '柠檬汁', baseType: 'water', color: '#FFF59D', viscosityModifier: 0.8, flowRateModifier: 1.2 },
  ]
};

// Physics properties
export const INGREDIENT_PHYSICS: Record<IngredientType, { 
  flowRate: number; // ml per tick
  viscosity: 'low' | 'medium' | 'high' | 'powder'; // Added powder type
  diffusionScale: number; 
  sinkFactor: number;
  description: string; 
}> = {
  espresso: { 
    flowRate: 0.4, 
    viscosity: 'medium', 
    diffusionScale: 1.2, 
    sinkFactor: 0.5,
    description: "咖啡基底"
  },
  milk: { 
    flowRate: 0.5, 
    viscosity: 'medium', 
    diffusionScale: 1.5, 
    sinkFactor: 0.3,
    description: "奶类"
  },
  foam: { 
    flowRate: 0.3, 
    viscosity: 'high', 
    diffusionScale: 1, 
    sinkFactor: 0,
    description: "奶泡"
  },
  water: { 
    flowRate: 0.8, 
    viscosity: 'low', 
    diffusionScale: 2.0, 
    sinkFactor: 0.5,
    description: "水"
  },
  syrup: { 
    flowRate: 0.2, 
    viscosity: 'high', 
    diffusionScale: 0.8, 
    sinkFactor: 0.9,
    description: "糖浆"
  },
  powder: {
    flowRate: 0.1, 
    viscosity: 'powder', // Special handling for rendering
    diffusionScale: 0.5,
    sinkFactor: 0.1, // Sinks slowly
    description: "风味粉"
  }
};

// Poetic Sentences for Evaluation
export const POETIC_LINES = {
  gentle: [
    "甜意像光线一样慢慢滑进杯底，风味在舌尖悄悄张开。",
    "苦味与奶香轻轻交叠，像一场没说出口的心事。",
    "咖啡的暖意从口中落下，像走进一个被夕阳照亮的房间。",
    "甜感升起得很慢，却稳稳落在心里。",
    "醇厚像一条厚软的毯子，把味道都裹得暖乎乎的。",
    "酸香轻敲杯壁，像在提醒你今天也要醒一醒。",
    "苦味散开得很干净，没有任何负担。",
    "滴落的焦糖气息让整杯像在低声讲故事。",
    "丝滑的口感绕了一圈，最终落成很轻的一声叹息。",
    "入口柔软，像第一次听到安静的海浪。"
  ],
  calm: [
    "苦味在前，风味在后，一切都显得清晰又干净。",
    "一点酸意像细雨落在玻璃上，迅速散开。",
    "回甘收得很快，像一扇合上的门。",
    "冷感穿过甜意，留下一条清凉的线。",
    "风味简单，却准确地击中你需要的那种安稳。",
    "鲜明的酸度让整杯像翻开了一张干净的白纸。",
    "甜香停在味蕾前段，像灯光照到桌边。",
    "苦味很沉，却不压抑，只是静静存在。",
    "醇厚在尾端回旋，像远处的回声。",
    "一点坚果香拖住了味道，让它没那么匆忙。"
  ],
  intense: [
    "苦味冲上来像一道闪电，但转瞬被甜意收住。",
    "甜香在舌尖炸开，像烟火落进天色。",
    "风味层层叠起，像往深处掉进一座森林。",
    "香气翻涌得像风暴里的一簇火苗。",
    "酸意拉紧了整杯的节奏，让人忍不住再喝一口。",
    "醇厚沉得像夜色，却又让人安心。",
    "甜度与咖啡香打了个照面，立刻混成新的味道。",
    "焦糖气息深得像街角的旧唱片店。",
    "苦、酸、甜像三条细线交错，把风味织成一张网。",
    "入口强烈，回味却出奇的柔软，比预想的更温柔一点。"
  ]
};

// Fortunes for Evaluation
export const FORTUNES = {
  gentle: [
    "温柔是宇宙最强大的力量。",
    "允许自己慢下来，也是一种进步。",
    "所有的好事都在悄悄发生。",
    "温暖的灵魂终会相遇。",
    "今日宜拥抱，哪怕是拥抱自己。",
    "像水一样流淌，不争却能到达远方。",
    "柔软的心，能抵御坚硬的世界。",
    "阳光会落下，你也一样闪闪发光。",
    "慢慢走，沿途的风景都在等你。",
    "善意是循环的，最终会回到你身上。"
  ],
  calm: [
    "平静之中自有万钧之力。",
    "答案通常在沉默中浮现。",
    "保持平衡，生活自会找到出路。",
    "专注当下，过去和未来都不重要。",
    "真正的力量不需要大声喧哗。",
    "心如止水，才能倒映出真实。",
    "简单是终极的复杂。",
    "留白，是为了更好的书写。",
    "不急不躁，万物有时。",
    "最好的安排往往悄然而至。"
  ],
  intense: [
    "清醒是今日的馈赠。",
    "哪怕是微光，也要燃烧得彻底。",
    "所有的阻碍都是跳板。",
    "只有极其努力，才能看起来毫不费力。",
    "醒来，去征服你的山峰。",
    "热情是唯一不被磨灭的天赋。",
    "只有深潜，才能看见海底的星光。",
    "你的能量超乎你的想象。",
    "打破常规，看见新的可能。",
    "此刻的觉醒，胜过万千梦境。"
  ]
};

// Adjusted recipes with <50% idealVolume (max ~140ml out of 300ml)
export const RECIPES: CoffeeRecipe[] = [
  {
    id: 'espresso',
    name: '意式浓缩 (Espresso)',
    description: '纯粹的精华。浓烈、醇厚。',
    ratios: { espresso: 1 },
    idealVolume: 30
  },
  {
    id: 'macchiato',
    name: '玛奇朵 (Macchiato)',
    description: '被一抹奶泡“玷污”的浓缩。',
    ratios: { espresso: 2, foam: 1 },
    idealVolume: 45
  },
  {
    id: 'flat_white',
    name: '澳白 (Flat White)',
    description: '丝绒般口感。',
    ratios: { espresso: 1, milk: 2 },
    idealVolume: 100 // Reduced from 150
  },
  {
    id: 'cappuccino',
    name: '卡布奇诺 (Cappuccino)',
    description: '浓缩、牛奶、厚奶泡。',
    ratios: { espresso: 1, milk: 1, foam: 1 },
    idealVolume: 120 // Reduced from 180
  },
  {
    id: 'latte',
    name: '拿铁 (Latte)',
    description: '牛奶与轻奶泡的拥抱。',
    ratios: { espresso: 1, milk: 4 },
    idealVolume: 140 // Reduced from 240
  },
  {
    id: 'americano',
    name: '美式 (Americano)',
    description: '水与咖啡的清晰对话。',
    ratios: { espresso: 1, water: 4 },
    idealVolume: 120 // Reduced from 200
  },
  {
    id: 'mocha',
    name: '摩卡 (Mocha)',
    description: '巧克力与咖啡的邂逅。',
    ratios: { espresso: 1, milk: 3, syrup: 1 }, 
    idealVolume: 140 // Reduced from 250
  }
];

export const WIKI_DATA: WikiItem[] = [
  {
    id: 'espresso_item',
    title: '意式浓缩 (Espresso)',
    description: 'Espresso 是咖啡制作的基石，通过高压（约9bar）迫使热水快速穿过细研磨的咖啡粉饼。其标志性的金色油脂层（Crema）富含芳香油和二氧化碳。口感浓烈、醇厚，带有糖浆般的粘稠感。',
    tags: ['高压', 'Crema', '基底']
  },
  {
    id: 'americano_item',
    title: '美式咖啡 (Americano)',
    description: '源于二战期间在意大利的美国大兵，他们觉得意式浓缩太浓，便加入热水稀释。美式咖啡保留了浓缩的风味特征，但口感更接近滴滤咖啡。',
    tags: ['稀释', '清爽', '日常']
  },
  {
    id: 'latte_item',
    title: '拿铁 (Latte)',
    description: 'Latte 在意大利语中意为“牛奶”。拿铁是浓缩咖啡与大量热牛奶的结合，顶部只有薄薄一层奶泡。牛奶的甜味和脂肪中和了咖啡的苦味。',
    tags: ['牛奶', '柔顺', '早餐']
  },
  {
    id: 'cappuccino_item',
    title: '卡布奇诺 (Cappuccino)',
    description: '得名于卡普钦修士的棕色长袍。传统卡布奇诺遵循 1:1:1 的黄金比例（浓缩:牛奶:厚奶泡）。丰富的泡沫层带来轻盈、绵密的口感。',
    tags: ['泡沫', '平衡', '经典']
  },
  {
    id: 'flat_white_item',
    title: '澳白 (Flat White)',
    description: '起源于澳大利亚或新西兰。与拿铁相比，它使用更少的牛奶和更薄的“微奶泡”（Micro-foam），通常使用双份浓缩（Ristretto）。',
    tags: ['丝滑', '微奶泡', '浓郁']
  },
  {
    id: 'macchiato_item',
    title: '玛奇朵 (Macchiato)',
    description: 'Macchiato 意为“印记”或“点染”。这是一款仅在浓缩咖啡上点缀一勺奶泡的饮品。它保留了浓缩的强烈冲击力，仅用少许奶泡来增加些许甜度和质感。',
    tags: ['点染', '强烈', '纯粹']
  },
  {
    id: 'mocha_item',
    title: '摩卡 (Mocha)',
    description: '咖啡与巧克力的甜蜜邂逅。在拿铁的基础上加入巧克力酱或可可粉，顶部常挤上鲜奶油。它是最像甜点的咖啡饮品。',
    tags: ['巧克力', '甜点', '浓厚']
  },
  {
    id: 'dirty_item',
    title: '脏咖啡 (Dirty)',
    description: '视觉与味觉的双重冲击。将热浓缩直接萃取到冰牛奶表面。利用密度和温差，浓缩在牛奶中缓慢沉降，形成浑浊的纹理。',
    tags: ['冰火', '分层', '视觉']
  },
  {
    id: 'mazagran_item',
    title: '马扎格兰 (Mazagran)',
    description: '被认为是原始的冰咖啡。起源于阿尔及利亚，通常由浓咖啡、柠檬、薄荷和朗姆酒（可选）调制而成。这是一种清爽、提神且带有柑橘风味的独特咖啡饮品。',
    tags: ['冰咖啡', '柠檬', '清爽']
  },
  {
    id: 'galao_item',
    title: '加拉奥 (Galão)',
    description: '葡萄牙的招牌咖啡。类似于拿铁，但牛奶比例更高（通常是 1:3 浓缩对牛奶），并使用高玻璃杯盛装。口感极度温和。',
    tags: ['葡萄牙', '高奶比', '柔和']
  },
  {
    id: 'frappuccino_item',
    title: '星冰乐 (Frappuccino)',
    description: '将咖啡、冰块、牛奶和糖浆混合搅拌成冰沙状，顶部通常覆盖大量鲜奶油和酱汁。更像是一种咖啡风味的甜点饮料。',
    tags: ['冰沙', '甜点', '奶油']
  },
  {
    id: 'cold_brew_item',
    title: '冷萃 (Cold Brew)',
    description: '时间的艺术。使用冷水长时间浸泡（12-24小时）粗研磨咖啡粉。这种萃取方式极大降低了酸度和苦味，带来极其顺滑、圆润且带有自然甘甜的口感。',
    tags: ['冷水', '顺滑', '低酸']
  }
];
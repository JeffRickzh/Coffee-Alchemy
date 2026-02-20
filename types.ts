
export type IngredientType = 'espresso' | 'milk' | 'foam' | 'water' | 'syrup' | 'powder';

export interface IngredientLayer {
  id: string;
  type: IngredientType;
  amount: number; // in ml
  color: string;
}

export interface CoffeeRecipe {
  id: string;
  name: string;
  description: string;
  ratios: { [key in IngredientType]?: number }; // rough ratio for detection
  idealVolume: number; // roughly total volume
}

export interface FlavorProfile {
  bitterness: number;
  acidity: number;
  body: number;
  sweetness: number;
  description?: string;
  name?: string;
  poetic_analysis?: string; // New field for poetic output
  fortune?: string; // New field for the receipt
  tags?: string[];
}

export enum AppState {
  HERO = 'HERO',
  MENU = 'MENU',
  GALAXY = 'GALAXY',
  LAB = 'LAB',
  WIKI = 'WIKI',
  GALLERY = 'GALLERY'
}

export interface WikiItem {
  id: string;
  title: string;
  description: string; // 200-300 chars
  tags: string[];
}

export interface GalleryItem {
  id: string;
  imageData: string; // base64
  name: string;
  date: number;
}

// New Types for the Menu System
export type IngredientCategory = 'coffee' | 'milk' | 'sweet' | 'flavor';

export interface SpecificIngredient {
  id: string;
  name: string;
  baseType: IngredientType;
  color: string;
  viscosityModifier: number; // 1 = standard
  flowRateModifier: number;
}

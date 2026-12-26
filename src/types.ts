export type ThicknessPreset = 'thin' | 'regular' | 'thick';

export interface CalculatorInput {
  /** Pizza diameter in inches (10–20) */
  pizzaSizeInches: number;
  /** Number of pizzas / dough balls (1–10) */
  pizzaCount: number;
  /** Crust thickness preset */
  thickness: ThicknessPreset;
  /** Whether to use the gluten-free formulation */
  glutenFree: boolean;
}

export interface ThicknessConfig {
  id: ThicknessPreset;
  label: string;
  /** Grams of dough per square inch of pizza area */
  gramsPerSqInch: number;
  description: string;
}

export interface IngredientDefinition {
  id: 'flour' | 'water' | 'yeast' | 'salt' | 'sugar' | 'oil';
  name: string;
  /** Baker's percentage relative to total flour weight (flour = 100) */
  bakersPercent: number;
  /** Decimal places for gram display */
  decimals: number;
}

export interface DoughFormulation {
  id: 'regular' | 'gluten-free';
  doughTypeLabel: string;
  fermentationRecommendation: string;
  hydrationPercent: number;
  ingredients: readonly IngredientDefinition[];
  instructions: readonly string[];
}

export interface CalculatedIngredient {
  id: IngredientDefinition['id'];
  name: string;
  /** Calculated weight in grams (rounded according to ingredient precision) */
  grams: number;
  /** Exact unrounded weight in grams */
  exactGrams: number;
  /** Baker's percentage (flour = 100) */
  bakersPercent: number;
  decimals: number;
}

export interface CalculationResult {
  input: CalculatorInput;
  doughTypeLabel: string;
  fermentationRecommendation: string;
  thicknessLabel: string;
  /** Weight per dough ball in grams */
  doughBallWeightGrams: number;
  /** Total batch dough weight in grams (sum of rounded ingredient weights) */
  totalDoughWeightGrams: number;
  /** Total flour weight in grams */
  totalFlourGrams: number;
  /** Total water weight in grams */
  totalWaterGrams: number;
  /** Hydration percentage (water / flour * 100) */
  hydrationPercent: number;
  /** Sum of all baker's percentages */
  totalBakersPercent: number;
  /** Dynamic ingredient breakdown */
  ingredients: CalculatedIngredient[];
  /** Step-by-step instructions for the selected dough type */
  instructions: readonly string[];
}

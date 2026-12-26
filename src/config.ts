import type {
  CalculatorInput,
  DoughFormulation,
  ThicknessConfig,
  ThicknessPreset,
} from './types.ts';

export const SLIDER_BOUNDS = {
  pizzaSizeInches: {
    min: 10,
    max: 20,
    step: 1,
    defaultValue: 16,
    marks: [10, 15, 20] as const,
  },
  pizzaCount: {
    min: 1,
    max: 10,
    step: 1,
    defaultValue: 6,
    marks: [1, 5, 10] as const,
  },
} as const;

export const DEFAULT_INPUT: CalculatorInput = {
  pizzaSizeInches: SLIDER_BOUNDS.pizzaSizeInches.defaultValue,
  pizzaCount: SLIDER_BOUNDS.pizzaCount.defaultValue,
  thickness: 'regular',
  glutenFree: false,
};

/**
 * Calibrated from the live Dough Guy default (16", 6 pizzas, Regular):
 * 1,705 g flour, 1,057 g water, 6.8 g yeast, 43 g salt, 34 g sugar, 56 g olive oil
 * (total batch weight = 2,901.8 g -> ~483.6 g per dough ball, displayed ~480 g).
 */
const REGULAR_GRAMS_PER_SQ_INCH = (1705 * 1.702) / 6 / (Math.PI * 8 * 8);

export const THICKNESS_PRESETS: Record<ThicknessPreset, ThicknessConfig> = {
  thin: {
    id: 'thin',
    label: 'Thin',
    gramsPerSqInch: REGULAR_GRAMS_PER_SQ_INCH * 0.85,
    description: 'Lighter, crispier crust (~15% less dough per square inch)',
  },
  regular: {
    id: 'regular',
    label: 'Regular',
    gramsPerSqInch: REGULAR_GRAMS_PER_SQ_INCH,
    description: 'Balanced classic crust (~484 g for a 16" pizza)',
  },
  thick: {
    id: 'thick',
    label: 'Thick',
    gramsPerSqInch: REGULAR_GRAMS_PER_SQ_INCH * 1.2,
    description: 'Chewier, fuller crust (~20% more dough per square inch)',
  },
};

export const THICKNESS_ORDER: readonly ThicknessPreset[] = ['thin', 'regular', 'thick'];

export const DOUGH_FORMULATIONS: Record<'regular' | 'gluten-free', DoughFormulation> = {
  regular: {
    id: 'regular',
    doughTypeLabel: 'Regular NY-Style Pizza Dough',
    fermentationRecommendation: 'Cold ferment 2–4 days (3 days ideal)',
    hydrationPercent: 62,
    ingredients: [
      { id: 'flour', name: 'Bread flour (12–14% protein)', bakersPercent: 100, decimals: 0 },
      { id: 'water', name: 'Water (cold, under 60°F)', bakersPercent: 62, decimals: 0 },
      { id: 'yeast', name: 'Yeast (active dry)', bakersPercent: 0.4, decimals: 1 },
      { id: 'salt', name: 'Salt', bakersPercent: 2.5, decimals: 0 },
      { id: 'sugar', name: 'Sugar', bakersPercent: 2.0, decimals: 0 },
      { id: 'oil', name: 'Olive oil', bakersPercent: 3.3, decimals: 0 },
    ],
    instructions: [
      'Cool water to under 60°F.',
      'Mix water and active dry yeast.',
      'Add flour and olive oil, mix for 2 minutes.',
      'Add sugar and salt on low.',
      'Mix for another 10 minutes.',
      'Cover and rest for 1–3 hours.',
      'Shape into dough balls and seal the seam.',
      'Refrigerate for 2–4 days (3 days ideal).',
      'Bring to room temperature before using.',
    ],
  },
  'gluten-free': {
    id: 'gluten-free',
    doughTypeLabel: 'Gluten-Free Pizza Dough',
    fermentationRecommendation: 'Cold ferment 24–48 hours (or 2–4 hour room-temperature rise)',
    hydrationPercent: 80,
    ingredients: [
      {
        id: 'flour',
        name: 'Gluten-free pizza flour (e.g., Caputo Fioreglut)',
        bakersPercent: 100,
        decimals: 0,
      },
      { id: 'water', name: 'Water (cool, ~65–70°F)', bakersPercent: 80, decimals: 0 },
      { id: 'yeast', name: 'Active dry yeast', bakersPercent: 1.0, decimals: 1 },
      { id: 'salt', name: 'Salt', bakersPercent: 2.5, decimals: 1 },
      { id: 'sugar', name: 'Sugar', bakersPercent: 2.0, decimals: 1 },
      { id: 'oil', name: 'Olive oil', bakersPercent: 3.5, decimals: 1 },
    ],
    instructions: [
      'Measure cool water (~65–70°F) and dissolve the active dry yeast.',
      'Add gluten-free pizza flour and sugar, then mix on low until hydrated.',
      'Add salt and olive oil, and mix for 3–5 minutes until smooth and cohesive (do not over-whip).',
      'Cover the dough and let it rest for 30–60 minutes to fully hydrate.',
      'With lightly oiled hands, divide and shape into smooth dough balls.',
      'Place in oiled, covered containers and refrigerate for 24–48 hours (or proof 2–4 hours at room temperature for same-day baking).',
      'Bring dough balls to room temperature for 1–2 hours before gently pressing out on a well-floured (GF) or parchment-lined surface.',
    ],
  },
};

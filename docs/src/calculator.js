import { DOUGH_FORMULATIONS, SLIDER_BOUNDS, THICKNESS_PRESETS } from './config.js';
                                                                                           

function clamp(value        , min        , max        )         {
  return Math.min(max, Math.max(min, value));
}

function roundToDecimals(value        , decimals        )         {
  const factor = 10 ** decimals;
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

/**
 * Centralized pure pizza dough calculation engine.
 *
 * 1. Computes pizza area from diameter: A = pi * (d / 2)^2.
 * 2. Computes target dough ball weight from area * thickness density (g / sq in).
 * 3. Scales total dough weight by pizza count.
 * 4. Solves for flour weight using baker's percentages:
 *      flour = totalDoughWeight / (sum(bakersPercent) / 100)
 * 5. Derives every ingredient weight from flour weight and its baker's percentage.
 */
export function calculateDoughRecipe(rawInput                 )                    {
  const input                  = {
    pizzaSizeInches: Math.round(
      clamp(
        rawInput.pizzaSizeInches,
        SLIDER_BOUNDS.pizzaSizeInches.min,
        SLIDER_BOUNDS.pizzaSizeInches.max,
      ),
    ),
    pizzaCount: Math.round(
      clamp(rawInput.pizzaCount, SLIDER_BOUNDS.pizzaCount.min, SLIDER_BOUNDS.pizzaCount.max),
    ),
    thickness: rawInput.thickness in THICKNESS_PRESETS ? rawInput.thickness : 'regular',
    glutenFree: Boolean(rawInput.glutenFree),
  };

  const thicknessConfig = THICKNESS_PRESETS[input.thickness];
  const formulation = input.glutenFree
    ? DOUGH_FORMULATIONS['gluten-free']
    : DOUGH_FORMULATIONS.regular;

  const radiusInches = input.pizzaSizeInches / 2;
  const areaSqInches = Math.PI * radiusInches * radiusInches;
  const targetTotalDoughWeight = areaSqInches * thicknessConfig.gramsPerSqInch * input.pizzaCount;

  const totalBakersPercent = roundToDecimals(
    formulation.ingredients.reduce((sum, item) => sum + item.bakersPercent, 0),
    2,
  );

  const exactTotalFlour = targetTotalDoughWeight / (totalBakersPercent / 100);

  const ingredients                         = formulation.ingredients.map((item) => {
    const exactGrams = exactTotalFlour * (item.bakersPercent / 100);
    const grams = roundToDecimals(exactGrams, item.decimals);
    return {
      id: item.id,
      name: item.name,
      grams,
      exactGrams,
      bakersPercent: item.bakersPercent,
      decimals: item.decimals,
    };
  });

  const totalDoughWeightGrams = roundToDecimals(
    ingredients.reduce((sum, item) => sum + item.grams, 0),
    1,
  );

  const doughBallWeightGrams = Math.round(totalDoughWeightGrams / input.pizzaCount);
  const flourIngredient = ingredients.find((item) => item.id === 'flour') ;
  const waterIngredient = ingredients.find((item) => item.id === 'water') ;

  return {
    input,
    doughTypeLabel: formulation.doughTypeLabel,
    fermentationRecommendation: formulation.fermentationRecommendation,
    thicknessLabel: thicknessConfig.label,
    doughBallWeightGrams,
    totalDoughWeightGrams,
    totalFlourGrams: flourIngredient.grams,
    totalWaterGrams: waterIngredient.grams,
    hydrationPercent: formulation.hydrationPercent,
    totalBakersPercent,
    ingredients,
    instructions: formulation.instructions,
  };
}

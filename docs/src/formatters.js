                                                    

export function formatGrams(grams        , decimals = 0)         {
  const formatted = grams.toLocaleString('en-US', {
    minimumFractionDigits: decimals === 1 && !Number.isInteger(grams) ? 1 : 0,
    maximumFractionDigits: decimals,
  });
  return `${formatted} g`;
}

export function formatPercent(percent        )         {
  const formatted = Number.isInteger(percent) ? percent.toString() : percent.toFixed(1);
  return `${formatted}%`;
}

export function formatDoughSummaryText(result                   )         {
  const { input, doughTypeLabel, thicknessLabel, fermentationRecommendation } = result;
  const ballWord = input.pizzaCount === 1 ? 'dough ball' : 'dough balls';
  return `${doughTypeLabel} — ${input.pizzaCount} ${ballWord} for ${input.pizzaSizeInches}" ${thicknessLabel.toLowerCase()}-crust pizzas. Recommended fermentation: ${fermentationRecommendation}.`;
}

export function formatRecipePlainText(result                   )         {
  const {
    input,
    doughTypeLabel,
    thicknessLabel,
    fermentationRecommendation,
    doughBallWeightGrams,
    totalDoughWeightGrams,
    totalFlourGrams,
    totalWaterGrams,
    hydrationPercent,
    totalBakersPercent,
    ingredients,
    instructions,
  } = result;

  const ballWord = input.pizzaCount === 1 ? 'pizza' : 'pizzas';
  const lines           = [
    `${doughTypeLabel}`,
    `${input.pizzaCount} ${ballWord} | ${input.pizzaSizeInches}" diameter | ${thicknessLabel} crust`,
    `Fermentation: ${fermentationRecommendation}`,
    '',
    'Summary',
    `- Dough ball weight: ${formatGrams(doughBallWeightGrams)} each`,
    `- Total dough weight: ${formatGrams(totalDoughWeightGrams, 1)}`,
    `- Total flour: ${formatGrams(totalFlourGrams)}`,
    `- Total water: ${formatGrams(totalWaterGrams)}`,
    `- Hydration: ${formatPercent(hydrationPercent)}`,
    '',
    'Ingredients (Baker’s %)',
    ...ingredients.map(
      (item) =>
        `- ${item.name}: ${formatGrams(item.grams, item.decimals)} (${formatPercent(item.bakersPercent)})`,
    ),
    `- Total: ${formatGrams(totalDoughWeightGrams, 1)} (${formatPercent(totalBakersPercent)})`,
    '',
    'Instructions',
    ...instructions.map((step, index) => `${index + 1}. ${step}`),
  ];

  return lines.join('\n');
}

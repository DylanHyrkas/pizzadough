import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { calculateDoughRecipe } from '../src/calculator.ts';
import { DEFAULT_INPUT } from '../src/config.ts';
import { formatRecipePlainText } from '../src/formatters.ts';

describe('calculateDoughRecipe', () => {
  it('matches the verified live Dough Guy default (16", 6 pizzas, Regular, GF off)', () => {
    const result = calculateDoughRecipe(DEFAULT_INPUT);

    assert.equal(result.hydrationPercent, 62);
    assert.equal(result.totalBakersPercent, 170.2);
    assert.equal(result.totalFlourGrams, 1705);
    assert.equal(result.totalWaterGrams, 1057);
    assert.equal(result.doughBallWeightGrams, 484);

    const byId = Object.fromEntries(result.ingredients.map((i) => [i.id, i]));
    assert.equal(byId.flour.grams, 1705);
    assert.equal(byId.water.grams, 1057);
    assert.equal(byId.yeast.grams, 6.8);
    assert.equal(byId.salt.grams, 43);
    assert.equal(byId.sugar.grams, 34);
    assert.equal(byId.oil.grams, 56);

    const sum = Math.round(result.ingredients.reduce((acc, item) => acc + item.grams, 0) * 10) / 10;
    assert.equal(sum, result.totalDoughWeightGrams);
    assert.equal(Math.round(sum / result.input.pizzaCount), result.doughBallWeightGrams);
  });

  it('changes dough weight and ingredients across thin, regular, and thick presets', () => {
    const thin = calculateDoughRecipe({ ...DEFAULT_INPUT, thickness: 'thin' });
    const regular = calculateDoughRecipe({ ...DEFAULT_INPUT, thickness: 'regular' });
    const thick = calculateDoughRecipe({ ...DEFAULT_INPUT, thickness: 'thick' });

    assert.ok(thin.doughBallWeightGrams < regular.doughBallWeightGrams);
    assert.ok(regular.doughBallWeightGrams < thick.doughBallWeightGrams);
    assert.ok(thin.totalFlourGrams < regular.totalFlourGrams);
    assert.ok(regular.totalFlourGrams < thick.totalFlourGrams);
    assert.equal(thin.hydrationPercent, 62);
    assert.equal(thick.hydrationPercent, 62);
  });

  it('scales dough ball weight with pizza area across diameters', () => {
    const small = calculateDoughRecipe({ ...DEFAULT_INPUT, pizzaSizeInches: 10 });
    const medium = calculateDoughRecipe({ ...DEFAULT_INPUT, pizzaSizeInches: 15 });
    const large = calculateDoughRecipe({ ...DEFAULT_INPUT, pizzaSizeInches: 20 });

    assert.ok(small.doughBallWeightGrams < medium.doughBallWeightGrams);
    assert.ok(medium.doughBallWeightGrams < large.doughBallWeightGrams);
    // 20" has 4x the area of 10"
    const ratio = large.doughBallWeightGrams / small.doughBallWeightGrams;
    assert.ok(ratio > 3.95 && ratio < 4.05, `Expected ~4x area ratio, got ${ratio}`);
  });

  it('scales total ingredients linearly with pizza count while keeping dough ball weight stable', () => {
    const one = calculateDoughRecipe({ ...DEFAULT_INPUT, pizzaCount: 1 });
    const five = calculateDoughRecipe({ ...DEFAULT_INPUT, pizzaCount: 5 });
    const ten = calculateDoughRecipe({ ...DEFAULT_INPUT, pizzaCount: 10 });

    assert.ok(Math.abs(one.doughBallWeightGrams - 484) <= 1);
    assert.ok(Math.abs(five.doughBallWeightGrams - 484) <= 1);
    assert.ok(Math.abs(ten.doughBallWeightGrams - 484) <= 1);
    assert.ok(Math.abs(ten.totalFlourGrams - one.totalFlourGrams * 10) <= 5);
    assert.ok(Math.abs(ten.totalWaterGrams - one.totalWaterGrams * 10) <= 5);
  });

  it('switches flour, hydration, and instructions when gluten-free is enabled', () => {
    const regular = calculateDoughRecipe({ ...DEFAULT_INPUT, glutenFree: false });
    const gf = calculateDoughRecipe({ ...DEFAULT_INPUT, glutenFree: true });

    assert.equal(gf.hydrationPercent, 80);
    assert.notEqual(gf.doughTypeLabel, regular.doughTypeLabel);
    assert.notEqual(gf.ingredients[0].name, regular.ingredients[0].name);
    assert.match(gf.ingredients[0].name, /gluten-free/i);
    assert.ok(gf.totalWaterGrams > regular.totalWaterGrams);
    assert.equal(gf.doughBallWeightGrams, 484);

    const gfSum = gf.ingredients.reduce((acc, item) => acc + item.grams, 0);
    assert.ok(Math.abs(gfSum / gf.input.pizzaCount - gf.doughBallWeightGrams) <= 1);
  });

  it('formats a complete plain-text recipe for clipboard copying', () => {
    const result = calculateDoughRecipe(DEFAULT_INPUT);
    const text = formatRecipePlainText(result);

    assert.match(text, /Regular NY-Style Pizza Dough/);
    assert.match(text, /6 pizzas \| 16" diameter \| Regular crust/);
    assert.match(text, /Bread flour \(12–14% protein\): 1,705 g \(100%\)/);
    assert.match(text, /Water \(cold, under 60°F\): 1,057 g \(62%\)/);
    assert.match(text, /Yeast \(active dry\): 6\.8 g \(0\.4%\)/);
    assert.match(text, /1\. Cool water to under 60°F\./);
  });
});

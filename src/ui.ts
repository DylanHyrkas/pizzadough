import { SLIDER_BOUNDS, THICKNESS_ORDER, THICKNESS_PRESETS } from './config.ts';
import {
  formatDoughSummaryText,
  formatGrams,
  formatPercent,
  formatRecipePlainText,
} from './formatters.ts';
import type { CalculationResult, CalculatorInput, ThicknessPreset } from './types.ts';

export interface UIHandlers {
  onInputChange: (next: CalculatorInput) => void;
  onCopyRecipe: (plainText: string) => Promise<boolean>;
  onPrintRecipe: () => void;
}

export interface CalculatorView {
  update: (result: CalculationResult) => void;
}

function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

export function mountCalculatorUI(
  container: HTMLElement,
  initialResult: CalculationResult,
  handlers: UIHandlers,
): CalculatorView {
  let currentResult = initialResult;
  let instructionsExpanded = false;
  let copyResetTimer: number | undefined;

  container.innerHTML = `
    <main class="calculator-shell">
      <header class="page-header">
        <h1>Pizza Dough Calculator</h1>
        <p class="subtitle">Dynamic baker’s percentage calculator for pizza dough.</p>
      </header>

      <section class="panel controls-panel no-print" aria-label="Calculator inputs">
        <div class="control-group">
          <div class="control-header">
            <label for="pizza-size-slider">Pizza size</label>
            <output id="pizza-size-output" for="pizza-size-slider" class="control-value"></output>
          </div>
          <input
            id="pizza-size-slider"
            type="range"
            min="${SLIDER_BOUNDS.pizzaSizeInches.min}"
            max="${SLIDER_BOUNDS.pizzaSizeInches.max}"
            step="${SLIDER_BOUNDS.pizzaSizeInches.step}"
            value="${initialResult.input.pizzaSizeInches}"
          />
          <div class="slider-marks" aria-hidden="true">
            ${SLIDER_BOUNDS.pizzaSizeInches.marks.map((mark) => `<span>${mark}&Prime;</span>`).join('')}
          </div>
        </div>

        <div class="control-group">
          <div class="control-header">
            <label for="pizza-count-slider">Number of pizzas</label>
            <output id="pizza-count-output" for="pizza-count-slider" class="control-value"></output>
          </div>
          <input
            id="pizza-count-slider"
            type="range"
            min="${SLIDER_BOUNDS.pizzaCount.min}"
            max="${SLIDER_BOUNDS.pizzaCount.max}"
            step="${SLIDER_BOUNDS.pizzaCount.step}"
            value="${initialResult.input.pizzaCount}"
          />
          <div class="slider-marks" aria-hidden="true">
            ${SLIDER_BOUNDS.pizzaCount.marks.map((mark) => `<span>${mark}</span>`).join('')}
          </div>
        </div>

        <div class="control-row">
          <div class="control-group">
            <span class="control-label" id="thickness-label">Thickness</span>
            <div class="preset-group" role="group" aria-labelledby="thickness-label">
              ${THICKNESS_ORDER.map(
                (presetId) => `
                  <button
                    type="button"
                    class="preset-btn"
                    data-thickness="${presetId}"
                    aria-pressed="false"
                  >
                    ${escapeHtml(THICKNESS_PRESETS[presetId].label)}
                  </button>
                `,
              ).join('')}
            </div>
          </div>

          <div class="control-group toggle-group">
            <label class="toggle-label" for="gluten-free-toggle">
              <span>Gluten-free</span>
              <span class="toggle-hint">Switches flour &amp; hydration</span>
            </label>
            <button
              id="gluten-free-toggle"
              type="button"
              role="switch"
              aria-checked="false"
              class="switch-btn"
            >
              <span class="switch-thumb"></span>
              <span class="sr-only">Toggle gluten-free dough</span>
            </button>
          </div>
        </div>
      </section>

      <section class="panel info-panel" aria-label="Dough information">
        <div class="info-header">
          <div>
            <h2 id="dough-type-heading" class="dough-type-heading"></h2>
            <p id="dough-summary-text" class="dough-summary"></p>
          </div>
          <div class="action-buttons no-print">
            <button type="button" id="copy-recipe-btn" class="action-btn primary-btn">
              Copy recipe
            </button>
            <button type="button" id="print-recipe-btn" class="action-btn secondary-btn">
              Print / Save PDF
            </button>
          </div>
        </div>
        <dl class="meta-pills" id="dough-meta-pills"></dl>
      </section>

      <section class="results-grid" aria-label="Calculated results">
        <article class="metric-card">
          <span class="metric-label">Dough ball</span>
          <strong class="metric-value" id="metric-dough-ball"></strong>
          <span class="metric-sub">per pizza</span>
        </article>
        <article class="metric-card">
          <span class="metric-label">Total flour</span>
          <strong class="metric-value" id="metric-total-flour"></strong>
          <span class="metric-sub">100% baker’s ref</span>
        </article>
        <article class="metric-card">
          <span class="metric-label">Total water</span>
          <strong class="metric-value" id="metric-total-water"></strong>
          <span class="metric-sub">batch liquid</span>
        </article>
        <article class="metric-card">
          <span class="metric-label">Hydration</span>
          <strong class="metric-value" id="metric-hydration"></strong>
          <span class="metric-sub">water-to-flour</span>
        </article>
      </section>

      <section class="panel table-panel" aria-label="Ingredient breakdown">
        <h2>Ingredients</h2>
        <div class="table-wrap">
          <table class="ingredients-table">
            <thead>
              <tr>
                <th scope="col">Ingredient</th>
                <th scope="col" class="num">Amount</th>
                <th scope="col" class="num">Baker’s %</th>
              </tr>
            </thead>
            <tbody id="ingredients-tbody"></tbody>
            <tfoot id="ingredients-tfoot"></tfoot>
          </table>
        </div>
      </section>

      <section class="panel instructions-panel" aria-label="Dough-making instructions">
        <button
          type="button"
          id="instructions-toggle"
          class="accordion-trigger"
          aria-expanded="false"
          aria-controls="instructions-content"
        >
          <span>Dough-making instructions</span>
          <span class="accordion-indicator" aria-hidden="true">+</span>
        </button>
        <div id="instructions-content" class="accordion-content" hidden>
          <ol id="instructions-list" class="instructions-list"></ol>
        </div>
      </section>
    </main>
  `;

  const sizeSlider = container.querySelector<HTMLInputElement>('#pizza-size-slider')!;
  const sizeOutput = container.querySelector<HTMLOutputElement>('#pizza-size-output')!;
  const countSlider = container.querySelector<HTMLInputElement>('#pizza-count-slider')!;
  const countOutput = container.querySelector<HTMLOutputElement>('#pizza-count-output')!;
  const presetButtons = Array.from(
    container.querySelectorAll<HTMLButtonElement>('.preset-btn[data-thickness]'),
  );
  const gfToggle = container.querySelector<HTMLButtonElement>('#gluten-free-toggle')!;
  const copyBtn = container.querySelector<HTMLButtonElement>('#copy-recipe-btn')!;
  const printBtn = container.querySelector<HTMLButtonElement>('#print-recipe-btn')!;
  const doughTypeHeading = container.querySelector<HTMLElement>('#dough-type-heading')!;
  const doughSummaryText = container.querySelector<HTMLElement>('#dough-summary-text')!;
  const doughMetaPills = container.querySelector<HTMLElement>('#dough-meta-pills')!;
  const metricDoughBall = container.querySelector<HTMLElement>('#metric-dough-ball')!;
  const metricTotalFlour = container.querySelector<HTMLElement>('#metric-total-flour')!;
  const metricTotalWater = container.querySelector<HTMLElement>('#metric-total-water')!;
  const metricHydration = container.querySelector<HTMLElement>('#metric-hydration')!;
  const ingredientsTbody = container.querySelector<HTMLElement>('#ingredients-tbody')!;
  const ingredientsTfoot = container.querySelector<HTMLElement>('#ingredients-tfoot')!;
  const instructionsToggle = container.querySelector<HTMLButtonElement>('#instructions-toggle')!;
  const instructionsContent = container.querySelector<HTMLElement>('#instructions-content')!;
  const instructionsList = container.querySelector<HTMLElement>('#instructions-list')!;
  const accordionIndicator = container.querySelector<HTMLElement>('.accordion-indicator')!;

  sizeSlider.addEventListener('input', () => {
    handlers.onInputChange({
      ...currentResult.input,
      pizzaSizeInches: Number(sizeSlider.value),
    });
  });

  countSlider.addEventListener('input', () => {
    handlers.onInputChange({
      ...currentResult.input,
      pizzaCount: Number(countSlider.value),
    });
  });

  for (const btn of presetButtons) {
    btn.addEventListener('click', () => {
      const thickness = btn.dataset.thickness as ThicknessPreset;
      handlers.onInputChange({
        ...currentResult.input,
        thickness,
      });
    });
  }

  gfToggle.addEventListener('click', () => {
    handlers.onInputChange({
      ...currentResult.input,
      glutenFree: !currentResult.input.glutenFree,
    });
  });

  copyBtn.addEventListener('click', async () => {
    const plainText = formatRecipePlainText(currentResult);
    const ok = await handlers.onCopyRecipe(plainText);
    copyBtn.textContent = ok ? 'Copied!' : 'Copy failed';
    if (copyResetTimer !== undefined) {
      window.clearTimeout(copyResetTimer);
    }
    copyResetTimer = window.setTimeout(() => {
      copyBtn.textContent = 'Copy recipe';
    }, 2000);
  });

  printBtn.addEventListener('click', () => {
    handlers.onPrintRecipe();
  });

  instructionsToggle.addEventListener('click', () => {
    instructionsExpanded = !instructionsExpanded;
    instructionsToggle.setAttribute('aria-expanded', String(instructionsExpanded));
    instructionsContent.hidden = !instructionsExpanded;
    accordionIndicator.textContent = instructionsExpanded ? '−' : '+';
  });

  function update(result: CalculationResult): void {
    currentResult = result;
    const { input } = result;

    // Controlled input sync
    sizeSlider.value = String(input.pizzaSizeInches);
    sizeOutput.textContent = `${input.pizzaSizeInches}"`;
    countSlider.value = String(input.pizzaCount);
    countOutput.textContent = `${input.pizzaCount}`;

    for (const btn of presetButtons) {
      const isSelected = btn.dataset.thickness === input.thickness;
      btn.setAttribute('aria-pressed', String(isSelected));
      btn.classList.toggle('is-selected', isSelected);
    }

    gfToggle.setAttribute('aria-checked', String(input.glutenFree));
    gfToggle.classList.toggle('is-on', input.glutenFree);

    // Dough info
    doughTypeHeading.textContent = result.doughTypeLabel;
    doughSummaryText.textContent = formatDoughSummaryText(result);
    doughMetaPills.innerHTML = `
      <div class="meta-item"><dt>Dough balls</dt><dd>${input.pizzaCount}</dd></div>
      <div class="meta-item"><dt>Diameter</dt><dd>${input.pizzaSizeInches}&Prime;</dd></div>
      <div class="meta-item"><dt>Thickness</dt><dd>${escapeHtml(result.thicknessLabel)}</dd></div>
      <div class="meta-item"><dt>Fermentation</dt><dd>${escapeHtml(result.fermentationRecommendation)}</dd></div>
    `;

    // Summary metrics
    metricDoughBall.textContent = formatGrams(result.doughBallWeightGrams);
    metricTotalFlour.textContent = formatGrams(result.totalFlourGrams);
    metricTotalWater.textContent = formatGrams(result.totalWaterGrams);
    metricHydration.textContent = formatPercent(result.hydrationPercent);

    // Ingredient breakdown
    ingredientsTbody.innerHTML = result.ingredients
      .map(
        (item) => `
          <tr>
            <td>${escapeHtml(item.name)}</td>
            <td class="num">${escapeHtml(formatGrams(item.grams, item.decimals))}</td>
            <td class="num">${escapeHtml(formatPercent(item.bakersPercent))}</td>
          </tr>
        `,
      )
      .join('');

    ingredientsTfoot.innerHTML = `
      <tr>
        <th scope="row">Total dough</th>
        <td class="num"><strong>${escapeHtml(formatGrams(result.totalDoughWeightGrams, 1))}</strong></td>
        <td class="num"><strong>${escapeHtml(formatPercent(result.totalBakersPercent))}</strong></td>
      </tr>
    `;

    // Instructions
    instructionsList.innerHTML = result.instructions
      .map((step) => `<li>${escapeHtml(step)}</li>`)
      .join('');
  }

  update(initialResult);

  return { update };
}

import { calculateDoughRecipe } from './calculator.ts';
import { DEFAULT_INPUT } from './config.ts';
import type { CalculatorInput } from './types.ts';
import { mountCalculatorUI } from './ui.ts';

async function copyTextToClipboard(text: string): Promise<boolean> {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to execCommand fallback
    }
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

function bootstrap(): void {
  const appRoot = document.getElementById('app');
  if (!appRoot) {
    throw new Error('Missing #app mount element');
  }

  let state: CalculatorInput = { ...DEFAULT_INPUT };
  const initialResult = calculateDoughRecipe(state);

  const view = mountCalculatorUI(appRoot, initialResult, {
    onInputChange(nextInput) {
      state = nextInput;
      view.update(calculateDoughRecipe(state));
    },
    onCopyRecipe: copyTextToClipboard,
    onPrintRecipe() {
      window.print();
    },
  });
}

bootstrap();

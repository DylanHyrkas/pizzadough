import { calculateDoughRecipe } from './calculator.js';
import { DEFAULT_INPUT } from './config.js';
                                                  
import { mountCalculatorUI } from './ui.js';

async function copyTextToClipboard(text        )                   {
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

function bootstrap()       {
  const appRoot = document.getElementById('app');
  if (!appRoot) {
    throw new Error('Missing #app mount element');
  }

  let state                  = { ...DEFAULT_INPUT };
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

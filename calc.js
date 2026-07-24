const displayValue = document.querySelector('[data-display]');
const expressionValue = document.querySelector('[data-expression]');
const buttons = document.querySelectorAll('.calc-btn');
const ctaButton = document.querySelector('[data-scroll-target]');
const memoryIndicator = document.querySelector('[data-memory-indicator]');

let expression = '';
let memoryValue = 0;
let justEvaluated = false;

function normalizeExpression(value) {
    return value.replace(/\s+/g, '');
}

function formatOutput(value) {
    if (!Number.isFinite(value)) {
        return 'Error';
    }

    const rounded = Number.parseFloat(value.toFixed(10));
    return Number.isInteger(rounded) ? String(rounded) : String(rounded);
}

function getDisplayedExpression() {
    return expression || '0';
}

function updateDisplay(result = null) {
    expressionValue.textContent = getDisplayedExpression();
    if (result === null) {
        displayValue.textContent = expression || '0';
        if (memoryIndicator) {
            memoryIndicator.hidden = memoryValue === 0;
            memoryIndicator.textContent = memoryValue === 0 ? '' : `Memory ${formatOutput(memoryValue)}`;
        }
        return;
    }

    displayValue.textContent = formatOutput(result);
    if (memoryIndicator) {
        memoryIndicator.hidden = memoryValue === 0;
        memoryIndicator.textContent = memoryValue === 0 ? '' : `Memory ${formatOutput(memoryValue)}`;
    }
}

function safeEvaluate(source) {
    const cleaned = normalizeExpression(source);
    if (!cleaned) {
        return 0;
    }

    if (!/^[0-9+\-*/.()]+$/.test(cleaned)) {
        throw new Error('Invalid expression');
    }

    const sanitized = cleaned.replace(/[+\-*/.]+$/g, '');
    if (!sanitized) {
        return 0;
    }

    return Function(`'use strict'; return (${sanitized});`)();
}

function appendValue(value) {
    if (justEvaluated && /[0-9.]/.test(value)) {
        expression = '';
    }

    if (expression === '0' && /[0-9]/.test(value) && !expression.includes('.')) {
        expression = value;
    } else {
        expression += value;
    }

    justEvaluated = false;
    updateDisplay();
}

function appendOperator(operator) {
    if (!expression && operator !== '-') {
        return;
    }

    const trimmed = expression.replace(/[+\-*/]+$/g, '');
    if (!trimmed && operator !== '-') {
        return;
    }

    expression = `${trimmed}${operator}`;
    justEvaluated = false;
    updateDisplay();
}

function applyPercent() {
    if (!expression) {
        return;
    }

    const match = expression.match(/^(.*?)(-?\d*\.?\d+)$/);
    if (!match) {
        return;
    }

    const prefix = match[1];
    const number = Number.parseFloat(match[2]);
    if (!Number.isFinite(number)) {
        return;
    }

    expression = `${prefix}(${number}/100)`;
    justEvaluated = false;
    updateDisplay();
}

function clearAll() {
    expression = '';
    justEvaluated = false;
    updateDisplay();
}

function evaluateExpression() {
    try {
        const result = safeEvaluate(expression);
        expression = formatOutput(result);
        justEvaluated = true;
        updateDisplay(result);
    } catch (error) {
        expression = '';
        justEvaluated = false;
        displayValue.textContent = 'Error';
        expressionValue.textContent = '0';
    }
}

function getCurrentNumericValue() {
    try {
        return safeEvaluate(expression || displayValue.textContent || '0');
    } catch (error) {
        return 0;
    }
}

function memoryAdd() {
    memoryValue += getCurrentNumericValue();
}

function memorySubtract() {
    memoryValue -= getCurrentNumericValue();
}

buttons.forEach((button) => {
    button.addEventListener('click', () => {
        const { action, value } = button.dataset;

        if (action === 'clear') {
            clearAll();
            return;
        }

        if (action === 'percent') {
            applyPercent();
            return;
        }

        if (action === 'memory-add') {
            memoryAdd();
            return;
        }

        if (action === 'memory-subtract') {
            memorySubtract();
            return;
        }

        if (action === 'equals') {
            evaluateExpression();
            return;
        }

        if (value && /[0-9.]/.test(value)) {
            appendValue(value);
            return;
        }

        if (value && /[+\-*/]/.test(value)) {
            appendOperator(value);
        }
    });
});

ctaButton?.addEventListener('click', () => {
    document.querySelector('#calculator-card')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
});

document.addEventListener('keydown', (event) => {
    const { key } = event;

    if (/[0-9]/.test(key) || key === '.') {
        event.preventDefault();
        appendValue(key);
        return;
    }

    if (['+', '-', '*', '/'].includes(key)) {
        event.preventDefault();
        appendOperator(key);
        return;
    }

    if (key === 'Enter' || key === '=') {
        event.preventDefault();
        evaluateExpression();
        return;
    }

    if (key === 'Backspace') {
        event.preventDefault();
        expression = expression.slice(0, -1);
        justEvaluated = false;
        updateDisplay();
        return;
    }

    if (key === 'Escape') {
        event.preventDefault();
        clearAll();
    }
});

updateDisplay();
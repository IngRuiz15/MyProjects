const display = document.getElementById('display');
const keys = document.querySelector('.keys');

const state = {
    current: '0',
    previous: null,
    operator: null,
    justEvaluated: false,
};

const MAX_LENGTH = 14;

function render() {
    display.textContent = state.current;
}

function inputDigit(digit) {
    if (state.justEvaluated) {
        state.current = digit;
        state.justEvaluated = false;
        return;
    }
    if (state.current.replace('-', '').replace('.', '').length >= MAX_LENGTH) return;
    state.current = state.current === '0' ? digit : state.current + digit;
}

function inputDecimal() {
    if (state.justEvaluated) {
        state.current = '0.';
        state.justEvaluated = false;
        return;
    }
    if (!state.current.includes('.')) {
        state.current += '.';
    }
}

function clearAll() {
    state.current = '0';
    state.previous = null;
    state.operator = null;
    state.justEvaluated = false;
}

function toggleSign() {
    if (state.current === '0') return;
    state.current = state.current.startsWith('-')
        ? state.current.slice(1)
        : '-' + state.current;
}

function percent() {
    state.current = String(parseFloat(state.current) / 100);
}

function compute(a, b, op) {
    switch (op) {
        case '+': return a + b;
        case '-': return a - b;
        case '*': return a * b;
        case '/': return b === 0 ? NaN : a / b;
        default: return b;
    }
}

function formatResult(value) {
    if (!Number.isFinite(value)) return 'Error';
    const rounded = Math.round(value * 1e10) / 1e10;
    return String(rounded);
}

function applyOperator(nextOperator) {
    const currentValue = parseFloat(state.current);
    if (state.operator && state.previous !== null && !state.justEvaluated) {
        const result = compute(state.previous, currentValue, state.operator);
        state.current = formatResult(result);
        state.previous = Number.isFinite(result) ? result : null;
    } else {
        state.previous = currentValue;
    }
    state.operator = nextOperator;
    state.justEvaluated = true;
}

function evaluate() {
    if (state.operator === null || state.previous === null) return;
    const currentValue = parseFloat(state.current);
    const result = compute(state.previous, currentValue, state.operator);
    state.current = formatResult(result);
    state.previous = null;
    state.operator = null;
    state.justEvaluated = true;
}

keys.addEventListener('click', (event) => {
    const target = event.target.closest('button');
    if (!target) return;

    if (target.dataset.digit !== undefined) {
        inputDigit(target.dataset.digit);
    } else if (target.dataset.operator) {
        applyOperator(target.dataset.operator);
    } else if (target.dataset.action) {
        switch (target.dataset.action) {
            case 'clear': clearAll(); break;
            case 'sign': toggleSign(); break;
            case 'percent': percent(); break;
            case 'decimal': inputDecimal(); break;
            case 'equals': evaluate(); break;
        }
    }
    render();
});

document.addEventListener('keydown', (event) => {
    const { key } = event;
    if (/^[0-9]$/.test(key)) inputDigit(key);
    else if (key === '.') inputDecimal();
    else if (key === '+' || key === '-' || key === '*' || key === '/') applyOperator(key);
    else if (key === 'Enter' || key === '=') { event.preventDefault(); evaluate(); }
    else if (key === 'Escape') clearAll();
    else if (key === '%') percent();
    else return;
    render();
});

render();

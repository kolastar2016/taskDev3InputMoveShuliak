// ===== СТАН =====
let letters = [];

let dragging = null;
let startMouseX = 0;
let startMouseY = 0;

let startLetterX = 0;
let startLetterY = 0;

let selecting = false;
let selectStartX = 0;
let selectStartY = 0;
let selectionEl = null;

// визначаємо Ctrl / Cmd
const isMac = /Mac|iPhone|iPad|iPod/.test(navigator.userAgent);
const modKeyName = isMac ? 'Cmd' : 'Ctrl';


// ===== КЛАС БУКВИ =====
class Letter {
    constructor(char, x, y) {
        this.char = char;
        this.x = x;
        this.y = y;

        this.w = 35;
        this.h = 35;

        this.selected = false;
        this.el = null;

        this.init();
    }

    init() {
        const el = document.createElement('div');
        el.className = 'letter';
        el.textContent = this.char;

        this.el = el;
        this.render();

        document.getElementById('textArea').appendChild(el);

        el.addEventListener('mousedown', (e) => this.handleMouseDown(e));
        el.addEventListener('click', (e) => this.handleClick(e));
    }

    render() {
        this.el.style.left = this.x + 'px';
        this.el.style.top = this.y + 'px';
    }

    handleMouseDown(e) {
        e.preventDefault();

        startMouseX = e.clientX;
        startMouseY = e.clientY;

        const modPressed = isMac ? e.metaKey : e.ctrlKey;

        // якщо зажат Ctrl/Cmd — тільки toggle, без drag
        if (modPressed) return;

        startLetterX = this.x;
        startLetterY = this.y;

        if (!this.selected) {
            letters.forEach(l => l.setSelected(false));
            this.setSelected(true);
        }

        dragging = this;
        this.el.classList.add('dragging');
    }

    handleClick(e) {
        const modPressed = isMac ? e.metaKey : e.ctrlKey;
        if (modPressed) {
            this.setSelected(!this.selected);
        }
    }

    setSelected(state) {
        this.selected = state;
        this.el.classList.toggle('selected', state);
    }

    isInsideRect(x1, y1, x2, y2) {
        const minX = Math.min(x1, x2);
        const maxX = Math.max(x1, x2);
        const minY = Math.min(y1, y2);
        const maxY = Math.max(y1, y2);

        const cx = this.x + this.w / 2;
        const cy = this.y + this.h / 2;

        return cx >= minX && cx <= maxX && cy >= minY && cy <= maxY;
    }
}


// ===== ОСНОВНІ ДІЇ =====
function applyText() {
    const input = document.getElementById('textInput');
    const text = input.value;

    if (!text.trim()) {
        alert('Введіть текст!');
        return;
    }

    clearLetters();

    let x = 10;
    let y = 10;

    for (let i = 0; i < text.length; i++) {
        const l = new Letter(text[i], x, y);
        letters.push(l);

        x += 40;

        // простий перенос рядка
        if (x > 700) {
            x = 10;
            y += 40;
        }
    }
}

function clearLetters() {
    letters.forEach(l => l.el.remove());
    letters = [];
}


// ===== DRAG =====
document.addEventListener('mousemove', (e) => {
    if (dragging) {
        const dx = e.clientX - startMouseX;
        const dy = e.clientY - startMouseY;

        letters.forEach(l => {
            if (l.selected) {
                l.x += dx;
                l.y += dy;
                l.render();
            }
        });

        startMouseX = e.clientX;
        startMouseY = e.clientY;
    }

    if (selecting) {
        const rect = textArea.getBoundingClientRect();

        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        updateSelection(x, y);
    }
});

document.addEventListener('mouseup', () => {
    if (dragging) {
        handleDrop(dragging);
        dragging.el.classList.remove('dragging');
        dragging = null;
    }

    if (selecting) {
        selecting = false;
        if (selectionEl) {
            selectionEl.remove();
            selectionEl = null;
        }
    }
});


// ===== Виділення =====
const textArea = document.getElementById('textArea');

textArea.addEventListener('mousedown', (e) => {
    const modPressed = isMac ? e.metaKey : e.ctrlKey;

    if (e.target.id !== 'textArea' || modPressed) return;

    selecting = true;

    const rect = textArea.getBoundingClientRect();
    selectStartX = e.clientX - rect.left;
    selectStartY = e.clientY - rect.top;

    letters.forEach(l => l.setSelected(false));
});

function updateSelection(x, y) {
    if (!selectionEl) {
        selectionEl = document.createElement('div');
        selectionEl.className = 'selection-box';
        textArea.appendChild(selectionEl);
    }

    const minX = Math.min(selectStartX, x);
    const minY = Math.min(selectStartY, y);
    const w = Math.abs(x - selectStartX);
    const h = Math.abs(y - selectStartY);

    selectionEl.style.left = minX + 'px';
    selectionEl.style.top = minY + 'px';
    selectionEl.style.width = w + 'px';
    selectionEl.style.height = h + 'px';

    letters.forEach(l => {
        l.setSelected(l.isInsideRect(selectStartX, selectStartY, x, y));
    });
}


// ===== DROP / SWAP =====
function handleDrop(dragged) {
    const selected = letters.filter(l => l.selected);

    if (selected.length === 1) {
        let nearest = null;
        let minDist = Infinity;

        for (const l of letters) {
            if (l === dragged) continue;

            const dx = dragged.x - l.x;
            const dy = dragged.y - l.y;
            const d = Math.sqrt(dx * dx + dy * dy);

            if (d < minDist) {
                minDist = d;
                nearest = l;
            }
        }

        if (nearest && minDist < 40) {
            nearest.x = startLetterX;
            nearest.y = startLetterY;
            nearest.render();
        }
    } else {
        checkSwaps();
    }
}

function checkSwaps() {
    for (let i = 0; i < letters.length; i++) {
        if (!letters[i].selected) continue;

        for (let j = 0; j < letters.length; j++) {
            if (i === j) continue;

            const dx = letters[i].x - letters[j].x;
            const dy = letters[i].y - letters[j].y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < 30) {
                swap(i, j);
            }
        }
    }
}

function swap(i, j) {
    const tmpX = letters[i].x;
    const tmpY = letters[i].y;

    letters[i].x = letters[j].x;
    letters[i].y = letters[j].y;

    letters[j].x = tmpX;
    letters[j].y = tmpY;

    letters[i].render();
    letters[j].render();
}


// ===== UI =====
document.getElementById('applyBtn').addEventListener('click', applyText);

document.getElementById('textInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') applyText();
});

window.addEventListener('load', () => {
    document.getElementById('instructions').textContent =
        `Для виділення: ${modKeyName} + клік`;
});
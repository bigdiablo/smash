const main = document.querySelector('main');
const swipe = document.querySelector('.swipe');
const match = document.querySelector('.match');
const deck = [...swipe.querySelectorAll('.card')].map(card => card.cloneNode(true));
let drag;

const set = (el, props) => Object.entries(props).forEach(([key, value]) => el.style.setProperty(`--${key}`, value));

const current = () => swipe.querySelector('.card:not(.out)');

const stack = () => {
    swipe.querySelectorAll('.card:not(.out)').forEach((card, i) => {
        set(card, { i });
        card.classList.toggle('top', !i);
    });
    main.classList.toggle('done', !current());
};

const open = img => {
    match.querySelector('img:last-child').src = img.src;
    match.querySelector('b').textContent = img.alt;
    match.showModal();
};

const fly = (card, dir, y = -40, v = 0) => {
    const x = dir * (innerWidth / 2 + 500);
    const from = parseFloat(card.style.getPropertyValue('--x')) || 0;
    const time = Math.min(Math.max(2 * Math.abs(x - from) / Math.abs(v), 200), 450);
    card.classList.add('out');
    set(card, { x, y, t: `${Math.round(time)}ms` });
    set(main, { x: dir * 150, p: 0 });
    stack();
    setTimeout(() => set(main, { x: 0 }), 300);
    setTimeout(() => card.remove(), time);
    if (dir > 0 && 'match' in card.dataset) setTimeout(() => open(card.querySelector('img')), time);
};

const release = e => {
    if (!drag) return;
    const { card, dx, dy, v, t } = drag;
    const flick = Math.abs(v) > .5 && e.timeStamp - t < 100 && Math.sign(v) === Math.sign(dx);
    drag = null;
    main.classList.remove('drag');
    if (Math.abs(dx) > 120 || flick) return fly(card, Math.sign(dx), dy * 2, flick ? v : 0);
    set(card, { x: 0, y: 0 });
    set(main, { x: 0, p: 0 });
};

swipe.addEventListener('pointerdown', e => {
    const card = current();
    if (drag || !card?.contains(e.target) || e.target.closest('a') || e.button) return;
    const box = card.getBoundingClientRect();
    card.setPointerCapture(e.pointerId);
    set(card, { r: e.clientY < box.top + box.height / 2 ? 1 : -1 });
    drag = { card, x: e.clientX, y: e.clientY, dx: 0, dy: 0, v: 0, t: e.timeStamp };
    main.classList.add('drag');
});

swipe.addEventListener('pointermove', e => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    drag.v = (dx - drag.dx) / Math.max(e.timeStamp - drag.t, 1);
    Object.assign(drag, { dx, dy, t: e.timeStamp });
    set(drag.card, { x: dx, y: dy });
    set(main, { x: dx, p: Math.min(Math.abs(dx) / 120, 1) });
});

swipe.addEventListener('pointerup', release);
swipe.addEventListener('pointercancel', release);

document.querySelector('.pass').onclick = () => current() && fly(current(), -1);
document.querySelector('.smash').onclick = () => current() && fly(current(), 1);

document.querySelector('.empty button').onclick = () => {
    swipe.prepend(...deck.map(card => card.cloneNode(true)));
    stack();
};

addEventListener('keydown', e => {
    const dir = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (dir && current() && !match.open) fly(current(), dir);
});

stack();

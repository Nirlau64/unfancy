import { palettes, scenes, steamScenes } from '../assets/pixel-corner/scenes.mjs';

const dayFormat = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit'
});
const sceneKeys = Object.keys(scenes);
const paletteKeys = Object.keys(palettes);
const controllers = new WeakMap();

export function berlinDay(date = new Date()) {
    const parts = Object.fromEntries(dayFormat.formatToParts(date).map(({ type, value }) => [type, value]));
    return [parts.year, parts.month, parts.day].join('-');
}

function hash(value) {
    let n = 2166136261;
    for (const char of value) n = Math.imul(n ^ char.codePointAt(0), 16777619);
    n ^= n >>> 16;
    n = Math.imul(n, 0x85ebca6b);
    n ^= n >>> 13;
    return n >>> 0;
}

export function selectPixelArt({
    appId = '', trackKey = '', date = new Date(), mapping = steamScenes
} = {}) {
    const day = berlinDay(date);
    const mapped = Object.hasOwn(mapping, appId) ? mapping[appId] : null;
    const scene = mapped && Object.hasOwn(scenes, mapped)
        ? mapped : sceneKeys[hash('scene:' + day) % sceneKeys.length];
    const palette = paletteKeys[hash(trackKey ? 'track:' + trackKey : 'palette:' + day) % paletteKeys.length];
    return { scene, palette };
}

function mount(home) {
    const holder = document.createElement('div');
    holder.className = 'pixel-corner';
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'pixel-corner__fold';
    button.setAttribute('aria-label', 'Pixel-Ecke öffnen');
    button.setAttribute('aria-expanded', 'false');
    button.setAttribute('aria-controls', 'pixel-corner-art');

    const canvas = document.createElement('canvas');
    canvas.id = 'pixel-corner-art';
    canvas.className = 'pixel-corner__art';
    canvas.width = canvas.height = 32;
    canvas.hidden = true;
    canvas.setAttribute('role', 'img');
    holder.append(canvas, button);
    home.append(holder);

    let data = {};
    let lastImage = '';
    function paint() {
        const { scene, palette } = selectPixelArt(data);
        const key = scene + ':' + palette;
        if (key === lastImage) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (const [x, y, width, height, ink] of scenes[scene].pixels) {
            ctx.fillStyle = palettes[palette][ink];
            ctx.fillRect(x, y, width, height);
        }
        canvas.setAttribute('aria-label', 'Pixelbild: ' + scenes[scene].label);
        lastImage = key;
    }

    function setOpen(open) {
        if (open) paint();
        canvas.hidden = !open;
        button.setAttribute('aria-expanded', String(open));
        button.setAttribute('aria-label', open ? 'Pixel-Ecke schließen' : 'Pixel-Ecke öffnen');
    }

    button.addEventListener('click', () => setOpen(canvas.hidden));
    holder.addEventListener('keydown', event => {
        if (event.key === 'Escape' && !canvas.hidden) setOpen(false);
    });

    return {
        version: 0,
        update(update) {
            data = { ...data, ...update };
            if (!canvas.hidden) paint();
        }
    };
}

// Capture the Home node, so late results cannot update a replacement view.
export function beginPixelCornerUpdate(home) {
    if (!home) return () => {};
    let controller = controllers.get(home);
    if (!controller) {
        controller = mount(home);
        controllers.set(home, controller);
    }
    const version = ++controller.version;
    return update => {
        if (home.isConnected && version === controller.version) controller.update(update);
    };
}

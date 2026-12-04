import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { berlinDay, selectPixelArt, beginPixelCornerUpdate } from '../js/pixel-corner.mjs';
import { scenes, palettes, steamScenes } from '../assets/pixel-corner/scenes.mjs';

const date = new Date('2026-12-04T20:00:00Z');

test('Berlin date rolls over at local midnight and each daily pair is stable', () => {
    assert.equal(berlinDay(new Date('2026-12-04T22:59:59Z')), '2026-12-04');
    assert.equal(berlinDay(new Date('2026-12-04T23:00:00Z')), '2026-12-05');
    assert.equal(berlinDay(new Date('2026-07-04T22:00:00Z')), '2026-07-05');
    const pair = selectPixelArt({ date });
    assert.deepEqual(pair, selectPixelArt({ date: new Date('2026-12-04T02:00:00Z') }));
    assert.ok(Object.hasOwn(scenes, pair.scene));
    assert.ok(Object.hasOwn(palettes, pair.palette));
    const pairs = new Set(Array.from({ length: 60 }, (_, day) => JSON.stringify(selectPixelArt({ date: new Date(Date.UTC(2026, 0, day + 1)) }))));
    assert.ok(pairs.size > 5);
});

test('Steam and Spotify independently replace only their own daily fallback', () => {
    const mapping = { 123: 'harbor' };
    const idle = selectPixelArt({ date });
    const steam = selectPixelArt({ appId: '123', mapping, date });
    const spotify = selectPixelArt({ trackKey: 'same-song', mapping, date });
    const both = selectPixelArt({ appId: '123', trackKey: 'same-song', mapping, date });
    assert.deepEqual(steam, { scene: 'harbor', palette: idle.palette });
    assert.equal(spotify.scene, idle.scene);
    assert.deepEqual(both, { scene: 'harbor', palette: spotify.palette });
    assert.equal(selectPixelArt({ trackKey: 'same-song', date: new Date('2026-12-21') }).palette, spotify.palette);
    for (const appId of ['unknown', '__proto__', 'constructor', 'broken']) {
        assert.deepEqual(selectPixelArt({ appId, mapping: { ...mapping, broken: 'missing' }, date }), idle);
    }
    assert.deepEqual(steamScenes, {});
});

test('every example fits the canvas and module assets are precached', () => {
    for (const scene of Object.values(scenes)) for (const [x, y, w, h, ink] of scene.pixels) {
        assert.ok(x >= 0 && y >= 0 && x + w <= 32 && y + h <= 32 && w > 0 && h > 0);
        assert.ok(ink >= 0 && ink < 5);
    }
    for (const palette of Object.values(palettes)) assert.equal(palette.length, 5);
    const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
    for (const path of ['/js/pixel-corner.mjs', '/assets/pixel-corner/scenes.mjs']) assert.ok(sw.includes(path));
});

test('control mounts once, paints on open, ignores superseded updates and supports Escape', () => {
    class Element {
        constructor(tag) { this.tag = tag; this.children = []; this.attributes = {}; this.events = {}; this.draws = 0; this.isConnected = true; }
        append(...children) { this.children.push(...children); }
        setAttribute(name, value) { this.attributes[name] = value; }
        addEventListener(name, callback) { this.events[name] = callback; }
        getContext() { return { clearRect() {}, fillRect: () => { this.draws++; } }; }
    }
    globalThis.document = { createElement: tag => new Element(tag) };
    try {
        const home = new Element('main');
        const old = beginPixelCornerUpdate(home);
        const current = beginPixelCornerUpdate(home);
        assert.equal(home.children.length, 1);
        const [holder] = home.children;
        const [canvas, button] = holder.children;
        assert.equal(canvas.hidden, true);
        current({ trackKey: 'one' });
        button.events.click();
        assert.equal(canvas.hidden, false);
        assert.equal(button.attributes['aria-expanded'], 'true');
        assert.ok(canvas.draws > 0);
        const count = canvas.draws;
        old({ trackKey: 'old' });
        assert.equal(canvas.draws, count);
        holder.events.keydown({ key: 'Escape' });
        assert.equal(canvas.hidden, true);
        assert.equal(button.attributes['aria-expanded'], 'false');
    } finally { delete globalThis.document; }
});

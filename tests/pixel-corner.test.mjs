import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { berlinDay, selectPixelArt } from '../js/pixel-corner.mjs';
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
    const pairs = Array.from({ length: 60 }, (_, day) =>
        selectPixelArt({ date: new Date(Date.UTC(2026, 0, day + 1)) }));
    assert.ok(new Set(pairs.map(({ palette }) => palette)).size > 1, 'idle palettes vary by day');
    assert.deepEqual(new Set(pairs.map(({ scene }) => scene)), new Set(['hunt', 'warframe', 'lol']));
});

test('Steam and Spotify independently replace only their own daily fallback', () => {
    const mapping = { 123: 'pasture' };
    const idle = selectPixelArt({ date });
    const steam = selectPixelArt({ appId: '123', mapping, date });
    const spotify = selectPixelArt({ trackKey: 'same-song', mapping, date });
    const both = selectPixelArt({ appId: '123', trackKey: 'same-song', mapping, date });
    assert.deepEqual(steam, { scene: 'pasture', palette: idle.palette });
    assert.equal(spotify.scene, idle.scene);
    assert.deepEqual(both, { scene: 'pasture', palette: spotify.palette });
    assert.equal(selectPixelArt({ trackKey: 'same-song', date: new Date('2026-12-21') }).palette, spotify.palette);
    for (const appId of ['unknown', '__proto__', 'constructor', 'broken']) {
        assert.deepEqual(selectPixelArt({ appId, mapping: { ...mapping, broken: 'missing' }, date }), idle);
    }
    assert.equal(steamScenes[594650], 'hunt');
    assert.equal(steamScenes[230410], 'warframe');
    assert.equal(selectPixelArt({ appId: 594650, date }).scene, 'hunt');
    assert.equal(selectPixelArt({ appId: 230410, date }).scene, 'warframe');
});

test('the four approved League motifs participate in the daily draw without a Steam app ID', () => {
    const days = Array.from({ length: 60 }, (_, i) => new Date(Date.UTC(2026, 0, i + 1, 12)));
    const chosen = days.find(day => selectPixelArt({date: day}).scene === 'lol');
    assert.ok(chosen);
    assert.equal(selectPixelArt({date: chosen, trackKey:'spotify-track'}).scene, 'lol');
    assert.equal(selectPixelArt({date: chosen, appId:'594650'}).scene, 'hunt');
    assert.ok(!Object.values(steamScenes).includes('lol'));
    assert.deepEqual(scenes.lol.sprites.map(s => s.role), ['sona','xerath','leona','aram-map']);
    assert.ok(scenes.lol.sprites.every(s => s.grid === 32 && s.detail.length > 0));
});

test('scene and detail layers fit their respective raster, and the modules are precached', () => {
    for (const scene of Object.values(scenes)) for (const sprite of scene.sprites) {
        const {grid=16, colors, pixels, detail} = sprite;
        const check = (rectangles, bound) => {
            for (const [x, y, w, h, ink] of rectangles) {
                assert.ok(x >= 0 && y >= 0 && x + w <= bound && y + h <= bound && w > 0 && h > 0);
                assert.ok(ink >= 0 && ink < (colors?.length ?? 5));
            }
        };
        check(pixels, grid);
        if (detail) check(detail, grid * 2);
    }
    const relic=scenes.hunt.sprites.find(({role})=>role==='relic');
    assert.equal(relic.grid,32);
    assert.ok(relic.detail.some(rect=>rect.slice(0,4).some(value=>value%2)));
    for (const palette of Object.values(palettes)) assert.equal(palette.length, 5);
    const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
    for (const path of ['/js/pixel-corner.mjs', '/assets/pixel-corner/scenes.mjs']) assert.ok(sw.includes(path));
});

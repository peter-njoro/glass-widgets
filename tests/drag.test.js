import test from 'node:test';
import assert from 'node:assert/strict';
import {clampWidgetPosition, getPositionPercent} from '../widgets/drag.js';

test('clamps a dragged widget within monitor edges', () => {
    assert.deepEqual(clampWidgetPosition(-20, 900, 120, 100, 800, 600), {x: 0, y: 500});
});

test('centers an oversized widget on the monitor axis', () => {
    assert.deepEqual(clampWidgetPosition(12, 5, 900, 100, 800, 600), {x: 0, y: 5});
});

test('converts widget center to monitor-relative percentages', () => {
    assert.deepEqual(getPositionPercent(100, 100, 200, 100, 800, 600), {x: 25, y: 25});
});

test('normalizes fractional coordinates and clamps saved percentages', () => {
    assert.deepEqual(getPositionPercent(-50.5, 550.5, 100, 100, 800, 600), {x: 0, y: 100});
});

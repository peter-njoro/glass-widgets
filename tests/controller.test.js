import test from 'node:test';
import assert from 'node:assert/strict';
import {WidgetDragController} from '../widgets/drag.js';

function harness() {
    const monitor = {x: 100, y: 50, width: 800, height: 600};
    const widget = {
        x: 40, y: 60, width: 200, height: 100,
        get_transformed_position() { return [monitor.x + this.x, monitor.y + this.y]; },
        get_size() { return [this.width, this.height]; },
        set_position(x, y) { this.x = x; this.y = y; },
        get_position() { return [this.x, this.y]; },
    };
    const states = [];
    const saves = [];
    const dismissed = {count: 0};
    const controller = new WidgetDragController({
        stage: {grab: () => ({dismiss: () => dismissed.count++})},
        getMonitor: () => monitor,
        savePosition: (_widget, pos) => saves.push(pos),
        onDragStateChanged: (_widget, active) => states.push(active),
    });
    return {controller, widget, states, saves, dismissed, monitor};
}

test('drag preserves pointer offset, clamps, and saves centered percentages on release', () => {
    const h = harness();
    assert.equal(h.controller.start(h.widget, {
        get_button: () => 1, get_coords: () => [160, 130],
    }), true);
    h.controller.motion({get_coords: () => [950, 700]});
    assert.deepEqual(h.widget.get_position(), [600, 500]);
    h.controller.finish();
    assert.equal(h.saves.length, 1);
    assert.equal(h.saves[0].x, 87.5);
    assert.ok(Math.abs(h.saves[0].y - 275 / 3) < 1e-12);
    assert.deepEqual(h.states, [true, false]);
    assert.equal(h.dismissed.count, 1);
});

test('cancel ends a drag without persisting a position', () => {
    const h = harness();
    h.controller.start(h.widget, {get_button: () => 1, get_coords: () => [160, 130]});
    assert.equal(h.controller.cancel(h.widget), true);
    assert.deepEqual(h.saves, []);
    assert.equal(h.controller.activeWidget, null);
});

test('drag uses current widget size when a card resizes mid-drag', () => {
    const h = harness();
    h.controller.start(h.widget, {get_button: () => 1, get_coords: () => [160, 130]});
    h.widget.width = 400;
    h.controller.motion({get_coords: () => [850, 650]});
    assert.deepEqual(h.widget.get_position(), [400, 500]);
});

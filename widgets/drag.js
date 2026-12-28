'use strict';

export function clampWidgetPosition(x, y, width, height, monitorWidth, monitorHeight) {
    return {
        x: Math.max(0, Math.min(x, Math.max(0, monitorWidth - width))),
        y: Math.max(0, Math.min(y, Math.max(0, monitorHeight - height))),
    };
}

export function getPositionPercent(x, y, width, height, monitorWidth, monitorHeight) {
    const centerX = x + width / 2;
    const centerY = y + height / 2;
    return {
        x: Math.max(0, Math.min(100, centerX / monitorWidth * 100)),
        y: Math.max(0, Math.min(100, centerY / monitorHeight * 100)),
    };
}

export class WidgetDragController {
    constructor({stage, getMonitor, savePosition, onDragStateChanged}) {
        this._stage = stage;
        this._getMonitor = getMonitor;
        this._savePosition = savePosition;
        this._onDragStateChanged = onDragStateChanged;
        this._active = null;
    }

    get activeWidget() {
        return this._active?.widget ?? null;
    }

    start(widget, event) {
        if (this._active)
            this.cancel();
        if (event.get_button() !== 1)
            return false;

        const monitor = this._getMonitor();
        if (!monitor)
            return false;

        const [pointerX, pointerY] = event.get_coords();
        const [widgetX, widgetY] = widget.get_transformed_position();
        this._active = {
            widget,
            grab: this._stage.grab(widget),
            offsetX: pointerX - widgetX,
            offsetY: pointerY - widgetY,
            monitor,
        };
        this._onDragStateChanged(widget, true);
        return true;
    }

    motion(event) {
        if (!this._active)
            return false;

        const drag = this._active;
        const monitor = this._getMonitor();
        if (!monitor || monitor !== drag.monitor) {
            this.cancel();
            return false;
        }
        const [pointerX, pointerY] = event.get_coords();
        const [width, height] = drag.widget.get_size();
        const position = clampWidgetPosition(
            pointerX - drag.offsetX - monitor.x,
            pointerY - drag.offsetY - monitor.y,
            width,
            height,
            monitor.width,
            monitor.height);
        drag.widget.set_position(position.x, position.y);
        return true;
    }

    finish() {
        if (!this._active)
            return false;

        const drag = this._active;
        const monitor = this._getMonitor();
        if (monitor === drag.monitor) {
            const [x, y] = drag.widget.get_position();
            const [width, height] = drag.widget.get_size();
            this._savePosition(drag.widget,
                getPositionPercent(x, y, width, height, monitor.width, monitor.height));
        }
        this._end(drag);
        return true;
    }

    cancel(widget = null) {
        if (!this._active || (widget && this._active.widget !== widget))
            return false;
        this._end(this._active);
        return true;
    }

    _end(drag) {
        this._active = null;
        drag.grab.dismiss();
        this._onDragStateChanged(drag.widget, false);
    }
}

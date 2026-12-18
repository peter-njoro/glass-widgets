'use strict';

// TEMPORARY: keep enabled while diagnosing weather failures; remove after use.
const WEATHER_DEBUG_ENABLED = true;

export function debugWeather(message) {
    if (WEATHER_DEBUG_ENABLED)
        printerr(`[glass-widgets weather] ${message}`);
}

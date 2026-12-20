# SOLARIS architecture

## Layers

- `src/pages` — route-level screens
- `src/layouts` and `src/components` — reusable UI
- `src/scenes` — Three.js / React Three Fiber environments
- `src/forecasting` — statistical models, metrics, backtesting
- `src/data` — synthetic generation, CSV parsing, aggregations, weather adapter
- `src/store` — Zustand application state
- `src/hooks` — derived data selectors
- `src/utils` — formatting, dates, persistence, report export

## Data flow

1. On first load, SOLARIS generates 120 days of hourly records for four locations.
2. Records persist in IndexedDB. Settings and the demo session persist in localStorage.
3. Dashboard selectors filter by location and time range.
4. Forecasting modules consume the filtered series and return predictions, intervals, and metrics.
5. CSV import validates rows with Zod and PapaParse, then merges records into the same store.

## Weather adapter

`src/data/weather.ts` exposes a `WeatherProvider` interface. The demo uses `createSyntheticWeatherProvider`. A free weather API can implement the same interface later without rewriting the UI.

## 3D

Landing and solar explorer scenes are lazy-loaded. Mobile reduces panel count, particles, shadows, and device pixel ratio.

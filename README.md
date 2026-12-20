# SOLARIS — Energy Intelligence & Forecasting

SOLARIS is a professional demo platform for energy demand forecasting, solar generation forecasting, weather context, analytics, CSV data management, and report export.

The default dataset is **deterministic and synthetic**. Weather values are **simulated**. Forecast scores describe this demo series only and are not real-world accuracy claims.

## Features

- Cinematic 3D landing page with a solar farm, transmission towers, and live demo KPIs
- Operations dashboard with location and time-range filters
- Demand forecasting for hourly, daily, weekly, and monthly horizons
- Solar forecasting with weather impact and an interactive 3D farm
- Five TypeScript forecasting models with MAE, RMSE, MAPE, and backtesting
- Weather insights, analytics, CSV import/export, and PDF/CSV reports
- Dark cinematic theme and a full white light theme
- Persistent settings and demo data in localStorage and IndexedDB

## Requirements

- Node.js 20 or newer
- npm 10 or newer

No paid APIs, databases, or authentication services are required.

## Installation

```bash
npm install
npm run dev
```

The app runs at [http://localhost:5173](http://localhost:5173).

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the local development server |
| `npm run build` | Typecheck and create a production build in `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run Oxlint |

## Demo login

- Email: `analyst@solaris.demo`
- Password: `solaris`

The dashboard can also be opened without signing in. Login stores a local demo session only.

## Application routes

| Route | Page |
| --- | --- |
| `/` | Landing page |
| `/about` | About |
| `/login` | Demo login |
| `/app` | Overview dashboard |
| `/app/demand` | Demand forecast |
| `/app/solar` | Solar forecast |
| `/app/analytics` | Energy analytics |
| `/app/weather` | Weather insights |
| `/app/models` | Model performance and backtesting |
| `/app/data` | CSV import, quality checks, and export |
| `/app/reports` | Demand, solar, and performance reports |
| `/app/settings` | Theme, model, and demo-data controls |

## Project architecture

```text
src/
  components/     Reusable UI, charts, and layout pieces
  constants/      Locations, models, navigation, theme tokens
  data/           Synthetic generation, CSV parsing, aggregations, weather adapter
  forecasting/    Statistical models, metrics, backtesting
  hooks/          Derived data selectors
  layouts/        Dashboard shell
  pages/          Route-level screens
  scenes/         Three.js / React Three Fiber environments
  store/          Zustand application state
  types/          Shared TypeScript interfaces
  utils/          Dates, formatting, persistence, report export
docs/             Architecture, forecasting, and deployment notes
public/samples/   CSV templates and a 90-day sample dataset
```

Data flow:

1. On first load, SOLARIS generates 120 days of hourly records for four locations.
2. Records persist in IndexedDB. Settings and the demo session persist in localStorage.
3. Dashboard selectors filter by location and time range.
4. Forecasting modules consume the filtered series and return predictions, intervals, and metrics.
5. CSV import validates rows with Zod and PapaParse, then merges records into the same store.

`src/data/weather.ts` exposes a `WeatherProvider` interface. The demo uses simulated weather. A free weather API can implement the same interface later without rewriting the UI.

## Forecasting methodology

SOLARIS implements transparent statistical models in TypeScript. It does not call an external AI service.

1. **Moving Average** — trailing mean of recent observations
2. **Weighted Moving Average** — higher weight on the newest points
3. **Linear Regression** — ordinary least squares trend on a recent window
4. **Exponential Smoothing** — Holt level-and-trend smoothing
5. **Seasonal Pattern** — hour-of-day and weekday profiles scaled by recent level

Evaluation uses MAE, RMSE, and MAPE. Backtesting splits history into training and held-out periods, then walks forward using only prior observations. Confidence intervals use residual standard deviation and widen slightly across the horizon.

These models are educational. They do not ingest live weather forecasts, market prices, or grid topology.

## Sample data

Download templates and a 90-day sample from **Data Management**. Static copies also live in `public/samples/`:

- `solaris-energy-template.csv`
- `solaris-demand-template.csv`
- `solaris-solar-template.csv`
- `solaris-sample-90d.csv`

CSV files should include a `timestamp` column and at least one of `demandMw` or `solarMw`. Optional columns include `locationId`, `temperatureC`, `cloudCoverPct`, `humidityPct`, `solarRadiationWm2`, and `windSpeedMs`.

Use **Reset demo dataset** on the Data Management or Settings page to restore the generated demo records.

## Deployment

SOLARIS is a static Vite SPA and can be hosted on a free static platform.

### Vercel

1. Import the repository.
2. Framework preset: Vite.
3. Build command: `npm run build`
4. Output directory: `dist`

`vercel.json` rewrites all routes to `index.html`.

### Netlify

1. Build command: `npm run build`
2. Publish directory: `dist`

`netlify.toml` includes the SPA redirect.

### Local production check

```bash
npm run build
npm run preview
```

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Forecasting methodology](docs/FORECASTING.md)
- [Deployment](docs/DEPLOYMENT.md)

## Stack

React, TypeScript, Vite, Three.js, React Three Fiber, Drei, Tailwind CSS, Framer Motion, Recharts, Zustand, React Router, Zod, PapaParse, date-fns, jsPDF.

## License and usage

This project is a portfolio and demonstration application. Do not use the synthetic forecasts as operational grid guidance.

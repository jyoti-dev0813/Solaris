# Forecasting methodology

SOLARIS implements transparent statistical models in TypeScript. It does not call an external AI service.

## Models

1. **Moving Average** — trailing mean of recent observations.
2. **Weighted Moving Average** — linearly increasing weights toward the newest points.
3. **Linear Regression** — ordinary least squares trend on a recent window.
4. **Exponential Smoothing** — Holt level-and-trend smoothing.
5. **Seasonal Pattern** — hour-of-day and weekday profiles scaled by recent level.

## Evaluation

- MAE, RMSE, and MAPE are computed from one-step predictions.
- Backtesting splits history into training and held-out test periods, then walks forward using only prior observations.
- Confidence intervals use residual standard deviation from recent one-step errors and widen slightly across the horizon.

## Limitations

These models are educational and operationally simple. They do not ingest live weather forecasts, market prices, or grid topology. Synthetic-data scores must not be presented as real-world forecasting accuracy.

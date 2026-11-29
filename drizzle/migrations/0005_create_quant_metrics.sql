CREATE TABLE public.quant_metrics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  stock_id text NOT NULL REFERENCES public.stocks(ticker) ON DELETE CASCADE,
  calculation_date date NOT NULL,
  latest_close numeric,
  currency text NOT NULL,
  quant_score numeric,
  momentum_score numeric,
  trend_score numeric,
  relative_strength_score numeric,
  risk_score numeric,
  technical_score numeric,
  return_1w numeric, return_1m numeric, return_3m numeric, return_6m numeric, return_1y numeric,
  rs_1m numeric, rs_3m numeric, rs_6m numeric, rs_1y numeric,
  sma20 numeric, sma50 numeric, sma200 numeric,
  price_vs_sma20 numeric, price_vs_sma50 numeric, price_vs_sma200 numeric,
  rsi14 numeric, macd numeric, macd_signal numeric, macd_histogram numeric,
  volatility_20d numeric, volatility_60d numeric, max_drawdown numeric,
  benchmark_symbol text,
  observations integer NOT NULL,
  history_start date,
  missing jsonb NOT NULL DEFAULT '[]'::jsonb,
  explanation text NOT NULL DEFAULT '',
  methodology_version text NOT NULL,
  source text NOT NULL DEFAULT 'EODHD',
  calculated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (stock_id, calculation_date)
);
CREATE INDEX quant_metrics_latest_idx ON public.quant_metrics (stock_id, calculation_date DESC);
GRANT SELECT ON public.quant_metrics TO authenticated;
GRANT ALL ON public.quant_metrics TO service_role;
ALTER TABLE public.quant_metrics ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Signed-in users can read quant metrics" ON public.quant_metrics FOR SELECT TO authenticated USING (true);
ALTER TABLE public.price_history ADD COLUMN IF NOT EXISTS provider_symbol text;
ALTER TABLE public.price_history ADD COLUMN IF NOT EXISTS fetched_at timestamptz;
CREATE UNIQUE INDEX IF NOT EXISTS price_history_provider_symbol_day_uq ON public.price_history (provider_symbol, observed_at, source);
CREATE INDEX IF NOT EXISTS price_history_ticker_observed_idx ON public.price_history (ticker, observed_at);
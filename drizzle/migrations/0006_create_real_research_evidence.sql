CREATE TABLE public.macro_observations (
  series_id text NOT NULL,
  observed_at date NOT NULL,
  value numeric NOT NULL CHECK (value::text NOT IN ('NaN','Infinity','-Infinity')),
  source text NOT NULL DEFAULT 'Sveriges Riksbank',
  fetched_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (series_id, observed_at)
);
GRANT SELECT ON public.macro_observations TO authenticated;
GRANT ALL ON public.macro_observations TO service_role;
ALTER TABLE public.macro_observations ENABLE ROW LEVEL SECURITY;
CREATE POLICY macro_observations_read ON public.macro_observations FOR SELECT TO authenticated USING (true);
CREATE INDEX macro_observations_recent ON public.macro_observations(series_id, observed_at DESC);

CREATE TABLE public.news_articles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ticker text NOT NULL,
  provider_article_id text NOT NULL,
  published_at timestamptz NOT NULL,
  url text NOT NULL,
  polarity numeric,
  neg numeric,
  neu numeric,
  pos numeric,
  fetched_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (ticker, provider_article_id)
);
GRANT SELECT ON public.news_articles TO authenticated;
GRANT ALL ON public.news_articles TO service_role;
ALTER TABLE public.news_articles ENABLE ROW LEVEL SECURITY;
CREATE POLICY news_articles_read ON public.news_articles FOR SELECT TO authenticated USING (true);
CREATE INDEX news_articles_ticker_published ON public.news_articles(ticker, published_at DESC);

CREATE TABLE public.insider_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ticker text NOT NULL,
  issuer text NOT NULL,
  isin text,
  person_role text NOT NULL DEFAULT '',
  nature text NOT NULL,
  transaction_date date NOT NULL,
  published_at date NOT NULL,
  volume numeric,
  unit text,
  price numeric,
  currency text,
  fetched_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT insider_transactions_unique UNIQUE NULLS NOT DISTINCT (ticker, published_at, person_role, transaction_date, volume, price)
);
GRANT SELECT ON public.insider_transactions TO authenticated;
GRANT ALL ON public.insider_transactions TO service_role;
ALTER TABLE public.insider_transactions ENABLE ROW LEVEL SECURITY;
CREATE POLICY insider_transactions_read ON public.insider_transactions FOR SELECT TO authenticated USING (true);
CREATE INDEX insider_transactions_ticker_date ON public.insider_transactions(ticker, transaction_date DESC);

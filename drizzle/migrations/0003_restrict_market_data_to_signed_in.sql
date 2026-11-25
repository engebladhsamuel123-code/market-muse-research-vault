DO $$
DECLARE t text; p text;
BEGIN
  FOR t, p IN SELECT * FROM (VALUES
    ('news','news_read'),('price_history','price_read'),('financial_data_points','point_read'),
    ('ai_analysis','analysis_read'),('stocks','stock_read'),('technical_indicators','technical_read'),
    ('sentiment','sentiment_read'),('ai_scores','scores_read'),('fundamentals','fundamental_read')) v(t,p)
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', p, t);
    EXECUTE format('REVOKE ALL ON public.%I FROM anon', t);
    EXECUTE format('GRANT SELECT ON public.%I TO authenticated', t);
    EXECUTE format('CREATE POLICY %I ON public.%I FOR SELECT TO authenticated USING (auth.uid() IS NOT NULL)', p, t);
  END LOOP;
END $$;
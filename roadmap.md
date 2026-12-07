# AI Investor
## News Watch
- [ ] Verify official feeds and implement isolated collection, deduplication and budgets
- [ ] Strict AI triage, display-only briefings and classified sentiment evidence
- [ ] Owner-scoped news alerts, real news page and stock news panel
- [ ] Schedule collection, test rules and verify signed-in flow
- [ ] Research terminal, all nine pages and stock detail
- [ ] Provenance-aware demo data, weighted scoring and tests
- [ ] Private Cloud schema, saved watchlists, alerts and portfolio
- [ ] Authentication with display name, currency, market and notification preferences; no V1 roles
- [ ] Desktop/mobile flow, security and route verification

## Real-data architecture (preserve approved UI)
- [ ] Audit and extend market-data schema and time-series indexes
- [ ] Normalize point-level provenance and reject invalid/mixed inputs
- [ ] Quantitative indicators and evidence-based score contracts
- [ ] Structured agent inputs/outputs without fabricated numbers
- [ ] Server ingestion/read interfaces; no external API connections
- [ ] Test pipeline and report existing/new tables and integration gaps
## Real market data (prices first)
- [x] Confirm provider and API key
- [x] Price history storage, stock charts, search, connection check
- [x] Stock page EOD/Delayed labels and chart periods

## Real macro, news sentiment and insider evidence
- [x] Integrate uploaded Riksbank source and research pipeline; verify official series, macro evidence and signed-in research
- [ ] Store Riksbank observations, EODHD news metadata and Finansinspektionen insider transactions
- [ ] Add deterministic macro, sentiment and insider calculations with unit tests
- [ ] Feed only aggregated evidence to macro and sentiment agents; keep BUY gated by fundamentals or valuation
- [ ] Verify the research flow, provider routes, labels and request caching

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      ai_analysis: {
        Row: {
          agent: string
          agent_version: string | null
          as_of: string
          created_at: string
          currency: string | null
          id: string
          input_point_ids: string[]
          is_demo: boolean
          model: string
          payload: NonNullable<Json>
          period: string | null
          schema_version: string | null
          source: string
          ticker: string
        }
        ComputedFields: never
        Insert: {
          agent: string
          agent_version?: string | null
          as_of: string
          created_at?: string
          currency?: string | null
          id?: string
          input_point_ids?: string[]
          is_demo?: boolean
          model: string
          payload: NonNullable<Json>
          period?: string | null
          schema_version?: string | null
          source: string
          ticker: string
        }
        Update: {
          agent?: string
          agent_version?: string | null
          as_of?: string
          created_at?: string
          currency?: string | null
          id?: string
          input_point_ids?: string[]
          is_demo?: boolean
          model?: string
          payload?: NonNullable<Json>
          period?: string | null
          schema_version?: string | null
          source?: string
          ticker?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_analysis_ticker_fkey"
            columns: ["ticker"]
            isOneToOne: false
            referencedRelation: "stocks"
            referencedColumns: ["ticker"]
          },
        ]
      }
      ai_scores: {
        Row: {
          as_of: string
          components: NonNullable<Json>
          components_provenance: NonNullable<Json>
          created_at: string
          currency: string | null
          id: string
          input_point_ids: string[]
          is_demo: boolean
          methodology_version: string | null
          period: string | null
          source: string | null
          ticker: string
          total: number
          weights: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          as_of: string
          components: NonNullable<Json>
          components_provenance?: NonNullable<Json>
          created_at?: string
          currency?: string | null
          id?: string
          input_point_ids?: string[]
          is_demo?: boolean
          methodology_version?: string | null
          period?: string | null
          source?: string | null
          ticker: string
          total: number
          weights: NonNullable<Json>
        }
        Update: {
          as_of?: string
          components?: NonNullable<Json>
          components_provenance?: NonNullable<Json>
          created_at?: string
          currency?: string | null
          id?: string
          input_point_ids?: string[]
          is_demo?: boolean
          methodology_version?: string | null
          period?: string | null
          source?: string | null
          ticker?: string
          total?: number
          weights?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "ai_scores_ticker_fkey"
            columns: ["ticker"]
            isOneToOne: false
            referencedRelation: "stocks"
            referencedColumns: ["ticker"]
          },
        ]
      }
      alerts: {
        Row: {
          created_at: string
          direction: string
          enabled: boolean
          id: string
          kind: string
          status: string
          threshold: number
          ticker: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          direction: string
          enabled?: boolean
          id?: string
          kind: string
          status?: string
          threshold: number
          ticker: string
          user_id?: string
        }
        Update: {
          created_at?: string
          direction?: string
          enabled?: boolean
          id?: string
          kind?: string
          status?: string
          threshold?: number
          ticker?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "alerts_ticker_fkey"
            columns: ["ticker"]
            isOneToOne: false
            referencedRelation: "stocks"
            referencedColumns: ["ticker"]
          },
        ]
      }
      api_budget: {
        Row: {
          day: string
          provider: string
          used: number
        }
        ComputedFields: never
        Insert: {
          day?: string
          provider: string
          used?: number
        }
        Update: {
          day?: string
          provider?: string
          used?: number
        }
        Relationships: []
      }
      backtest_results: {
        Row: {
          backtest_id: string
          created_at: string
          engine_version: string
          id: string
          metrics: NonNullable<Json>
          user_id: string
        }
        ComputedFields: never
        Insert: {
          backtest_id: string
          created_at?: string
          engine_version: string
          id?: string
          metrics: NonNullable<Json>
          user_id: string
        }
        Update: {
          backtest_id?: string
          created_at?: string
          engine_version?: string
          id?: string
          metrics?: NonNullable<Json>
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "backtest_results_backtest_id_user_id_fkey"
            columns: ["backtest_id", "user_id"]
            isOneToOne: false
            referencedRelation: "backtests"
            referencedColumns: ["id", "user_id"]
          },
        ]
      }
      backtests: {
        Row: {
          config: NonNullable<Json>
          created_at: string
          id: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          config: NonNullable<Json>
          created_at?: string
          id?: string
          status?: string
          user_id?: string
        }
        Update: {
          config?: NonNullable<Json>
          created_at?: string
          id?: string
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      financial_data_points: {
        Row: {
          available_at: string
          created_at: string
          currency: string
          data_type: string
          id: string
          ingestion_id: string
          input_point_ids: string[]
          is_demo: boolean
          methodology_version: string | null
          observed_at: string
          period: string
          provenance: string
          source: string
          ticker: string
          unit: string
          value: number
        }
        ComputedFields: never
        Insert: {
          available_at: string
          created_at?: string
          currency: string
          data_type: string
          id: string
          ingestion_id: string
          input_point_ids?: string[]
          is_demo?: boolean
          methodology_version?: string | null
          observed_at: string
          period: string
          provenance: string
          source: string
          ticker: string
          unit: string
          value: number
        }
        Update: {
          available_at?: string
          created_at?: string
          currency?: string
          data_type?: string
          id?: string
          ingestion_id?: string
          input_point_ids?: string[]
          is_demo?: boolean
          methodology_version?: string | null
          observed_at?: string
          period?: string
          provenance?: string
          source?: string
          ticker?: string
          unit?: string
          value?: number
        }
        Relationships: [
          {
            foreignKeyName: "financial_data_points_ingestion_id_fkey"
            columns: ["ingestion_id"]
            isOneToOne: false
            referencedRelation: "ingestion_runs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financial_data_points_ticker_fkey"
            columns: ["ticker"]
            isOneToOne: false
            referencedRelation: "stocks"
            referencedColumns: ["ticker"]
          },
        ]
      }
      fundamentals: {
        Row: {
          as_of: string
          created_at: string
          currency: string | null
          debt_equity: number | null
          ebitda: number | null
          ebitda_margin: number | null
          eps: number | null
          eps_growth: number | null
          ev_ebitda: number | null
          forward_pe: number | null
          free_cash_flow: number | null
          id: string
          ingestion_id: string | null
          is_demo: boolean
          market_cap: number | null
          metrics: NonNullable<Json>
          pe: number | null
          period: string | null
          point_ids: string[]
          published_at: string | null
          revenue: number | null
          revenue_growth: number | null
          roic: number | null
          source: string
          ticker: string
        }
        ComputedFields: never
        Insert: {
          as_of: string
          created_at?: string
          currency?: string | null
          debt_equity?: number | null
          ebitda?: number | null
          ebitda_margin?: number | null
          eps?: number | null
          eps_growth?: number | null
          ev_ebitda?: number | null
          forward_pe?: number | null
          free_cash_flow?: number | null
          id?: string
          ingestion_id?: string | null
          is_demo?: boolean
          market_cap?: number | null
          metrics?: NonNullable<Json>
          pe?: number | null
          period?: string | null
          point_ids?: string[]
          published_at?: string | null
          revenue?: number | null
          revenue_growth?: number | null
          roic?: number | null
          source: string
          ticker: string
        }
        Update: {
          as_of?: string
          created_at?: string
          currency?: string | null
          debt_equity?: number | null
          ebitda?: number | null
          ebitda_margin?: number | null
          eps?: number | null
          eps_growth?: number | null
          ev_ebitda?: number | null
          forward_pe?: number | null
          free_cash_flow?: number | null
          id?: string
          ingestion_id?: string | null
          is_demo?: boolean
          market_cap?: number | null
          metrics?: NonNullable<Json>
          pe?: number | null
          period?: string | null
          point_ids?: string[]
          published_at?: string | null
          revenue?: number | null
          revenue_growth?: number | null
          roic?: number | null
          source?: string
          ticker?: string
        }
        Relationships: [
          {
            foreignKeyName: "fundamentals_ingestion_id_fkey"
            columns: ["ingestion_id"]
            isOneToOne: false
            referencedRelation: "ingestion_runs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fundamentals_ticker_fkey"
            columns: ["ticker"]
            isOneToOne: false
            referencedRelation: "stocks"
            referencedColumns: ["ticker"]
          },
        ]
      }
      ingestion_runs: {
        Row: {
          adapter_version: string
          completed_at: string | null
          created_at: string
          dataset_key: string
          error_code: string | null
          id: string
          is_demo: boolean
          point_count: number
          source: string
          started_at: string
          status: string
        }
        ComputedFields: never
        Insert: {
          adapter_version: string
          completed_at?: string | null
          created_at?: string
          dataset_key: string
          error_code?: string | null
          id: string
          is_demo?: boolean
          point_count?: number
          source: string
          started_at: string
          status: string
        }
        Update: {
          adapter_version?: string
          completed_at?: string | null
          created_at?: string
          dataset_key?: string
          error_code?: string | null
          id?: string
          is_demo?: boolean
          point_count?: number
          source?: string
          started_at?: string
          status?: string
        }
        Relationships: []
      }
      insider_transactions: {
        Row: {
          currency: string | null
          fetched_at: string
          id: string
          isin: string | null
          issuer: string
          nature: string
          person_role: string
          price: number | null
          published_at: string
          ticker: string
          transaction_date: string
          unit: string | null
          volume: number | null
        }
        ComputedFields: never
        Insert: {
          currency?: string | null
          fetched_at?: string
          id?: string
          isin?: string | null
          issuer: string
          nature: string
          person_role?: string
          price?: number | null
          published_at: string
          ticker: string
          transaction_date: string
          unit?: string | null
          volume?: number | null
        }
        Update: {
          currency?: string | null
          fetched_at?: string
          id?: string
          isin?: string | null
          issuer?: string
          nature?: string
          person_role?: string
          price?: number | null
          published_at?: string
          ticker?: string
          transaction_date?: string
          unit?: string | null
          volume?: number | null
        }
        Relationships: []
      }
      macro_observations: {
        Row: {
          fetched_at: string
          observed_at: string
          series_id: string
          source: string
          value: number
        }
        ComputedFields: never
        Insert: {
          fetched_at?: string
          observed_at: string
          series_id: string
          source?: string
          value: number
        }
        Update: {
          fetched_at?: string
          observed_at?: string
          series_id?: string
          source?: string
          value?: number
        }
        Relationships: []
      }
      news: {
        Row: {
          created_at: string
          fetched_at: string | null
          headline: string
          id: string
          importance: string | null
          ingestion_id: string | null
          is_demo: boolean
          provider_article_id: string | null
          published_at: string
          sector: string | null
          source: string
          ticker: string | null
          url: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          fetched_at?: string | null
          headline: string
          id?: string
          importance?: string | null
          ingestion_id?: string | null
          is_demo?: boolean
          provider_article_id?: string | null
          published_at: string
          sector?: string | null
          source: string
          ticker?: string | null
          url?: string | null
        }
        Update: {
          created_at?: string
          fetched_at?: string | null
          headline?: string
          id?: string
          importance?: string | null
          ingestion_id?: string | null
          is_demo?: boolean
          provider_article_id?: string | null
          published_at?: string
          sector?: string | null
          source?: string
          ticker?: string | null
          url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "news_ingestion_id_fkey"
            columns: ["ingestion_id"]
            isOneToOne: false
            referencedRelation: "ingestion_runs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "news_ticker_fkey"
            columns: ["ticker"]
            isOneToOne: false
            referencedRelation: "stocks"
            referencedColumns: ["ticker"]
          },
        ]
      }
      news_alerts: {
        Row: {
          created_at: string
          id: string
          item_id: string
          kind: string
          read_at: string | null
          ticker: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          item_id: string
          kind: string
          read_at?: string | null
          ticker?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          item_id?: string
          kind?: string
          read_at?: string | null
          ticker?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "news_alerts_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "news_items"
            referencedColumns: ["id"]
          },
        ]
      }
      news_articles: {
        Row: {
          fetched_at: string
          id: string
          neg: number | null
          neu: number | null
          polarity: number | null
          pos: number | null
          provider_article_id: string
          published_at: string
          ticker: string
          url: string
        }
        ComputedFields: never
        Insert: {
          fetched_at?: string
          id?: string
          neg?: number | null
          neu?: number | null
          polarity?: number | null
          pos?: number | null
          provider_article_id: string
          published_at: string
          ticker: string
          url: string
        }
        Update: {
          fetched_at?: string
          id?: string
          neg?: number | null
          neu?: number | null
          polarity?: number | null
          pos?: number | null
          provider_article_id?: string
          published_at?: string
          ticker?: string
          url?: string
        }
        Relationships: []
      }
      news_briefings: {
        Row: {
          bullets: string[]
          created_at: string
          day: string
          headline: string
          id: string
          items_cited: string[]
          kind: string
          model: string
          ticker: string
        }
        ComputedFields: never
        Insert: {
          bullets: string[]
          created_at?: string
          day?: string
          headline: string
          id?: string
          items_cited: string[]
          kind: string
          model: string
          ticker?: string
        }
        Update: {
          bullets?: string[]
          created_at?: string
          day?: string
          headline?: string
          id?: string
          items_cited?: string[]
          kind?: string
          model?: string
          ticker?: string
        }
        Relationships: []
      }
      news_classification: {
        Row: {
          classified_at: string
          confidence: string
          event_type: string
          importance: string
          item_id: string
          model: string
          sentiment: string
          tickers: string[]
          topics: string[]
        }
        ComputedFields: never
        Insert: {
          classified_at?: string
          confidence: string
          event_type: string
          importance: string
          item_id: string
          model: string
          sentiment: string
          tickers?: string[]
          topics?: string[]
        }
        Update: {
          classified_at?: string
          confidence?: string
          event_type?: string
          importance?: string
          item_id?: string
          model?: string
          sentiment?: string
          tickers?: string[]
          topics?: string[]
        }
        Relationships: [
          {
            foreignKeyName: "news_classification_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: true
            referencedRelation: "news_items"
            referencedColumns: ["id"]
          },
        ]
      }
      news_duplicates: {
        Row: {
          item_id: string
          source_id: string
          url: string
          url_hash: string
        }
        ComputedFields: never
        Insert: {
          item_id: string
          source_id: string
          url: string
          url_hash: string
        }
        Update: {
          item_id?: string
          source_id?: string
          url?: string
          url_hash?: string
        }
        Relationships: [
          {
            foreignKeyName: "news_duplicates_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "news_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "news_duplicates_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "news_sources"
            referencedColumns: ["id"]
          },
        ]
      }
      news_items: {
        Row: {
          fetched_at: string
          id: string
          language: string
          matched_tickers: string[]
          matched_topics: string[]
          provider_id: string
          provider_polarity: number | null
          published_at: string
          reason: string | null
          source_id: string
          status: string
          title: string
          title_hash: string
          url: string
          url_hash: string
        }
        ComputedFields: never
        Insert: {
          fetched_at?: string
          id?: string
          language: string
          matched_tickers?: string[]
          matched_topics?: string[]
          provider_id: string
          provider_polarity?: number | null
          published_at: string
          reason?: string | null
          source_id: string
          status?: string
          title: string
          title_hash: string
          url: string
          url_hash: string
        }
        Update: {
          fetched_at?: string
          id?: string
          language?: string
          matched_tickers?: string[]
          matched_topics?: string[]
          provider_id?: string
          provider_polarity?: number | null
          published_at?: string
          reason?: string | null
          source_id?: string
          status?: string
          title?: string
          title_hash?: string
          url?: string
          url_hash?: string
        }
        Relationships: [
          {
            foreignKeyName: "news_items_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "news_sources"
            referencedColumns: ["id"]
          },
        ]
      }
      news_sources: {
        Row: {
          active: boolean
          category: string
          etag: string | null
          id: string
          kind: string
          language: string
          last_error: string | null
          last_modified: string | null
          last_success_at: string | null
          name: string
          url: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          category: string
          etag?: string | null
          id: string
          kind: string
          language?: string
          last_error?: string | null
          last_modified?: string | null
          last_success_at?: string | null
          name: string
          url: string
        }
        Update: {
          active?: boolean
          category?: string
          etag?: string | null
          id?: string
          kind?: string
          language?: string
          last_error?: string | null
          last_modified?: string | null
          last_success_at?: string | null
          name?: string
          url?: string
        }
        Relationships: []
      }
      news_watch_state: {
        Row: {
          completed_at: string | null
          id: string
          last_error: string | null
          locked_until: string | null
          paused: boolean
          started_at: string | null
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          id: string
          last_error?: string | null
          locked_until?: string | null
          paused?: boolean
          started_at?: string | null
        }
        Update: {
          completed_at?: string | null
          id?: string
          last_error?: string | null
          locked_until?: string | null
          paused?: boolean
          started_at?: string | null
        }
        Relationships: []
      }
      portfolio_positions: {
        Row: {
          created_at: string
          id: string
          portfolio_id: string
          purchase_date: string
          purchase_price: number
          shares: number
          ticker: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          portfolio_id: string
          purchase_date: string
          purchase_price: number
          shares: number
          ticker: string
          user_id?: string
        }
        Update: {
          created_at?: string
          id?: string
          portfolio_id?: string
          purchase_date?: string
          purchase_price?: number
          shares?: number
          ticker?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "portfolio_positions_portfolio_id_user_id_fkey"
            columns: ["portfolio_id", "user_id"]
            isOneToOne: false
            referencedRelation: "portfolios"
            referencedColumns: ["id", "user_id"]
          },
          {
            foreignKeyName: "portfolio_positions_ticker_fkey"
            columns: ["ticker"]
            isOneToOne: false
            referencedRelation: "stocks"
            referencedColumns: ["ticker"]
          },
        ]
      }
      portfolios: {
        Row: {
          created_at: string
          id: string
          name: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          user_id?: string
        }
        Relationships: []
      }
      price_history: {
        Row: {
          adjusted_close: number | null
          adjustment_basis: string | null
          available_at: string | null
          close: number
          created_at: string
          currency: string | null
          fetched_at: string | null
          high: number | null
          id: string
          ingestion_id: string | null
          is_demo: boolean
          low: number | null
          observed_at: string
          open: number | null
          period: string | null
          point_ids: string[]
          provider_symbol: string | null
          source: string
          ticker: string
          volume: number | null
        }
        ComputedFields: never
        Insert: {
          adjusted_close?: number | null
          adjustment_basis?: string | null
          available_at?: string | null
          close: number
          created_at?: string
          currency?: string | null
          fetched_at?: string | null
          high?: number | null
          id?: string
          ingestion_id?: string | null
          is_demo?: boolean
          low?: number | null
          observed_at: string
          open?: number | null
          period?: string | null
          point_ids?: string[]
          provider_symbol?: string | null
          source: string
          ticker: string
          volume?: number | null
        }
        Update: {
          adjusted_close?: number | null
          adjustment_basis?: string | null
          available_at?: string | null
          close?: number
          created_at?: string
          currency?: string | null
          fetched_at?: string | null
          high?: number | null
          id?: string
          ingestion_id?: string | null
          is_demo?: boolean
          low?: number | null
          observed_at?: string
          open?: number | null
          period?: string | null
          point_ids?: string[]
          provider_symbol?: string | null
          source?: string
          ticker?: string
          volume?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "price_history_ingestion_id_fkey"
            columns: ["ingestion_id"]
            isOneToOne: false
            referencedRelation: "ingestion_runs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "price_history_ticker_fkey"
            columns: ["ticker"]
            isOneToOne: false
            referencedRelation: "stocks"
            referencedColumns: ["ticker"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          display_name: string
          id: string
          preferences: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string
          id: string
          preferences?: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string
          id?: string
          preferences?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: []
      }
      quant_metrics: {
        Row: {
          benchmark_symbol: string | null
          calculated_at: string
          calculation_date: string
          currency: string
          explanation: string
          history_start: string | null
          id: string
          latest_close: number | null
          macd: number | null
          macd_histogram: number | null
          macd_signal: number | null
          max_drawdown: number | null
          methodology_version: string
          missing: NonNullable<Json>
          momentum_score: number | null
          observations: number
          price_vs_sma20: number | null
          price_vs_sma200: number | null
          price_vs_sma50: number | null
          quant_score: number | null
          relative_strength_score: number | null
          return_1m: number | null
          return_1w: number | null
          return_1y: number | null
          return_3m: number | null
          return_6m: number | null
          risk_score: number | null
          rs_1m: number | null
          rs_1y: number | null
          rs_3m: number | null
          rs_6m: number | null
          rsi14: number | null
          sma20: number | null
          sma200: number | null
          sma50: number | null
          source: string
          stock_id: string
          technical_score: number | null
          trend_score: number | null
          volatility_20d: number | null
          volatility_60d: number | null
        }
        ComputedFields: never
        Insert: {
          benchmark_symbol?: string | null
          calculated_at?: string
          calculation_date: string
          currency: string
          explanation?: string
          history_start?: string | null
          id?: string
          latest_close?: number | null
          macd?: number | null
          macd_histogram?: number | null
          macd_signal?: number | null
          max_drawdown?: number | null
          methodology_version: string
          missing?: NonNullable<Json>
          momentum_score?: number | null
          observations: number
          price_vs_sma20?: number | null
          price_vs_sma200?: number | null
          price_vs_sma50?: number | null
          quant_score?: number | null
          relative_strength_score?: number | null
          return_1m?: number | null
          return_1w?: number | null
          return_1y?: number | null
          return_3m?: number | null
          return_6m?: number | null
          risk_score?: number | null
          rs_1m?: number | null
          rs_1y?: number | null
          rs_3m?: number | null
          rs_6m?: number | null
          rsi14?: number | null
          sma20?: number | null
          sma200?: number | null
          sma50?: number | null
          source?: string
          stock_id: string
          technical_score?: number | null
          trend_score?: number | null
          volatility_20d?: number | null
          volatility_60d?: number | null
        }
        Update: {
          benchmark_symbol?: string | null
          calculated_at?: string
          calculation_date?: string
          currency?: string
          explanation?: string
          history_start?: string | null
          id?: string
          latest_close?: number | null
          macd?: number | null
          macd_histogram?: number | null
          macd_signal?: number | null
          max_drawdown?: number | null
          methodology_version?: string
          missing?: NonNullable<Json>
          momentum_score?: number | null
          observations?: number
          price_vs_sma20?: number | null
          price_vs_sma200?: number | null
          price_vs_sma50?: number | null
          quant_score?: number | null
          relative_strength_score?: number | null
          return_1m?: number | null
          return_1w?: number | null
          return_1y?: number | null
          return_3m?: number | null
          return_6m?: number | null
          risk_score?: number | null
          rs_1m?: number | null
          rs_1y?: number | null
          rs_3m?: number | null
          rs_6m?: number | null
          rsi14?: number | null
          sma20?: number | null
          sma200?: number | null
          sma50?: number | null
          source?: string
          stock_id?: string
          technical_score?: number | null
          trend_score?: number | null
          volatility_20d?: number | null
          volatility_60d?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "quant_metrics_stock_id_fkey"
            columns: ["stock_id"]
            isOneToOne: false
            referencedRelation: "stocks"
            referencedColumns: ["ticker"]
          },
        ]
      }
      sentiment: {
        Row: {
          as_of: string | null
          category: string
          confidence: number | null
          created_at: string
          id: string
          is_demo: boolean
          methodology_version: string | null
          model: string
          news_id: string
          source: string | null
          ticker: string | null
        }
        ComputedFields: never
        Insert: {
          as_of?: string | null
          category: string
          confidence?: number | null
          created_at?: string
          id?: string
          is_demo?: boolean
          methodology_version?: string | null
          model: string
          news_id: string
          source?: string | null
          ticker?: string | null
        }
        Update: {
          as_of?: string | null
          category?: string
          confidence?: number | null
          created_at?: string
          id?: string
          is_demo?: boolean
          methodology_version?: string | null
          model?: string
          news_id?: string
          source?: string | null
          ticker?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sentiment_news_id_fkey"
            columns: ["news_id"]
            isOneToOne: false
            referencedRelation: "news"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sentiment_ticker_fkey"
            columns: ["ticker"]
            isOneToOne: false
            referencedRelation: "stocks"
            referencedColumns: ["ticker"]
          },
        ]
      }
      stocks: {
        Row: {
          country: string
          created_at: string
          currency: string
          current_price: number | null
          current_price_point_id: string | null
          exchange: string | null
          is_demo: boolean
          isin: string | null
          market_cap: number | null
          name: string
          news_aliases: string[]
          price_source: string | null
          price_timestamp: string | null
          provider_symbols: NonNullable<Json>
          sector: string
          source: string
          ticker: string
        }
        ComputedFields: never
        Insert: {
          country: string
          created_at?: string
          currency: string
          current_price?: number | null
          current_price_point_id?: string | null
          exchange?: string | null
          is_demo?: boolean
          isin?: string | null
          market_cap?: number | null
          name: string
          news_aliases?: string[]
          price_source?: string | null
          price_timestamp?: string | null
          provider_symbols?: NonNullable<Json>
          sector: string
          source?: string
          ticker: string
        }
        Update: {
          country?: string
          created_at?: string
          currency?: string
          current_price?: number | null
          current_price_point_id?: string | null
          exchange?: string | null
          is_demo?: boolean
          isin?: string | null
          market_cap?: number | null
          name?: string
          news_aliases?: string[]
          price_source?: string | null
          price_timestamp?: string | null
          provider_symbols?: NonNullable<Json>
          sector?: string
          source?: string
          ticker?: string
        }
        Relationships: [
          {
            foreignKeyName: "stocks_current_price_point_id_fkey"
            columns: ["current_price_point_id"]
            isOneToOne: false
            referencedRelation: "financial_data_points"
            referencedColumns: ["id"]
          },
        ]
      }
      technical_indicators: {
        Row: {
          as_of: string
          atr: number | null
          created_at: string
          currency: string | null
          id: string
          ingestion_id: string | null
          input_point_ids: string[]
          is_demo: boolean
          macd: number | null
          macd_histogram: number | null
          macd_signal: number | null
          methodology_version: string | null
          metrics: NonNullable<Json>
          momentum: number | null
          period: string | null
          relative_strength: number | null
          relative_volume: number | null
          rsi: number | null
          sma_20: number | null
          sma_200: number | null
          sma_50: number | null
          source: string
          ticker: string
          volatility: number | null
        }
        ComputedFields: never
        Insert: {
          as_of: string
          atr?: number | null
          created_at?: string
          currency?: string | null
          id?: string
          ingestion_id?: string | null
          input_point_ids?: string[]
          is_demo?: boolean
          macd?: number | null
          macd_histogram?: number | null
          macd_signal?: number | null
          methodology_version?: string | null
          metrics?: NonNullable<Json>
          momentum?: number | null
          period?: string | null
          relative_strength?: number | null
          relative_volume?: number | null
          rsi?: number | null
          sma_20?: number | null
          sma_200?: number | null
          sma_50?: number | null
          source: string
          ticker: string
          volatility?: number | null
        }
        Update: {
          as_of?: string
          atr?: number | null
          created_at?: string
          currency?: string | null
          id?: string
          ingestion_id?: string | null
          input_point_ids?: string[]
          is_demo?: boolean
          macd?: number | null
          macd_histogram?: number | null
          macd_signal?: number | null
          methodology_version?: string | null
          metrics?: NonNullable<Json>
          momentum?: number | null
          period?: string | null
          relative_strength?: number | null
          relative_volume?: number | null
          rsi?: number | null
          sma_20?: number | null
          sma_200?: number | null
          sma_50?: number | null
          source?: string
          ticker?: string
          volatility?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "technical_indicators_ingestion_id_fkey"
            columns: ["ingestion_id"]
            isOneToOne: false
            referencedRelation: "ingestion_runs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "technical_indicators_ticker_fkey"
            columns: ["ticker"]
            isOneToOne: false
            referencedRelation: "stocks"
            referencedColumns: ["ticker"]
          },
        ]
      }
      watchlists: {
        Row: {
          created_at: string
          id: string
          ticker: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          ticker: string
          user_id?: string
        }
        Update: {
          created_at?: string
          id?: string
          ticker?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "watchlists_ticker_fkey"
            columns: ["ticker"]
            isOneToOne: false
            referencedRelation: "stocks"
            referencedColumns: ["ticker"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      claim_news_job: { Args: { p_id: string }; Returns: boolean }
      emit_news_alert: {
        Args: {
          p_item: string
          p_kind: string
          p_ticker: string
          p_user: string
        }
        Returns: string
      }
      ingest_financial_batch: {
        Args: { _points: Json; _prices: Json; _run: Json }
        Returns: string
      }
      reserve_api_budget: {
        Args: { p_cost: number; p_limit: number; p_provider: string }
        Returns: boolean
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const

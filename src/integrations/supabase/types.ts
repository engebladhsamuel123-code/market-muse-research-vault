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
          as_of: string
          created_at: string
          id: string
          model: string
          payload: Json
          source: string
          ticker: string
        }
        Insert: {
          agent: string
          as_of: string
          created_at?: string
          id?: string
          model: string
          payload: Json
          source: string
          ticker: string
        }
        Update: {
          agent?: string
          as_of?: string
          created_at?: string
          id?: string
          model?: string
          payload?: Json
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
          components: Json
          created_at: string
          id: string
          is_demo: boolean
          ticker: string
          total: number
          weights: Json
        }
        Insert: {
          as_of: string
          components: Json
          created_at?: string
          id?: string
          is_demo?: boolean
          ticker: string
          total: number
          weights: Json
        }
        Update: {
          as_of?: string
          components?: Json
          created_at?: string
          id?: string
          is_demo?: boolean
          ticker?: string
          total?: number
          weights?: Json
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
      backtest_results: {
        Row: {
          backtest_id: string
          created_at: string
          engine_version: string
          id: string
          metrics: Json
          user_id: string
        }
        Insert: {
          backtest_id: string
          created_at?: string
          engine_version: string
          id?: string
          metrics: Json
          user_id: string
        }
        Update: {
          backtest_id?: string
          created_at?: string
          engine_version?: string
          id?: string
          metrics?: Json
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
          config: Json
          created_at: string
          id: string
          status: string
          user_id: string
        }
        Insert: {
          config: Json
          created_at?: string
          id?: string
          status?: string
          user_id?: string
        }
        Update: {
          config?: Json
          created_at?: string
          id?: string
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      fundamentals: {
        Row: {
          as_of: string
          created_at: string
          id: string
          is_demo: boolean
          metrics: Json
          source: string
          ticker: string
        }
        Insert: {
          as_of: string
          created_at?: string
          id?: string
          is_demo?: boolean
          metrics?: Json
          source: string
          ticker: string
        }
        Update: {
          as_of?: string
          created_at?: string
          id?: string
          is_demo?: boolean
          metrics?: Json
          source?: string
          ticker?: string
        }
        Relationships: [
          {
            foreignKeyName: "fundamentals_ticker_fkey"
            columns: ["ticker"]
            isOneToOne: false
            referencedRelation: "stocks"
            referencedColumns: ["ticker"]
          },
        ]
      }
      news: {
        Row: {
          created_at: string
          headline: string
          id: string
          importance: string | null
          is_demo: boolean
          published_at: string
          sector: string | null
          source: string
          ticker: string | null
          url: string | null
        }
        Insert: {
          created_at?: string
          headline: string
          id?: string
          importance?: string | null
          is_demo?: boolean
          published_at: string
          sector?: string | null
          source: string
          ticker?: string | null
          url?: string | null
        }
        Update: {
          created_at?: string
          headline?: string
          id?: string
          importance?: string | null
          is_demo?: boolean
          published_at?: string
          sector?: string | null
          source?: string
          ticker?: string | null
          url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "news_ticker_fkey"
            columns: ["ticker"]
            isOneToOne: false
            referencedRelation: "stocks"
            referencedColumns: ["ticker"]
          },
        ]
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
          close: number
          created_at: string
          id: string
          is_demo: boolean
          observed_at: string
          source: string
          ticker: string
          volume: number | null
        }
        Insert: {
          close: number
          created_at?: string
          id?: string
          is_demo?: boolean
          observed_at: string
          source: string
          ticker: string
          volume?: number | null
        }
        Update: {
          close?: number
          created_at?: string
          id?: string
          is_demo?: boolean
          observed_at?: string
          source?: string
          ticker?: string
          volume?: number | null
        }
        Relationships: [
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
          preferences: Json
          updated_at: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string
          id: string
          preferences?: Json
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string
          id?: string
          preferences?: Json
          updated_at?: string
        }
        Relationships: []
      }
      sentiment: {
        Row: {
          category: string
          confidence: number | null
          created_at: string
          id: string
          model: string
          news_id: string
        }
        Insert: {
          category: string
          confidence?: number | null
          created_at?: string
          id?: string
          model: string
          news_id: string
        }
        Update: {
          category?: string
          confidence?: number | null
          created_at?: string
          id?: string
          model?: string
          news_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sentiment_news_id_fkey"
            columns: ["news_id"]
            isOneToOne: false
            referencedRelation: "news"
            referencedColumns: ["id"]
          },
        ]
      }
      stocks: {
        Row: {
          country: string
          created_at: string
          currency: string
          is_demo: boolean
          market_cap: number | null
          name: string
          sector: string
          source: string
          ticker: string
        }
        Insert: {
          country: string
          created_at?: string
          currency: string
          is_demo?: boolean
          market_cap?: number | null
          name: string
          sector: string
          source?: string
          ticker: string
        }
        Update: {
          country?: string
          created_at?: string
          currency?: string
          is_demo?: boolean
          market_cap?: number | null
          name?: string
          sector?: string
          source?: string
          ticker?: string
        }
        Relationships: []
      }
      technical_indicators: {
        Row: {
          as_of: string
          created_at: string
          id: string
          is_demo: boolean
          metrics: Json
          source: string
          ticker: string
        }
        Insert: {
          as_of: string
          created_at?: string
          id?: string
          is_demo?: boolean
          metrics?: Json
          source: string
          ticker: string
        }
        Update: {
          as_of?: string
          created_at?: string
          id?: string
          is_demo?: boolean
          metrics?: Json
          source?: string
          ticker?: string
        }
        Relationships: [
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
      [_ in never]: never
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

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
      agents: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          model: string
          slug: string
          system_prompt: string
          temperature: number | null
          user_id: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          model: string
          slug: string
          system_prompt?: string
          temperature?: number | null
          user_id?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          model?: string
          slug?: string
          system_prompt?: string
          temperature?: number | null
          user_id?: string
        }
        Relationships: []
      }
      client_keys: {
        Row: {
          billing_enabled: boolean
          created_at: string
          credit_balance: number
          id: string
          is_active: boolean
          key_hash: string
          key_prefix: string
          last_used_at: string | null
          name: string
          rate_limit_rpm: number
          user_id: string
        }
        Insert: {
          billing_enabled?: boolean
          created_at?: string
          credit_balance?: number
          id?: string
          is_active?: boolean
          key_hash: string
          key_prefix: string
          last_used_at?: string | null
          name: string
          rate_limit_rpm?: number
          user_id?: string
        }
        Update: {
          billing_enabled?: boolean
          created_at?: string
          credit_balance?: number
          id?: string
          is_active?: boolean
          key_hash?: string
          key_prefix?: string
          last_used_at?: string | null
          name?: string
          rate_limit_rpm?: number
          user_id?: string
        }
        Relationships: []
      }
      credit_transactions: {
        Row: {
          amount: number
          balance_after: number
          client_key_id: string
          created_at: string
          id: string
          kind: string
          note: string | null
          request_log_id: string | null
          user_id: string
        }
        Insert: {
          amount: number
          balance_after: number
          client_key_id: string
          created_at?: string
          id?: string
          kind: string
          note?: string | null
          request_log_id?: string | null
          user_id: string
        }
        Update: {
          amount?: number
          balance_after?: number
          client_key_id?: string
          created_at?: string
          id?: string
          kind?: string
          note?: string | null
          request_log_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "credit_transactions_client_key_id_fkey"
            columns: ["client_key_id"]
            isOneToOne: false
            referencedRelation: "client_keys"
            referencedColumns: ["id"]
          },
        ]
      }
      model_routes: {
        Row: {
          alias: string
          created_at: string
          id: string
          input_price_per_1k: number
          is_active: boolean
          output_price_per_1k: number
          provider_id: string | null
          upstream_model: string
          user_id: string
        }
        Insert: {
          alias: string
          created_at?: string
          id?: string
          input_price_per_1k?: number
          is_active?: boolean
          output_price_per_1k?: number
          provider_id?: string | null
          upstream_model: string
          user_id?: string
        }
        Update: {
          alias?: string
          created_at?: string
          id?: string
          input_price_per_1k?: number
          is_active?: boolean
          output_price_per_1k?: number
          provider_id?: string | null
          upstream_model?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "model_routes_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "upstream_providers"
            referencedColumns: ["id"]
          },
        ]
      }
      request_logs: {
        Row: {
          client_key_id: string | null
          completion_tokens: number
          created_at: string
          credits_charged: number
          error: string | null
          id: string
          latency_ms: number | null
          prompt_tokens: number
          provider_id: string | null
          requested_model: string | null
          status: number
          stream: boolean
          total_tokens: number
          upstream_model: string | null
          user_id: string
        }
        Insert: {
          client_key_id?: string | null
          completion_tokens?: number
          created_at?: string
          credits_charged?: number
          error?: string | null
          id?: string
          latency_ms?: number | null
          prompt_tokens?: number
          provider_id?: string | null
          requested_model?: string | null
          status: number
          stream?: boolean
          total_tokens?: number
          upstream_model?: string | null
          user_id: string
        }
        Update: {
          client_key_id?: string | null
          completion_tokens?: number
          created_at?: string
          credits_charged?: number
          error?: string | null
          id?: string
          latency_ms?: number | null
          prompt_tokens?: number
          provider_id?: string | null
          requested_model?: string | null
          status?: number
          stream?: boolean
          total_tokens?: number
          upstream_model?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "request_logs_client_key_id_fkey"
            columns: ["client_key_id"]
            isOneToOne: false
            referencedRelation: "client_keys"
            referencedColumns: ["id"]
          },
        ]
      }
      upstream_providers: {
        Row: {
          api_key: string
          base_url: string
          created_at: string
          id: string
          is_active: boolean
          is_default: boolean
          name: string
          user_id: string
        }
        Insert: {
          api_key: string
          base_url?: string
          created_at?: string
          id?: string
          is_active?: boolean
          is_default?: boolean
          name: string
          user_id?: string
        }
        Update: {
          api_key?: string
          base_url?: string
          created_at?: string
          id?: string
          is_active?: boolean
          is_default?: boolean
          name?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      add_key_credits: {
        Args: { _amount: number; _key_id: string; _note?: string }
        Returns: number
      }
      charge_key_credits: {
        Args: { _amount: number; _key_id: string; _log_id: string }
        Returns: number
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

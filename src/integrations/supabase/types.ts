export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.18";
  };
  public: {
    Tables: {
      account_transactions: {
        Row: {
          amount_usd: number;
          balance_after: number;
          created_at: string;
          id: string;
          kind: string;
          note: string | null;
          request_log_id: string | null;
          stripe_payment_ref: string | null;
          user_id: string;
        };
        Insert: {
          amount_usd: number;
          balance_after: number;
          created_at?: string;
          id?: string;
          kind: string;
          note?: string | null;
          request_log_id?: string | null;
          stripe_payment_ref?: string | null;
          user_id: string;
        };
        Update: {
          amount_usd?: number;
          balance_after?: number;
          created_at?: string;
          id?: string;
          kind?: string;
          note?: string | null;
          request_log_id?: string | null;
          stripe_payment_ref?: string | null;
          user_id?: string;
        };
        Relationships: [];
      };
      agents: {
        Row: {
          created_at: string;
          description: string | null;
          id: string;
          is_active: boolean;
          model: string;
          slug: string;
          system_prompt: string;
          temperature: number | null;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          description?: string | null;
          id?: string;
          is_active?: boolean;
          model: string;
          slug: string;
          system_prompt?: string;
          temperature?: number | null;
          user_id?: string;
        };
        Update: {
          created_at?: string;
          description?: string | null;
          id?: string;
          is_active?: boolean;
          model?: string;
          slug?: string;
          system_prompt?: string;
          temperature?: number | null;
          user_id?: string;
        };
        Relationships: [];
      };
      client_keys: {
        Row: {
          allowed_ips: string[] | null;
          allowed_models: string[] | null;
          billing_enabled: boolean;
          created_at: string;
          credit_balance: number;
          credit_limit_usd: number | null;
          expires_at: string | null;
          id: string;
          is_active: boolean;
          key_hash: string;
          key_prefix: string;
          last_used_at: string | null;
          name: string;
          rate_limit_rpm: number;
          user_id: string;
        };
        Insert: {
          allowed_ips?: string[] | null;
          allowed_models?: string[] | null;
          billing_enabled?: boolean;
          created_at?: string;
          credit_balance?: number;
          credit_limit_usd?: number | null;
          expires_at?: string | null;
          id?: string;
          is_active?: boolean;
          key_hash: string;
          key_prefix: string;
          last_used_at?: string | null;
          name: string;
          rate_limit_rpm?: number;
          user_id?: string;
        };
        Update: {
          allowed_ips?: string[] | null;
          allowed_models?: string[] | null;
          billing_enabled?: boolean;
          created_at?: string;
          credit_balance?: number;
          credit_limit_usd?: number | null;
          expires_at?: string | null;
          id?: string;
          is_active?: boolean;
          key_hash?: string;
          key_prefix?: string;
          last_used_at?: string | null;
          name?: string;
          rate_limit_rpm?: number;
          user_id?: string;
        };
        Relationships: [];
      };
      credit_transactions: {
        Row: {
          amount: number;
          balance_after: number;
          client_key_id: string;
          created_at: string;
          id: string;
          kind: string;
          note: string | null;
          request_log_id: string | null;
          user_id: string;
        };
        Insert: {
          amount: number;
          balance_after: number;
          client_key_id: string;
          created_at?: string;
          id?: string;
          kind: string;
          note?: string | null;
          request_log_id?: string | null;
          user_id: string;
        };
        Update: {
          amount?: number;
          balance_after?: number;
          client_key_id?: string;
          created_at?: string;
          id?: string;
          kind?: string;
          note?: string | null;
          request_log_id?: string | null;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "credit_transactions_client_key_id_fkey";
            columns: ["client_key_id"];
            isOneToOne: false;
            referencedRelation: "client_keys";
            referencedColumns: ["id"];
          },
        ];
      };
      customer_accounts: {
        Row: {
          balance_usd: number;
          created_at: string;
          email: string | null;
          user_id: string;
        };
        Insert: {
          balance_usd?: number;
          created_at?: string;
          email?: string | null;
          user_id: string;
        };
        Update: {
          balance_usd?: number;
          created_at?: string;
          email?: string | null;
          user_id?: string;
        };
        Relationships: [];
      };
      model_routes: {
        Row: {
          alias: string;
          context_window: number | null;
          cost_input_per_m: number;
          cost_output_per_m: number;
          created_at: string;
          description: string | null;
          discount_pct: number;
          display_name: string | null;
          id: string;
          input_price_per_1k: number;
          is_active: boolean;
          is_featured: boolean;
          is_public: boolean;
          margin_pct: number;
          max_output_tokens: number | null;
          modalities: string;
          output_price_per_1k: number;
          provider_id: string | null;
          provider_label: string | null;
          released_at: string | null;
          sort_order: number;
          status_tag: string | null;
          tags: string[];
          typical_tps: number | null;
          upstream_model: string;
          user_id: string;
        };
        Insert: {
          alias: string;
          context_window?: number | null;
          cost_input_per_m?: number;
          cost_output_per_m?: number;
          created_at?: string;
          description?: string | null;
          discount_pct?: number;
          display_name?: string | null;
          id?: string;
          input_price_per_1k?: number;
          is_active?: boolean;
          is_featured?: boolean;
          is_public?: boolean;
          margin_pct?: number;
          max_output_tokens?: number | null;
          modalities?: string;
          output_price_per_1k?: number;
          provider_id?: string | null;
          provider_label?: string | null;
          released_at?: string | null;
          sort_order?: number;
          status_tag?: string | null;
          tags?: string[];
          typical_tps?: number | null;
          upstream_model: string;
          user_id?: string;
        };
        Update: {
          alias?: string;
          context_window?: number | null;
          cost_input_per_m?: number;
          cost_output_per_m?: number;
          created_at?: string;
          description?: string | null;
          discount_pct?: number;
          display_name?: string | null;
          id?: string;
          input_price_per_1k?: number;
          is_active?: boolean;
          is_featured?: boolean;
          is_public?: boolean;
          margin_pct?: number;
          max_output_tokens?: number | null;
          modalities?: string;
          output_price_per_1k?: number;
          provider_id?: string | null;
          provider_label?: string | null;
          released_at?: string | null;
          sort_order?: number;
          status_tag?: string | null;
          tags?: string[];
          typical_tps?: number | null;
          upstream_model?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "model_routes_provider_id_fkey";
            columns: ["provider_id"];
            isOneToOne: false;
            referencedRelation: "upstream_providers";
            referencedColumns: ["id"];
          },
        ];
      };
      request_logs: {
        Row: {
          client_key_id: string | null;
          completion_tokens: number;
          cost_usd: number;
          created_at: string;
          credits_charged: number;
          error: string | null;
          id: string;
          latency_ms: number | null;
          prompt_tokens: number;
          provider_id: string | null;
          requested_model: string | null;
          status: number;
          stream: boolean;
          total_tokens: number;
          upstream_cost_usd: number;
          upstream_model: string | null;
          user_id: string;
        };
        Insert: {
          client_key_id?: string | null;
          completion_tokens?: number;
          cost_usd?: number;
          created_at?: string;
          credits_charged?: number;
          error?: string | null;
          id?: string;
          latency_ms?: number | null;
          prompt_tokens?: number;
          provider_id?: string | null;
          requested_model?: string | null;
          status: number;
          stream?: boolean;
          total_tokens?: number;
          upstream_cost_usd?: number;
          upstream_model?: string | null;
          user_id: string;
        };
        Update: {
          client_key_id?: string | null;
          completion_tokens?: number;
          cost_usd?: number;
          created_at?: string;
          credits_charged?: number;
          error?: string | null;
          id?: string;
          latency_ms?: number | null;
          prompt_tokens?: number;
          provider_id?: string | null;
          requested_model?: string | null;
          status?: number;
          stream?: boolean;
          total_tokens?: number;
          upstream_cost_usd?: number;
          upstream_model?: string | null;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "request_logs_client_key_id_fkey";
            columns: ["client_key_id"];
            isOneToOne: false;
            referencedRelation: "client_keys";
            referencedColumns: ["id"];
          },
        ];
      };
      upstream_providers: {
        Row: {
          api_key: string;
          base_url: string;
          created_at: string;
          id: string;
          is_active: boolean;
          is_default: boolean;
          name: string;
          user_id: string;
        };
        Insert: {
          api_key: string;
          base_url?: string;
          created_at?: string;
          id?: string;
          is_active?: boolean;
          is_default?: boolean;
          name: string;
          user_id?: string;
        };
        Update: {
          api_key?: string;
          base_url?: string;
          created_at?: string;
          id?: string;
          is_active?: boolean;
          is_default?: boolean;
          name?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      user_roles: {
        Row: {
          id: string;
          role: Database["public"]["Enums"]["app_role"];
          user_id: string;
        };
        Insert: {
          id?: string;
          role: Database["public"]["Enums"]["app_role"];
          user_id: string;
        };
        Update: {
          id?: string;
          role?: Database["public"]["Enums"]["app_role"];
          user_id?: string;
        };
        Relationships: [];
      };
      user_settings: {
        Row: {
          company: string | null;
          default_model: string | null;
          display_name: string | null;
          low_balance_alert_usd: number;
          notify_low_balance: boolean;
          notify_product_updates: boolean;
          notify_weekly_report: boolean;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          company?: string | null;
          default_model?: string | null;
          display_name?: string | null;
          low_balance_alert_usd?: number;
          notify_low_balance?: boolean;
          notify_product_updates?: boolean;
          notify_weekly_report?: boolean;
          updated_at?: string;
          user_id?: string;
        };
        Update: {
          company?: string | null;
          default_model?: string | null;
          display_name?: string | null;
          low_balance_alert_usd?: number;
          notify_low_balance?: boolean;
          notify_product_updates?: boolean;
          notify_weekly_report?: boolean;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      add_key_credits: {
        Args: { _amount: number; _key_id: string; _note?: string };
        Returns: number;
      };
      admin_add_credits: {
        Args: { _amount: number; _note?: string; _user_id: string };
        Returns: number;
      };
      charge_account: {
        Args: { _amount: number; _log_id: string; _user_id: string };
        Returns: number;
      };
      credit_account_topup: {
        Args: { _amount_usd: number; _note?: string; _stripe_ref: string; _user_id: string };
        Returns: number;
      };
      charge_key_credits: {
        Args: { _amount: number; _key_id: string; _log_id: string };
        Returns: number;
      };
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"];
          _user_id: string;
        };
        Returns: boolean;
      };
      list_catalog: {
        Args: never;
        Returns: {
          context_window: number;
          description: string;
          discount_pct: number;
          display_name: string;
          id: string;
          input_price_per_m: number;
          is_featured: boolean;
          max_output_tokens: number;
          modalities: string;
          output_price_per_m: number;
          provider_label: string;
          released_at: string;
          requests_7d: number;
          status_tag: string;
          tags: string[];
          tokens_per_sec: number;
        }[];
      };
      list_public_models: {
        Args: never;
        Returns: {
          context_window: number;
          description: string;
          display_name: string;
          id: string;
          input_price_per_m: number;
          max_output_tokens: number;
          modalities: string;
          output_price_per_m: number;
          provider_label: string;
          requests_7d: number;
          tags: string[];
          tokens_per_sec: number;
        }[];
      };
    };
    Enums: {
      app_role: "admin" | "customer";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema["CompositeTypes"] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "customer"],
    },
  },
} as const;

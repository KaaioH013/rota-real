export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "14.15";
  };
  public: {
    Tables: {
      expenses: {
        Row: {
          amount_cents: number;
          category: string;
          created_at: string;
          deleted_at: string | null;
          id: string;
          journey_id: string | null;
          liters: number | null;
          notes: string | null;
          occurred_at: string;
          platform_id: string | null;
          price_per_liter: number | null;
          updated_at: string;
          user_id: string;
          vehicle_id: string | null;
        };
        Insert: {
          amount_cents: number;
          category: string;
          created_at?: string;
          deleted_at?: string | null;
          id?: string;
          journey_id?: string | null;
          liters?: number | null;
          notes?: string | null;
          occurred_at: string;
          platform_id?: string | null;
          price_per_liter?: number | null;
          updated_at?: string;
          user_id: string;
          vehicle_id?: string | null;
        };
        Update: {
          amount_cents?: number;
          category?: string;
          created_at?: string;
          deleted_at?: string | null;
          id?: string;
          journey_id?: string | null;
          liters?: number | null;
          notes?: string | null;
          occurred_at?: string;
          platform_id?: string | null;
          price_per_liter?: number | null;
          updated_at?: string;
          user_id?: string;
          vehicle_id?: string | null;
        };
        Relationships: [];
      };
      journey_platforms: {
        Row: {
          created_at: string;
          id: string;
          journey_id: string;
          platform_id: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          journey_id: string;
          platform_id: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          journey_id?: string;
          platform_id?: string;
        };
        Relationships: [];
      };
      journey_pauses: {
        Row: {
          created_at: string;
          ended_at: string | null;
          id: string;
          journey_id: string;
          started_at: string;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          ended_at?: string | null;
          id?: string;
          journey_id: string;
          started_at: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          ended_at?: string | null;
          id?: string;
          journey_id?: string;
          started_at?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      journeys: {
        Row: {
          created_at: string;
          deleted_at: string | null;
          ended_at: string | null;
          id: string;
          kilometers: number;
          notes: string | null;
          snap_cost_config_version: number | null;
          snap_cost_rates_at: string | null;
          snap_depreciation_cents_per_km: number | null;
          snap_insurance_cents_per_km: number | null;
          snap_insurance_mode: string | null;
          snap_maintenance_cents_per_km: number | null;
          snap_maintenance_mode: string | null;
          started_at: string;
          updated_at: string;
          user_id: string;
          vehicle_id: string;
        };
        Insert: {
          created_at?: string;
          deleted_at?: string | null;
          ended_at?: string | null;
          id?: string;
          kilometers?: number;
          notes?: string | null;
          snap_cost_config_version?: number | null;
          snap_cost_rates_at?: string | null;
          snap_depreciation_cents_per_km?: number | null;
          snap_insurance_cents_per_km?: number | null;
          snap_insurance_mode?: string | null;
          snap_maintenance_cents_per_km?: number | null;
          snap_maintenance_mode?: string | null;
          started_at: string;
          updated_at?: string;
          user_id: string;
          vehicle_id: string;
        };
        Update: {
          created_at?: string;
          deleted_at?: string | null;
          ended_at?: string | null;
          id?: string;
          kilometers?: number;
          notes?: string | null;
          snap_cost_config_version?: number | null;
          snap_cost_rates_at?: string | null;
          snap_depreciation_cents_per_km?: number | null;
          snap_insurance_cents_per_km?: number | null;
          snap_insurance_mode?: string | null;
          snap_maintenance_cents_per_km?: number | null;
          snap_maintenance_mode?: string | null;
          started_at?: string;
          updated_at?: string;
          user_id?: string;
          vehicle_id?: string;
        };
        Relationships: [];
      };
      platforms: {
        Row: {
          created_at: string;
          id: string;
          is_active: boolean;
          name: string;
          slug: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          is_active?: boolean;
          name: string;
          slug: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          is_active?: boolean;
          name?: string;
          slug?: string;
        };
        Relationships: [];
      };
      profiles: {
        Row: {
          created_at: string;
          full_name: string;
          id: string;
          timezone: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          full_name?: string;
          id: string;
          timezone?: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          full_name?: string;
          id?: string;
          timezone?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      revenues: {
        Row: {
          amount_cents: number;
          created_at: string;
          deleted_at: string | null;
          id: string;
          journey_id: string | null;
          notes: string | null;
          occurred_at: string;
          platform_id: string;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          amount_cents: number;
          created_at?: string;
          deleted_at?: string | null;
          id?: string;
          journey_id?: string | null;
          notes?: string | null;
          occurred_at: string;
          platform_id: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          amount_cents?: number;
          created_at?: string;
          deleted_at?: string | null;
          id?: string;
          journey_id?: string | null;
          notes?: string | null;
          occurred_at?: string;
          platform_id?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      user_platforms: {
        Row: {
          created_at: string;
          is_active: boolean;
          platform_id: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          is_active?: boolean;
          platform_id: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          is_active?: boolean;
          platform_id?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "user_platforms_platform_id_fkey";
            columns: ["platform_id"];
            isOneToOne: false;
            referencedRelation: "platforms";
            referencedColumns: ["id"];
          },
        ];
      };
      vehicles: {
        Row: {
          average_consumption: number | null;
          created_at: string;
          fuel_price: number | null;
          fuel_type: Database["public"]["Enums"]["fuel_type"];
          id: string;
          is_active: boolean;
          is_primary: boolean;
          maintenance_cost_per_km: number;
          model: string;
          name: string;
          updated_at: string;
          user_id: string;
          year: number | null;
        };
        Insert: {
          average_consumption?: number | null;
          created_at?: string;
          fuel_price?: number | null;
          fuel_type: Database["public"]["Enums"]["fuel_type"];
          id?: string;
          is_active?: boolean;
          is_primary?: boolean;
          maintenance_cost_per_km?: number;
          model: string;
          name: string;
          updated_at?: string;
          user_id: string;
          year?: number | null;
        };
        Update: {
          average_consumption?: number | null;
          created_at?: string;
          fuel_price?: number | null;
          fuel_type?: Database["public"]["Enums"]["fuel_type"];
          id?: string;
          is_active?: boolean;
          is_primary?: boolean;
          maintenance_cost_per_km?: number;
          model?: string;
          name?: string;
          updated_at?: string;
          user_id?: string;
          year?: number | null;
        };
        Relationships: [];
      };
      vehicle_cost_configs: {
        Row: {
          config_version: number;
          created_at: string;
          depreciation_cents_per_km: number | null;
          depreciation_current_value_cents: number | null;
          depreciation_enabled: boolean;
          depreciation_remaining_km: number | null;
          depreciation_residual_value_cents: number | null;
          insurance_cents_per_km: number | null;
          insurance_estimated_monthly_km: number | null;
          insurance_mode: string;
          insurance_monthly_cents: number | null;
          maintenance_cents_per_km: number;
          maintenance_manual_cents_per_km: number | null;
          maintenance_mode: string;
          updated_at: string;
          user_id: string;
          vehicle_id: string;
        };
        Insert: {
          config_version?: number;
          created_at?: string;
          depreciation_cents_per_km?: number | null;
          depreciation_current_value_cents?: number | null;
          depreciation_enabled?: boolean;
          depreciation_remaining_km?: number | null;
          depreciation_residual_value_cents?: number | null;
          insurance_cents_per_km?: number | null;
          insurance_estimated_monthly_km?: number | null;
          insurance_mode?: string;
          insurance_monthly_cents?: number | null;
          maintenance_cents_per_km?: number;
          maintenance_manual_cents_per_km?: number | null;
          maintenance_mode?: string;
          updated_at?: string;
          user_id: string;
          vehicle_id: string;
        };
        Update: {
          config_version?: number;
          created_at?: string;
          depreciation_cents_per_km?: number | null;
          depreciation_current_value_cents?: number | null;
          depreciation_enabled?: boolean;
          depreciation_remaining_km?: number | null;
          depreciation_residual_value_cents?: number | null;
          insurance_cents_per_km?: number | null;
          insurance_estimated_monthly_km?: number | null;
          insurance_mode?: string;
          insurance_monthly_cents?: number | null;
          maintenance_cents_per_km?: number;
          maintenance_manual_cents_per_km?: number | null;
          maintenance_mode?: string;
          updated_at?: string;
          user_id?: string;
          vehicle_id?: string;
        };
        Relationships: [];
      };
      vehicle_maintenance_items: {
        Row: {
          archived_at: string | null;
          category: string;
          cents_per_km: number;
          created_at: string;
          id: string;
          is_active: boolean;
          label: string;
          life_km: number;
          sort_order: number;
          total_cost_cents: number;
          updated_at: string;
          user_id: string;
          vehicle_id: string;
        };
        Insert: {
          archived_at?: string | null;
          category: string;
          cents_per_km: number;
          created_at?: string;
          id?: string;
          is_active?: boolean;
          label: string;
          life_km: number;
          sort_order?: number;
          total_cost_cents: number;
          updated_at?: string;
          user_id: string;
          vehicle_id: string;
        };
        Update: {
          archived_at?: string | null;
          category?: string;
          cents_per_km?: number;
          created_at?: string;
          id?: string;
          is_active?: boolean;
          label?: string;
          life_km?: number;
          sort_order?: number;
          total_cost_cents?: number;
          updated_at?: string;
          user_id?: string;
          vehicle_id?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      archive_expense: {
        Args: { p_id: string };
        Returns: undefined;
      };
      archive_journey: {
        Args: { p_id: string };
        Returns: undefined;
      };
      pause_journey: {
        Args: { p_journey_id: string };
        Returns: Database["public"]["Tables"]["journey_pauses"]["Row"];
      };
      resume_journey: {
        Args: { p_journey_id: string };
        Returns: Database["public"]["Tables"]["journey_pauses"]["Row"];
      };
      export_my_account_data: {
        Args: Record<string, never>;
        Returns: Json;
      };
      archive_revenue: {
        Args: { p_id: string };
        Returns: undefined;
      };
      create_vehicle: {
        Args: {
          p_average_consumption: number | null;
          p_fuel_price: number | null;
          p_fuel_type: Database["public"]["Enums"]["fuel_type"];
          p_maintenance_cost_per_km: number;
          p_make_primary?: boolean;
          p_model: string;
          p_name: string;
          p_year: number | null;
        };
        Returns: Database["public"]["Tables"]["vehicles"]["Row"];
      };
      update_vehicle: {
        Args: {
          p_average_consumption: number | null;
          p_fuel_price: number | null;
          p_fuel_type: Database["public"]["Enums"]["fuel_type"];
          p_id: string;
          p_maintenance_cost_per_km: number;
          p_model: string;
          p_name: string;
          p_year: number | null;
        };
        Returns: Database["public"]["Tables"]["vehicles"]["Row"];
      };
      set_primary_vehicle: {
        Args: { p_id: string };
        Returns: Database["public"]["Tables"]["vehicles"]["Row"];
      };
      archive_vehicle: {
        Args: { p_id: string; p_new_primary_id?: string | null };
        Returns: Database["public"]["Tables"]["vehicles"]["Row"];
      };
      save_vehicle_cost_config: {
        Args: {
          p_depreciation_current_value_cents: number | null;
          p_depreciation_enabled: boolean;
          p_depreciation_remaining_km: number | null;
          p_depreciation_residual_value_cents: number | null;
          p_insurance_estimated_monthly_km: number | null;
          p_insurance_mode: string;
          p_insurance_monthly_cents: number | null;
          p_items?: Json;
          p_maintenance_manual_cents_per_km: number | null;
          p_maintenance_mode: string;
          p_vehicle_id: string;
        };
        Returns: Database["public"]["Tables"]["vehicle_cost_configs"]["Row"];
      };
      save_workspace: {
        Args: {
          p_average_consumption: number | null;
          p_fuel_price: number | null;
          p_fuel_type: Database["public"]["Enums"]["fuel_type"];
          p_full_name: string;
          p_maintenance_cost_per_km: number;
          p_platform_ids: string[];
          p_timezone: string;
          p_vehicle_model: string;
          p_vehicle_name: string;
          p_vehicle_year: number | null;
        };
        Returns: undefined;
      };
      start_journey: {
        Args: {
          p_platform_ids: string[];
          p_started_at: string;
          p_vehicle_id: string;
        };
        Returns: Database["public"]["Tables"]["journeys"]["Row"];
      };
    };
    Enums: {
      fuel_type: "gasoline" | "ethanol" | "flex" | "diesel" | "gnv" | "other";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

export type FuelType = Database["public"]["Enums"]["fuel_type"];
export type ProfileRow = Database["public"]["Tables"]["profiles"]["Row"];
export type PlatformRow = Database["public"]["Tables"]["platforms"]["Row"];
export type VehicleRow = Database["public"]["Tables"]["vehicles"]["Row"];
export type VehicleCostConfigRow =
  Database["public"]["Tables"]["vehicle_cost_configs"]["Row"];
export type VehicleMaintenanceItemRow =
  Database["public"]["Tables"]["vehicle_maintenance_items"]["Row"];
export type JourneyRow = Database["public"]["Tables"]["journeys"]["Row"];
export type JourneyPauseRow =
  Database["public"]["Tables"]["journey_pauses"]["Row"];
export type RevenueRow = Database["public"]["Tables"]["revenues"]["Row"];
export type ExpenseRow = Database["public"]["Tables"]["expenses"]["Row"];
export type UserPlatformRow =
  Database["public"]["Tables"]["user_platforms"]["Row"];

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json }
  | Json[];

export type TrialStyle =
  | "ugc"
  | "product-showcase"
  | "talking-head"
  | "lifestyle"
  | "before-after"
  | "demo"
  | "unboxing"
  | "skit"
  | "reaction"
  | "comparison";

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string | null;
          role: "admin" | "client";
          created_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name?: string | null;
          role?: "admin" | "client";
          created_at?: string;
        };
        Update: {
          full_name?: string | null;
          role?: "admin" | "client";
        };
        Relationships: [];
      };
      trials: {
        Row: {
          id: string;
          user_id: string;
          prompt_text: string;
          style: TrialStyle;
          product_name: string | null;
          video_url: string | null;
          notes: string | null;
          status: "pending" | "approved";
          vote_count: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          prompt_text: string;
          style: TrialStyle;
          product_name?: string | null;
          video_url?: string | null;
          notes?: string | null;
          status?: "pending" | "approved";
          vote_count?: number;
          created_at?: string;
        };
        Update: {
          video_url?: string | null;
          notes?: string | null;
          status?: "pending" | "approved";
        };
        Relationships: [
          {
            foreignKeyName: "trials_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      votes: {
        Row: {
          id: string;
          trial_id: string;
          user_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          trial_id: string;
          user_id: string;
          created_at?: string;
        };
        Update: {
          id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "votes_trial_id_fkey";
            columns: ["trial_id"];
            isOneToOne: false;
            referencedRelation: "trials";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "votes_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type Trial = Database["public"]["Tables"]["trials"]["Row"];
export type Vote = Database["public"]["Tables"]["votes"]["Row"];

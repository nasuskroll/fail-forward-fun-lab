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
    PostgrestVersion: "12.2.3"
  }
  public: {
    Tables: {
      challenge_comments: {
        Row: {
          challenge_completion_id: string
          comment_text: string
          created_at: string
          id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          challenge_completion_id: string
          comment_text: string
          created_at?: string
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          challenge_completion_id?: string
          comment_text?: string
          created_at?: string
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      challenge_completions: {
        Row: {
          challenge_category: string | null
          challenge_id: number
          completed_at: string
          evidence_type: string | null
          id: string
          reflection: string | null
          submission_images: string[] | null
          submission_text: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          challenge_category?: string | null
          challenge_id: number
          completed_at?: string
          evidence_type?: string | null
          id?: string
          reflection?: string | null
          submission_images?: string[] | null
          submission_text?: string | null
          user_id: string
        }
        Update: {
          challenge_category?: string | null
          challenge_id?: number
          completed_at?: string
          evidence_type?: string | null
          id?: string
          reflection?: string | null
          submission_images?: string[] | null
          submission_text?: string | null
          user_id?: string
        }
        Relationships: []
      }
      lesson_completions: {
        Row: {
          completed_at: string
          id: string
          lesson_id: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string
          id?: string
          lesson_id: number
          user_id: string
        }
        Update: {
          completed_at?: string
          id?: string
          lesson_id?: number
          user_id?: string
        }
        Relationships: []
      }
      lesson_reflections: {
        Row: {
          id: string
          lesson_id: number
          question_id: string
          response: string
          submitted_at: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          lesson_id: number
          question_id: string
          response: string
          submitted_at?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          id?: string
          lesson_id?: number
          question_id?: string
          response?: string
          submitted_at?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      portfolio_shares: {
        Row: {
          created_at: string
          expires_at: string
          id: string
          is_active: boolean
          notes: string | null
          portfolio_id: string | null
          share_token: string
          teacher_collection: string | null
          user_id: string
          view_count: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at?: string
          id?: string
          is_active?: boolean
          notes?: string | null
          portfolio_id?: string | null
          share_token: string
          teacher_collection?: string | null
          user_id: string
          view_count?: number
        }
        Update: {
          created_at?: string
          expires_at?: string
          id?: string
          is_active?: boolean
          notes?: string | null
          portfolio_id?: string | null
          share_token?: string
          teacher_collection?: string | null
          user_id?: string
          view_count?: number
        }
        Relationships: []
      }
      portfolios: {
        Row: {
          category: string
          challenge_id: number | null
          created_at: string
          description: string | null
          evidence_type: string | null
          id: string
          image_url: string | null
          is_featured: boolean | null
          lesson_id: number | null
          reflection: string | null
          submission_images: string[] | null
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          challenge_id?: number | null
          created_at?: string
          description?: string | null
          evidence_type?: string | null
          id?: string
          image_url?: string | null
          is_featured?: boolean | null
          lesson_id?: number | null
          reflection?: string | null
          submission_images?: string[] | null
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          category?: string
          challenge_id?: number | null
          created_at?: string
          description?: string | null
          evidence_type?: string | null
          id?: string
          image_url?: string | null
          is_featured?: boolean | null
          lesson_id?: number | null
          reflection?: string | null
          submission_images?: string[] | null
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          onboarding_completed: boolean | null
          role: string | null
          updated_at: string
          username: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string | null
          full_name?: string | null
          id: string
          onboarding_completed?: boolean | null
          role?: string | null
          updated_at?: string
          username?: string | null
        }
        Update: {
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          onboarding_completed?: boolean | null
          role?: string | null
          updated_at?: string
          username?: string | null
        }
        Relationships: []
      }
      teacher_feedback: {
        Row: {
          challenge_completion_id: string | null
          comments: string | null
          created_at: string
          feedback_type: string | null
          grade: number | null
          id: string
          is_private: boolean | null
          lesson_completion_id: string | null
          portfolio_id: string | null
          portfolio_share_id: string | null
          student_id: string
          teacher_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          challenge_completion_id?: string | null
          comments?: string | null
          created_at?: string
          feedback_type?: string | null
          grade?: number | null
          id?: string
          is_private?: boolean | null
          lesson_completion_id?: string | null
          portfolio_id?: string | null
          portfolio_share_id?: string | null
          student_id: string
          teacher_id: string
          updated_at?: string
        }
        Update: {
          challenge_completion_id?: string | null
          comments?: string | null
          created_at?: string
          feedback_type?: string | null
          grade?: number | null
          id?: string
          is_private?: boolean | null
          lesson_completion_id?: string | null
          portfolio_id?: string | null
          portfolio_share_id?: string | null
          student_id?: string
          teacher_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_challenge_completion"
            columns: ["challenge_completion_id"]
            isOneToOne: false
            referencedRelation: "challenge_completions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_lesson_completion"
            columns: ["lesson_completion_id"]
            isOneToOne: false
            referencedRelation: "lesson_completions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_portfolio"
            columns: ["portfolio_id"]
            isOneToOne: false
            referencedRelation: "portfolios"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      complete_lesson: { Args: { lesson_id_param: number }; Returns: boolean }
      generate_share_token: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      get_current_user_role: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      get_portfolio_by_share_token: {
        Args: { share_token_param: string }
        Returns: {
          category: string
          challenge_id: number
          created_at: string
          description: string
          evidence_type: string
          image_url: string
          is_featured: boolean
          lesson_id: number
          portfolio_id: string
          reflection: string
          reflections: Json
          submission_images: string[]
          submission_text: string
          title: string
          user_id: string
        }[]
      }
      get_public_portfolio_by_username: {
        Args: { username_param: string }
        Returns: {
          category: string
          challenge_id: number
          created_at: string
          description: string
          evidence_type: string
          image_url: string
          is_featured: boolean
          lesson_id: number
          portfolio_id: string
          reflection: string
          reflections: Json
          submission_images: string[]
          submission_text: string
          title: string
          user_id: string
        }[]
      }
      get_user_portfolio: {
        Args: { user_id_param: string }
        Returns: {
          category: string
          challenge_id: number
          created_at: string
          description: string
          evidence_type: string
          image_url: string
          is_featured: boolean
          lesson_id: number
          portfolio_id: string
          reflection: string
          reflections: Json
          submission_images: string[]
          submission_text: string
          title: string
          user_id: string
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      increment_portfolio_share_views: {
        Args: { share_token_param: string }
        Returns: undefined
      }
      lesson_reflections_complete: {
        Args: { _lesson_id: number; _user_id: string }
        Returns: boolean
      }
      user_has_completed_challenge: {
        Args: { challenge_id_param: number }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "student" | "teacher" | "admin"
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
    Enums: {
      app_role: ["student", "teacher", "admin"],
    },
  },
} as const

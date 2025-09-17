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
    PostgrestVersion: "12.2.3 (519615d)"
  }
  public: {
    Tables: {
      assignment_submissions: {
        Row: {
          assignment_id: string
          id: string
          portfolio_id: string
          status: string
          student_id: string
          submitted_at: string
        }
        Insert: {
          assignment_id: string
          id?: string
          portfolio_id: string
          status?: string
          student_id: string
          submitted_at?: string
        }
        Update: {
          assignment_id?: string
          id?: string
          portfolio_id?: string
          status?: string
          student_id?: string
          submitted_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "assignment_submissions_assignment_id_fkey"
            columns: ["assignment_id"]
            isOneToOne: false
            referencedRelation: "assignments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assignment_submissions_portfolio_id_fkey"
            columns: ["portfolio_id"]
            isOneToOne: false
            referencedRelation: "portfolios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assignment_submissions_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      assignments: {
        Row: {
          assignment_type: string
          class_id: string
          created_at: string
          description: string | null
          due_date: string | null
          id: string
          is_required: boolean
          linked_challenge_id: number | null
          linked_lesson_id: number | null
          title: string
          updated_at: string
        }
        Insert: {
          assignment_type?: string
          class_id: string
          created_at?: string
          description?: string | null
          due_date?: string | null
          id?: string
          is_required?: boolean
          linked_challenge_id?: number | null
          linked_lesson_id?: number | null
          title: string
          updated_at?: string
        }
        Update: {
          assignment_type?: string
          class_id?: string
          created_at?: string
          description?: string | null
          due_date?: string | null
          id?: string
          is_required?: boolean
          linked_challenge_id?: number | null
          linked_lesson_id?: number | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "assignments_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
        ]
      }
      challenge_comments: {
        Row: {
          challenge_completion_id: string
          comment_text: string
          created_at: string
          id: string
          updated_at: string
          user_id: string
        }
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
      class_memberships: {
        Row: {
          class_id: string
          id: string
          joined_at: string
          status: string
          student_id: string
        }
        Insert: {
          class_id: string
          id?: string
          joined_at?: string
          status?: string
          student_id: string
        }
        Update: {
          class_id?: string
          id?: string
          joined_at?: string
          status?: string
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "class_memberships_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "class_memberships_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      classes: {
        Row: {
          class_code: string
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          name: string
          teacher_id: string
          updated_at: string
        }
        Insert: {
          class_code: string
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          teacher_id: string
          updated_at?: string
        }
        Update: {
          class_code?: string
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          teacher_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "classes_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      lesson_completions: {
        Row: {
          completed_at: string
          id: string
          lesson_id: number
          user_id: string
        }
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
          portfolio_id: string
          share_token: string
          user_id: string
          view_count: number
        }
        Insert: {
          created_at?: string
          expires_at?: string
          id?: string
          is_active?: boolean
          portfolio_id: string
          share_token: string
          user_id: string
          view_count?: number
        }
        Update: {
          created_at?: string
          expires_at?: string
          id?: string
          is_active?: boolean
          portfolio_id?: string
          share_token?: string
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
          role: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          email?: string | null
          full_name?: string | null
          id: string
          role?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          role?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      teacher_feedback: {
        Row: {
          challenge_completion_id: string | null
          comments: string | null
          created_at: string
          grade: number | null
          id: string
          is_private: boolean | null
          lesson_completion_id: string | null
          portfolio_id: string | null
          student_id: string
          teacher_id: string
          updated_at: string
        }
        Insert: {
          challenge_completion_id?: string | null
          comments?: string | null
          created_at?: string
          grade?: number | null
          id?: string
          is_private?: boolean | null
          lesson_completion_id?: string | null
          portfolio_id?: string | null
          student_id: string
          teacher_id: string
          updated_at?: string
        }
        Update: {
          challenge_completion_id?: string | null
          comments?: string | null
          created_at?: string
          grade?: number | null
          id?: string
          is_private?: boolean | null
          lesson_completion_id?: string | null
          portfolio_id?: string | null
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
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      generate_class_code: {
        Args: { subject_prefix?: string }
        Returns: string
      }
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
          submission_images: string[]
          submission_text: string
          title: string
          user_id: string
        }[]
      }
      increment_portfolio_share_views: {
        Args: { share_token_param: string }
        Returns: undefined
      }
      user_has_completed_challenge: {
        Args: { challenge_id_param: number }
        Returns: boolean
      }
      user_is_student_in_class: {
        Args: { class_id_param: string }
        Returns: boolean
      }
      user_is_teacher_of_class: {
        Args: { class_id_param: string }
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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

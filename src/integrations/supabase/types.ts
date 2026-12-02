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
    PostgrestVersion: "14.17"
  }
  public: {
    Tables: {
      active_sessions: {
        Row: {
          created_at: string
          device_info: string | null
          session_token: string
          updated_at: string
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          device_info?: string | null
          session_token: string
          updated_at?: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          device_info?: string | null
          session_token?: string
          updated_at?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      announcements: {
        Row: {
          body: string
          category: string | null
          created_at: string
          created_by: string | null
          id: string
          title: string
        }
        ComputedFields: never
        Insert: {
          body: string
          category?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          title: string
        }
        Update: {
          body?: string
          category?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          title?: string
        }
        Relationships: []
      }
      assignment_submissions: {
        Row: {
          assignment_id: string
          file_url: string
          id: string
          student_id: string
          submitted_at: string
        }
        ComputedFields: never
        Insert: {
          assignment_id: string
          file_url: string
          id?: string
          student_id: string
          submitted_at?: string
        }
        Update: {
          assignment_id?: string
          file_url?: string
          id?: string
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
        ]
      }
      assignments: {
        Row: {
          created_at: string
          created_by: string | null
          deadline: string | null
          description: string | null
          file_url: string | null
          id: string
          subject_code: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          deadline?: string | null
          description?: string | null
          file_url?: string | null
          id?: string
          subject_code?: string | null
          title: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          deadline?: string | null
          description?: string | null
          file_url?: string | null
          id?: string
          subject_code?: string | null
          title?: string
        }
        Relationships: []
      }
      attendance: {
        Row: {
          created_at: string
          date: string
          distance_meters: number | null
          gps_accuracy: number | null
          id: string
          location_status: string | null
          marked_by: string | null
          status: string
          student_id: string
          student_lat: number | null
          student_lng: number | null
          subject_code: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          date: string
          distance_meters?: number | null
          gps_accuracy?: number | null
          id?: string
          location_status?: string | null
          marked_by?: string | null
          status: string
          student_id: string
          student_lat?: number | null
          student_lng?: number | null
          subject_code: string
        }
        Update: {
          created_at?: string
          date?: string
          distance_meters?: number | null
          gps_accuracy?: number | null
          id?: string
          location_status?: string | null
          marked_by?: string | null
          status?: string
          student_id?: string
          student_lat?: number | null
          student_lng?: number | null
          subject_code?: string
        }
        Relationships: []
      }
      campus_settings: {
        Row: {
          campus_name: string
          id: number
          latitude: number
          longitude: number
          radius_meters: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          campus_name?: string
          id?: number
          latitude: number
          longitude: number
          radius_meters?: number
          updated_at?: string
        }
        Update: {
          campus_name?: string
          id?: number
          latitude?: number
          longitude?: number
          radius_meters?: number
          updated_at?: string
        }
        Relationships: []
      }
      chat_messages: {
        Row: {
          created_at: string
          id: string
          message: string
          read: boolean | null
          recipient_id: string
          sender_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          message: string
          read?: boolean | null
          recipient_id: string
          sender_id: string
        }
        Update: {
          created_at?: string
          id?: string
          message?: string
          read?: boolean | null
          recipient_id?: string
          sender_id?: string
        }
        Relationships: []
      }
      events: {
        Row: {
          category: string | null
          created_at: string
          description: string | null
          event_date: string
          id: string
          location: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          created_at?: string
          description?: string | null
          event_date: string
          id?: string
          location?: string | null
          title: string
        }
        Update: {
          category?: string | null
          created_at?: string
          description?: string | null
          event_date?: string
          id?: string
          location?: string | null
          title?: string
        }
        Relationships: []
      }
      exams: {
        Row: {
          academic_year: string
          branch: string
          created_at: string
          created_by: string | null
          end_time: string | null
          exam_date: string
          exam_type: string
          id: string
          max_marks: number
          passing_marks: number
          semester: string
          start_time: string | null
          status: string
          subject_code: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          academic_year: string
          branch: string
          created_at?: string
          created_by?: string | null
          end_time?: string | null
          exam_date: string
          exam_type: string
          id?: string
          max_marks?: number
          passing_marks?: number
          semester: string
          start_time?: string | null
          status?: string
          subject_code: string
          title: string
          updated_at?: string
        }
        Update: {
          academic_year?: string
          branch?: string
          created_at?: string
          created_by?: string | null
          end_time?: string | null
          exam_date?: string
          exam_type?: string
          id?: string
          max_marks?: number
          passing_marks?: number
          semester?: string
          start_time?: string | null
          status?: string
          subject_code?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      faculty: {
        Row: {
          available_time: string | null
          avatar_url: string | null
          contact_email: string | null
          created_at: string
          description: string | null
          email: string | null
          experience: string | null
          id: string
          mobile: string | null
          name: string
          qualification: string | null
          role: string | null
          room_no: string | null
          semesters: string[] | null
          subjects: string[] | null
        }
        ComputedFields: never
        Insert: {
          available_time?: string | null
          avatar_url?: string | null
          contact_email?: string | null
          created_at?: string
          description?: string | null
          email?: string | null
          experience?: string | null
          id?: string
          mobile?: string | null
          name: string
          qualification?: string | null
          role?: string | null
          room_no?: string | null
          semesters?: string[] | null
          subjects?: string[] | null
        }
        Update: {
          available_time?: string | null
          avatar_url?: string | null
          contact_email?: string | null
          created_at?: string
          description?: string | null
          email?: string | null
          experience?: string | null
          id?: string
          mobile?: string | null
          name?: string
          qualification?: string | null
          role?: string | null
          room_no?: string | null
          semesters?: string[] | null
          subjects?: string[] | null
        }
        Relationships: []
      }
      hostel_allocations: {
        Row: {
          ac_type: string
          assigned_by: string | null
          created_at: string
          floor: string | null
          hostel_name: string
          hostel_type: string
          id: string
          room_no: string
          sharing: number
          student_id: string
          updated_at: string
          wifi: boolean
        }
        ComputedFields: never
        Insert: {
          ac_type?: string
          assigned_by?: string | null
          created_at?: string
          floor?: string | null
          hostel_name: string
          hostel_type: string
          id?: string
          room_no: string
          sharing?: number
          student_id: string
          updated_at?: string
          wifi?: boolean
        }
        Update: {
          ac_type?: string
          assigned_by?: string | null
          created_at?: string
          floor?: string | null
          hostel_name?: string
          hostel_type?: string
          id?: string
          room_no?: string
          sharing?: number
          student_id?: string
          updated_at?: string
          wifi?: boolean
        }
        Relationships: []
      }
      hostel_images: {
        Row: {
          caption: string | null
          created_at: string
          id: string
          image_url: string
          uploaded_by: string | null
        }
        ComputedFields: never
        Insert: {
          caption?: string | null
          created_at?: string
          id?: string
          image_url: string
          uploaded_by?: string | null
        }
        Update: {
          caption?: string | null
          created_at?: string
          id?: string
          image_url?: string
          uploaded_by?: string | null
        }
        Relationships: []
      }
      login_requests: {
        Row: {
          created_at: string
          decided_at: string | null
          device_info: string | null
          id: string
          ip_hint: string | null
          requesting_token: string
          status: Database["public"]["Enums"]["login_request_status"]
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          decided_at?: string | null
          device_info?: string | null
          id?: string
          ip_hint?: string | null
          requesting_token: string
          status?: Database["public"]["Enums"]["login_request_status"]
          user_agent?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          decided_at?: string | null
          device_info?: string | null
          id?: string
          ip_hint?: string | null
          requesting_token?: string
          status?: Database["public"]["Enums"]["login_request_status"]
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          aadhar: string | null
          active_session: string | null
          avatar_url: string | null
          bio: string | null
          branch: string | null
          course: string | null
          created_at: string
          dob: string | null
          email: string | null
          employee_id: string | null
          full_name: string
          id: string
          phone: string | null
          prefs: NonNullable<Json>
          roll_number: string | null
          section: string | null
          semester: string | null
          session: string | null
          updated_at: string
          user_id: string
          year: string | null
        }
        ComputedFields: never
        Insert: {
          aadhar?: string | null
          active_session?: string | null
          avatar_url?: string | null
          bio?: string | null
          branch?: string | null
          course?: string | null
          created_at?: string
          dob?: string | null
          email?: string | null
          employee_id?: string | null
          full_name: string
          id?: string
          phone?: string | null
          prefs?: NonNullable<Json>
          roll_number?: string | null
          section?: string | null
          semester?: string | null
          session?: string | null
          updated_at?: string
          user_id: string
          year?: string | null
        }
        Update: {
          aadhar?: string | null
          active_session?: string | null
          avatar_url?: string | null
          bio?: string | null
          branch?: string | null
          course?: string | null
          created_at?: string
          dob?: string | null
          email?: string | null
          employee_id?: string | null
          full_name?: string
          id?: string
          phone?: string | null
          prefs?: NonNullable<Json>
          roll_number?: string | null
          section?: string | null
          semester?: string | null
          session?: string | null
          updated_at?: string
          user_id?: string
          year?: string | null
        }
        Relationships: []
      }
      result_audit_log: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          id: string
          new_marks: number | null
          new_status: string | null
          old_marks: number | null
          old_status: string | null
          result_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          id?: string
          new_marks?: number | null
          new_status?: string | null
          old_marks?: number | null
          old_status?: string | null
          result_id: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          id?: string
          new_marks?: number | null
          new_status?: string | null
          old_marks?: number | null
          old_status?: string | null
          result_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "result_audit_log_result_id_fkey"
            columns: ["result_id"]
            isOneToOne: false
            referencedRelation: "results"
            referencedColumns: ["id"]
          },
        ]
      }
      results: {
        Row: {
          created_at: string
          entered_by: string | null
          exam_id: string | null
          exam_type: string
          id: string
          marks: number
          max_marks: number
          publication_status: string
          published_at: string | null
          remarks: string | null
          student_id: string
          subject_code: string
          submitted_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          entered_by?: string | null
          exam_id?: string | null
          exam_type: string
          id?: string
          marks: number
          max_marks?: number
          publication_status?: string
          published_at?: string | null
          remarks?: string | null
          student_id: string
          subject_code: string
          submitted_at?: string | null
        }
        Update: {
          created_at?: string
          entered_by?: string | null
          exam_id?: string | null
          exam_type?: string
          id?: string
          marks?: number
          max_marks?: number
          publication_status?: string
          published_at?: string | null
          remarks?: string | null
          student_id?: string
          subject_code?: string
          submitted_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "results_exam_id_fkey"
            columns: ["exam_id"]
            isOneToOne: false
            referencedRelation: "exams"
            referencedColumns: ["id"]
          },
        ]
      }
      student_documents: {
        Row: {
          amount: number | null
          created_at: string
          file_url: string
          id: string
          receipt_no: string | null
          student_id: string | null
          title: string
          type: string
          uploaded_by: string | null
        }
        ComputedFields: never
        Insert: {
          amount?: number | null
          created_at?: string
          file_url: string
          id?: string
          receipt_no?: string | null
          student_id?: string | null
          title: string
          type?: string
          uploaded_by?: string | null
        }
        Update: {
          amount?: number | null
          created_at?: string
          file_url?: string
          id?: string
          receipt_no?: string | null
          student_id?: string | null
          title?: string
          type?: string
          uploaded_by?: string | null
        }
        Relationships: []
      }
      student_fees: {
        Row: {
          created_at: string
          id: string
          paid_amount: number
          student_id: string
          total_fee: number
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          paid_amount?: number
          student_id: string
          total_fee?: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          paid_amount?: number
          student_id?: string
          total_fee?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      subject_code_map: {
        Row: {
          lab_code: string | null
          short_code: string
          syllabus_code: string
        }
        ComputedFields: never
        Insert: {
          lab_code?: string | null
          short_code: string
          syllabus_code: string
        }
        Update: {
          lab_code?: string | null
          short_code?: string
          syllabus_code?: string
        }
        Relationships: []
      }
      subject_notes: {
        Row: {
          created_at: string
          file_path: string
          id: string
          subject_code: string
          title: string
          unit_number: number | null
          uploaded_by: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          file_path: string
          id?: string
          subject_code: string
          title: string
          unit_number?: number | null
          uploaded_by?: string | null
        }
        Update: {
          created_at?: string
          file_path?: string
          id?: string
          subject_code?: string
          title?: string
          unit_number?: number | null
          uploaded_by?: string | null
        }
        Relationships: []
      }
      subjects: {
        Row: {
          branch: string | null
          code: string
          completion: number | null
          created_at: string
          faculty_name: string | null
          id: string
          name: string
          semester: string | null
          units: Json | null
        }
        ComputedFields: never
        Insert: {
          branch?: string | null
          code: string
          completion?: number | null
          created_at?: string
          faculty_name?: string | null
          id?: string
          name: string
          semester?: string | null
          units?: Json | null
        }
        Update: {
          branch?: string | null
          code?: string
          completion?: number | null
          created_at?: string
          faculty_name?: string | null
          id?: string
          name?: string
          semester?: string | null
          units?: Json | null
        }
        Relationships: []
      }
      syllabus_problems: {
        Row: {
          created_at: string
          file_url: string
          id: string
          student_id: string
          subject_code: string
          title: string
          unit_number: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          file_url: string
          id?: string
          student_id: string
          subject_code: string
          title: string
          unit_number: number
        }
        Update: {
          created_at?: string
          file_url?: string
          id?: string
          student_id?: string
          subject_code?: string
          title?: string
          unit_number?: number
        }
        Relationships: []
      }
      syllabus_units: {
        Row: {
          id: string
          progress: number
          subject_code: string
          unit_number: number
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          id?: string
          progress?: number
          subject_code: string
          unit_number: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          id?: string
          progress?: number
          subject_code?: string
          unit_number?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      timetable: {
        Row: {
          branch: string
          created_at: string
          day: string
          faculty_name: string | null
          id: string
          room: string | null
          section: string
          semester: string
          slot: number
          subject_code: string | null
        }
        ComputedFields: never
        Insert: {
          branch: string
          created_at?: string
          day: string
          faculty_name?: string | null
          id?: string
          room?: string | null
          section: string
          semester: string
          slot: number
          subject_code?: string | null
        }
        Update: {
          branch?: string
          created_at?: string
          day?: string
          faculty_name?: string | null
          id?: string
          room?: string | null
          section?: string
          semester?: string
          slot?: number
          subject_code?: string | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      admin_list_faculty: {
        Args: Record<PropertyKey, never>
        Returns: {
          available_time: string | null
          avatar_url: string | null
          contact_email: string | null
          created_at: string
          description: string | null
          email: string | null
          experience: string | null
          id: string
          mobile: string | null
          name: string
          qualification: string | null
          role: string | null
          room_no: string | null
          semesters: string[] | null
          subjects: string[] | null
        }[]
        SetofOptions: {
          from: "*"
          to: "faculty"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      can_manage_subject: { Args: { _subject_code: string }; Returns: boolean }
      geo_check_in:
        | {
            Args: { _lat: number; _lng: number; _subject_code: string }
            Returns: {
              distance_meters: number
              radius_meters: number
              status: string
            }[]
          }
        | {
            Args: {
              _accuracy?: number
              _lat: number
              _lng: number
              _subject_code: string
            }
            Returns: {
              distance_meters: number
              radius_meters: number
              status: string
            }[]
          }
      get_profile_directory: {
        Args: Record<PropertyKey, never>
        Returns: {
          avatar_url: string
          bio: string
          branch: string
          course: string
          employee_id: string
          full_name: string
          roll_number: string
          section: string
          semester: string
          user_id: string
          year: string
        }[]
      }
      get_user_role: {
        Args: { _user_id: string }
        Returns: Database["public"]["Enums"]["app_role"]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_fee_manager: { Args: { _user_id: string }; Returns: boolean }
      normalize_faculty_name: { Args: { _name: string }; Returns: string }
      sync_syllabus_faculty_from_timetable: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      update_student_fee: {
        Args: { _paid_amount: number; _student_id: string; _total_fee: number }
        Returns: {
          paid_amount: number
          payment_diff: number
          remaining_amount: number
          total_fee: number
        }[]
      }
      update_unit_progress: {
        Args: { _progress: number; _subject_code: string; _unit_number: number }
        Returns: number
      }
    }
    Enums: {
      app_role: "student" | "faculty" | "admin"
      login_request_status: "pending" | "approved" | "denied" | "expired"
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
      app_role: ["student", "faculty", "admin"],
      login_request_status: ["pending", "approved", "denied", "expired"],
    },
  },
} as const

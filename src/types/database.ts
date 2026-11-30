export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type UserRole = 'admin' | 'client';

export type ProjectStatus =
  | 'intake'
  | 'in_voorbereiding'
  | 'in_uitvoering'
  | 'review'
  | 'opgeleverd';

export type InvoiceStatus = 'concept' | 'verzonden' | 'betaald' | 'verlopen';

export type Profile = {
  id: string;
  email: string;
  full_name: string;
  company_name: string | null;
  kvk_number: string | null;
  vat_number: string | null;
  role: UserRole;
  created_at: string;
};

export type Project = {
  id: string;
  client_id: string;
  title: string;
  description: string;
  status: ProjectStatus;
  budget_eur: number;
  deadline: string | null;
  created_at: string;
  updated_at: string;
};

export type Milestone = {
  id: string;
  project_id: string;
  title: string;
  description: string | null;
  sort_order: number;
  due_date: string | null;
  completed_at: string | null;
  created_at: string;
};

export type ProjectUpdate = {
  id: string;
  project_id: string;
  author_id: string;
  body: string;
  created_at: string;
};

export type ProjectFile = {
  id: string;
  project_id: string;
  uploaded_by: string;
  file_name: string;
  storage_path: string;
  file_size_bytes: number;
  mime_type: string;
  created_at: string;
};

export type NotificationEvent = {
  id: string;
  event_key: string;
  payload: Json;
  sent_at: string;
};

export type Invoice = {
  id: string;
  project_id: string;
  invoice_number: string;
  description: string;
  amount_eur: number;
  status: InvoiceStatus;
  due_date: string | null;
  paid_at: string | null;
  created_at: string;
};

export type ActivityLog = {
  id: string;
  project_id: string;
  actor_id: string | null;
  action_type: string;
  summary: string;
  metadata: Json;
  created_at: string;
};

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: {
          id: string;
          email: string;
          full_name: string;
          company_name?: string | null;
          kvk_number?: string | null;
          vat_number?: string | null;
          role?: UserRole;
          created_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          full_name?: string;
          company_name?: string | null;
          kvk_number?: string | null;
          vat_number?: string | null;
          role?: UserRole;
          created_at?: string;
        };
        Relationships: [];
      };
      projects: {
        Row: Project;
        Insert: {
          id?: string;
          client_id: string;
          title: string;
          description: string;
          status?: ProjectStatus;
          budget_eur: number;
          deadline?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          client_id?: string;
          title?: string;
          description?: string;
          status?: ProjectStatus;
          budget_eur?: number;
          deadline?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "projects_client_id_fkey";
            columns: ["client_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          }
        ];
      };
      milestones: {
        Row: Milestone;
        Insert: {
          id?: string;
          project_id: string;
          title: string;
          description?: string | null;
          sort_order?: number;
          due_date?: string | null;
          completed_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          project_id?: string;
          title?: string;
          description?: string | null;
          sort_order?: number;
          due_date?: string | null;
          completed_at?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "milestones_project_id_fkey";
            columns: ["project_id"];
            isOneToOne: false;
            referencedRelation: "projects";
            referencedColumns: ["id"];
          }
        ];
      };
      project_updates: {
        Row: ProjectUpdate;
        Insert: {
          id?: string;
          project_id: string;
          author_id: string;
          body: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          project_id?: string;
          author_id?: string;
          body?: string;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "project_updates_author_id_fkey";
            columns: ["author_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "project_updates_project_id_fkey";
            columns: ["project_id"];
            isOneToOne: false;
            referencedRelation: "projects";
            referencedColumns: ["id"];
          }
        ];
      };
      project_files: {
        Row: ProjectFile;
        Insert: {
          id?: string;
          project_id: string;
          uploaded_by: string;
          file_name: string;
          storage_path: string;
          file_size_bytes: number;
          mime_type: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          project_id?: string;
          uploaded_by?: string;
          file_name?: string;
          storage_path?: string;
          file_size_bytes?: number;
          mime_type?: string;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "project_files_project_id_fkey";
            columns: ["project_id"];
            isOneToOne: false;
            referencedRelation: "projects";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "project_files_uploaded_by_fkey";
            columns: ["uploaded_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          }
        ];
      };
      notification_events: {
        Row: NotificationEvent;
        Insert: {
          id?: string;
          event_key: string;
          payload: Json;
          sent_at?: string;
        };
        Update: {
          id?: string;
          event_key?: string;
          payload?: Json;
          sent_at?: string;
        };
        Relationships: [];
      };
      invoices: {
        Row: Invoice;
        Insert: {
          id?: string;
          project_id: string;
          invoice_number: string;
          description: string;
          amount_eur: number;
          status?: InvoiceStatus;
          due_date?: string | null;
          paid_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          project_id?: string;
          invoice_number?: string;
          description?: string;
          amount_eur?: number;
          status?: InvoiceStatus;
          due_date?: string | null;
          paid_at?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "invoices_project_id_fkey";
            columns: ["project_id"];
            isOneToOne: false;
            referencedRelation: "projects";
            referencedColumns: ["id"];
          }
        ];
      };
      activity_logs: {
        Row: ActivityLog;
        Insert: {
          id?: string;
          project_id: string;
          actor_id?: string | null;
          action_type: string;
          summary: string;
          metadata?: Json;
          created_at?: string;
        };
        Update: {
          id?: string;
          project_id?: string;
          actor_id?: string | null;
          action_type?: string;
          summary?: string;
          metadata?: Json;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "activity_logs_project_id_fkey";
            columns: ["project_id"];
            isOneToOne: false;
            referencedRelation: "projects";
            referencedColumns: ["id"];
          }
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      is_admin: {
        Args: Record<PropertyKey, never>;
        Returns: boolean;
      };
    };
    Enums: {
      user_role: UserRole;
      project_status: ProjectStatus;
      invoice_status: InvoiceStatus;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

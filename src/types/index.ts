export interface FigmaUser {
  id: string;
  handle: string;
  img_url: string;
  email: string;
}

export interface FigmaProject {
  key: string;
  name: string;
  thumbnail_url: string;
  last_modified: string;
}

export interface FigmaFile {
  key: string;
  name: string;
  thumbnail_url: string;
  last_modified: string;
  project_key?: string;
}

export interface ContributionData {
  date: string;
  count: number;
  points: number;
  files: FigmaFile[];
}

export interface ContributionChartData {
  [date: string]: ContributionData;
}

export interface DailyPoint {
  date: string;
  points: number;
  autosaves: number;
  minutes: number;
}

export interface EmbedData {
  username: string;
  dailyPoints: DailyPoint[];
  totalPoints: number;
  totalDays: number;
}

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          email: string;
          figma_id: string;
          figma_access_token: string;
          figma_refresh_token: string | null;
          figma_token_expires_at: string | null;
          username: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          email: string;
          figma_id: string;
          figma_access_token: string;
          figma_refresh_token?: string | null;
          figma_token_expires_at?: string | null;
          username?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          figma_id?: string;
          figma_access_token?: string;
          figma_refresh_token?: string | null;
          figma_token_expires_at?: string | null;
          username?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      contributions: {
        Row: {
          id: string;
          user_id: string;
          file_key: string;
          file_name: string;
          activity_date: string;
          autosave_count: number;
          points: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          file_key: string;
          file_name: string;
          activity_date: string;
          autosave_count?: number;
          points?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          file_key?: string;
          file_name?: string;
          activity_date?: string;
          autosave_count?: number;
          points?: number;
          created_at?: string;
        };
      };
      daily_points: {
        Row: {
          id: string;
          user_id: string;
          date: string;
          total_points: number;
          total_autosaves: number;
          total_minutes: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          date: string;
          total_points?: number;
          total_autosaves?: number;
          total_minutes?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          date?: string;
          total_points?: number;
          total_autosaves?: number;
          total_minutes?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
    };
  };
}

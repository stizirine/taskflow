export interface Epic {
  id: string;
  project_id: string;
  name: string;
  description: string | null;
  color: string | null;
  start_date: string | null;
  end_date: string | null;
  order: number;
  created_at: string;
  updated_at: string | null;
  progress_percent: number;
}

export interface EpicCreate {
  name: string;
  description?: string | null;
  color?: string | null;
  start_date?: string | null;
  end_date?: string | null;
}

export interface EpicUpdate {
  name?: string;
  description?: string | null;
  color?: string | null;
  start_date?: string | null;
  end_date?: string | null;
  order?: number;
}


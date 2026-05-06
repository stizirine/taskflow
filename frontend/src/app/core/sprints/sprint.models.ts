export enum SprintStatus {
  PLANNED = 'PLANNED',
  ACTIVE = 'ACTIVE',
  COMPLETED = 'COMPLETED',
}

export interface Sprint {
  id: string;
  project_id: string;
  name: string;
  goal: string | null;
  status: SprintStatus;
  start_date: string | null;
  end_date: string | null;
  order: number;
  created_at: string | null;
  updated_at: string | null;
}

export interface SprintCreate {
  name?: string | null;
  goal?: string | null;
  start_date?: string | null;
  end_date?: string | null;
}

export interface SprintUpdate {
  name?: string | null;
  goal?: string | null;
  status?: SprintStatus;
  start_date?: string | null;
  end_date?: string | null;
}

export interface SprintBurndownPoint {
  date: string;
  remaining_story_points: number;
}

export interface SprintVelocityPoint {
  sprint_id: string;
  sprint_name: string;
  completed_story_points: number;
  total_story_points: number;
}

export interface CfdPoint {
  date: string;
  todo: number;
  in_progress: number;
  in_review: number;
  done: number;
}


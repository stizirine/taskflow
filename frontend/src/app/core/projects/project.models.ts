export interface Project {
  id: string;
  name: string;
  key: string;
  description: string | null;
  is_archived: boolean;
  org_id: string | null;
  team_id: string | null;
}

export interface ProjectCreate {
  name: string;
  key: string;
  description?: string;
  team_id?: string;
}

export interface ProjectUpdate {
  name?: string;
  description?: string;
  is_archived?: boolean;
  team_id?: string | null;
}


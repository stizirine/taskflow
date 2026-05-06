export interface Team {
  id: string;
  name: string;
  description: string | null;
  org_id: string | null;
  members_count: number;
}

export interface TeamCreate {
  name: string;
  description?: string;
}

export interface TeamMember {
  id: string;
  user_id: string;
  email: string;
  first_name: string;
  last_name: string;
}

export interface TeamMemberAdd {
  user_id: string;
}


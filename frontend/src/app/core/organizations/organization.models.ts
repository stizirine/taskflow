export enum OrgMemberRole {
  ADMIN = 'ADMIN',
  MANAGER = 'MANAGER',
  MEMBER = 'MEMBER',
}

export interface Organization {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  logo_url: string | null;
  owner_id: string;
  current_role: OrgMemberRole | null;
}

export interface OrganizationCreate {
  name: string;
  slug: string;
  description?: string;
}

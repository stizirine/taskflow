import type { OrgMemberRole } from '@core/organizations/organization.models';

export interface Invitation {
  id: string;
  email: string;
  org_id: string;
  role: OrgMemberRole;
  expires_at: string;
  accepted_at: string | null;
}

export interface InvitationPublic {
  email: string;
  role: OrgMemberRole;
  organization_name: string;
  organization_slug: string;
  expires_at: string;
}

export interface InvitationCreateRequest {
  email: string;
  role: OrgMemberRole;
}

export interface InvitationAcceptRequest {
  first_name: string;
  last_name: string;
  password: string;
}


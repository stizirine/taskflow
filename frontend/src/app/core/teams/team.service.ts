import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '@env/environment';
import type { Team, TeamCreate, TeamMember, TeamMemberAdd } from './team.models';
import type { Invitation, InvitationCreateRequest } from '@core/invitations/invitation.models';

@Injectable({ providedIn: 'root' })
export class TeamService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/teams`;

  list(): Observable<Team[]> {
    return this.http.get<Team[]>(this.baseUrl);
  }

  create(payload: TeamCreate): Observable<Team> {
    return this.http.post<Team>(this.baseUrl, payload);
  }

  listMembers(teamId: string): Observable<TeamMember[]> {
    return this.http.get<TeamMember[]>(`${this.baseUrl}/${teamId}/members`);
  }

  listAvailableMembers(teamId: string): Observable<TeamMember[]> {
    return this.http.get<TeamMember[]>(`${this.baseUrl}/${teamId}/available-members`);
  }

  addMember(teamId: string, payload: TeamMemberAdd): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/${teamId}/members`, payload);
  }

  removeMember(teamId: string, userId: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${teamId}/members/${userId}`);
  }

  inviteMember(teamId: string, payload: InvitationCreateRequest): Observable<Invitation> {
    return this.http.post<Invitation>(`${this.baseUrl}/${teamId}/invite`, payload);
  }
}


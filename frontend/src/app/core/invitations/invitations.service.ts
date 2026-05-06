import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '@env/environment';
import type {
  Invitation,
  InvitationAcceptRequest,
  InvitationCreateRequest,
  InvitationPublic,
} from './invitation.models';

@Injectable({ providedIn: 'root' })
export class InvitationsService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}`;

  inviteMember(
    orgSlug: string,
    payload: InvitationCreateRequest,
  ): Observable<Invitation> {
    return this.http.post<Invitation>(
      `${this.baseUrl}/organizations/${orgSlug}/members/invite`,
      payload,
    );
  }

  getInvitation(token: string): Observable<InvitationPublic> {
    return this.http.get<InvitationPublic>(
      `${this.baseUrl}/invitations/${token}`,
    );
  }

  acceptInvitation(
    token: string,
    payload: InvitationAcceptRequest,
  ): Observable<void> {
    return this.http.post<void>(
      `${this.baseUrl}/invitations/${token}/accept`,
      payload,
    );
  }
}


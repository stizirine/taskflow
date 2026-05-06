import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '@env/environment';
import type { Member } from './member.models';

@Injectable({ providedIn: 'root' })
export class MemberService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiUrl;

  listByProject(projectId: string): Observable<Member[]> {
    return this.http.get<Member[]>(`${this.baseUrl}/projects/${projectId}/members`);
  }

  listByOrganization(orgSlug: string): Observable<Member[]> {
    return this.http.get<Member[]>(`${this.baseUrl}/organizations/${orgSlug}/members`);
  }
}

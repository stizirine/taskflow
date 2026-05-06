import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '@env/environment';
import type { Organization, OrganizationCreate } from './organization.models';

@Injectable({ providedIn: 'root' })
export class OrganizationService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/organizations`;

  list(): Observable<Organization[]> {
    return this.http.get<Organization[]>(this.baseUrl);
  }

  create(payload: OrganizationCreate): Observable<Organization> {
    return this.http.post<Organization>(this.baseUrl, payload);
  }
}

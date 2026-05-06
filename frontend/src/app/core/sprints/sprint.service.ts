import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '@env/environment';
import type {
  CfdPoint,
  Sprint,
  SprintBurndownPoint,
  SprintCreate,
  SprintUpdate,
  SprintVelocityPoint,
} from './sprint.models';

@Injectable({ providedIn: 'root' })
export class SprintService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiUrl;

  listByProject(projectId: string): Observable<Sprint[]> {
    return this.http.get<Sprint[]>(`${this.baseUrl}/projects/${projectId}/sprints`);
  }

  create(projectId: string, payload: SprintCreate): Observable<Sprint> {
    return this.http.post<Sprint>(`${this.baseUrl}/projects/${projectId}/sprints`, payload);
  }

  update(sprintId: string, payload: SprintUpdate): Observable<Sprint> {
    return this.http.patch<Sprint>(`${this.baseUrl}/sprints/${sprintId}`, payload);
  }

  getBurndown(sprintId: string): Observable<SprintBurndownPoint[]> {
    return this.http.get<SprintBurndownPoint[]>(`${this.baseUrl}/sprints/${sprintId}/burndown`);
  }

  getVelocity(projectId: string): Observable<SprintVelocityPoint[]> {
    return this.http.get<SprintVelocityPoint[]>(`${this.baseUrl}/projects/${projectId}/velocity`);
  }

  getCfd(projectId: string, days = 30): Observable<CfdPoint[]> {
    return this.http.get<CfdPoint[]>(`${this.baseUrl}/projects/${projectId}/cfd`, {
      params: { days: days.toString() },
    });
  }
}


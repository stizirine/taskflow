import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '@env/environment';
import type { Project, ProjectCreate, ProjectUpdate } from './project.models';

@Injectable({ providedIn: 'root' })
export class ProjectService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/projects`;

  list(): Observable<Project[]> {
    return this.http.get<Project[]>(this.baseUrl);
  }

  create(payload: ProjectCreate): Observable<Project> {
    return this.http.post<Project>(this.baseUrl, payload);
  }

  update(projectId: string, payload: ProjectUpdate): Observable<Project> {
    return this.http.patch<Project>(`${this.baseUrl}/${projectId}`, payload);
  }
}


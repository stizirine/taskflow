import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '@env/environment';
import type { Epic, EpicCreate, EpicUpdate } from './epic.models';

@Injectable({ providedIn: 'root' })
export class EpicService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiUrl;

  listByProject(projectId: string): Observable<Epic[]> {
    return this.http.get<Epic[]>(`${this.baseUrl}/projects/${projectId}/epics`);
  }

  create(projectId: string, payload: EpicCreate): Observable<Epic> {
    return this.http.post<Epic>(`${this.baseUrl}/projects/${projectId}/epics`, payload);
  }

  update(epicId: string, payload: EpicUpdate): Observable<Epic> {
    return this.http.patch<Epic>(`${this.baseUrl}/epics/${epicId}`, payload);
  }

  delete(epicId: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/epics/${epicId}`);
  }
}


import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '@env/environment';
import type { Comment, CommentCreate } from './comment.models';

@Injectable({ providedIn: 'root' })
export class CommentService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiUrl;

  listByTicket(ticketId: string): Observable<Comment[]> {
    return this.http.get<Comment[]>(`${this.baseUrl}/tickets/${ticketId}/comments`);
  }

  create(ticketId: string, payload: CommentCreate): Observable<Comment> {
    return this.http.post<Comment>(`${this.baseUrl}/tickets/${ticketId}/comments`, payload);
  }
}


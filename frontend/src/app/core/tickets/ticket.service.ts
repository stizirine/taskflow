import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '@env/environment';
import type {
  Ticket,
  TicketBacklogFilter,
  TicketCreate,
  TicketQuickCreate,
  TicketUpdate,
} from './ticket.models';

@Injectable({ providedIn: 'root' })
export class TicketService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiUrl;

  listBacklog(projectId: string, filters?: TicketBacklogFilter): Observable<Ticket[]> {
    const params: Record<string, string> = {};
    if (filters?.status) {
      params['status'] = filters.status;
    }
    if (filters?.priority) {
      params['priority'] = filters.priority;
    }
    if (filters?.epic_id) {
      params['epic_id'] = filters.epic_id;
    }
    if (filters?.q) {
      params['q'] = filters.q;
    }
    return this.http.get<Ticket[]>(`${this.baseUrl}/projects/${projectId}/backlog`, {
      params,
    });
  }

  createQuick(projectId: string, payload: TicketQuickCreate): Observable<Ticket> {
    return this.http.post<Ticket>(
      `${this.baseUrl}/projects/${projectId}/tickets/quick`,
      payload,
    );
  }

  create(projectId: string, payload: TicketCreate): Observable<Ticket> {
    return this.http.post<Ticket>(`${this.baseUrl}/projects/${projectId}/tickets`, payload);
  }

  getById(ticketId: string): Observable<Ticket> {
    return this.http.get<Ticket>(`${this.baseUrl}/tickets/${ticketId}`);
  }

  update(ticketId: string, payload: TicketUpdate): Observable<Ticket> {
    return this.http.patch<Ticket>(`${this.baseUrl}/tickets/${ticketId}`, payload);
  }

  listBySprint(sprintId: string): Observable<Ticket[]> {
    return this.http.get<Ticket[]>(`${this.baseUrl}/sprints/${sprintId}/tickets`);
  }
}


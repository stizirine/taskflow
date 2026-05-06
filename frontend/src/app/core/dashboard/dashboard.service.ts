import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '@env/environment';
import type { DashboardStats, MyTicketsResponse, RecentActivityResponse } from './dashboard.models';

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiUrl;

  getStats(): Observable<DashboardStats> {
    return this.http.get<DashboardStats>(`${this.baseUrl}/dashboard/stats`);
  }

  getMyTickets(limit = 10, includeDone = false): Observable<MyTicketsResponse> {
    return this.http.get<MyTicketsResponse>(`${this.baseUrl}/me/tickets`, {
      params: {
        limit: limit.toString(),
        include_done: includeDone.toString(),
      },
    });
  }

  getRecentActivity(limit = 10): Observable<RecentActivityResponse> {
    return this.http.get<RecentActivityResponse>(`${this.baseUrl}/dashboard/activity`, {
      params: { limit: limit.toString() },
    });
  }
}

import { computed, inject } from '@angular/core';
import { signalStore, withComputed, withMethods, withState, patchState } from '@ngrx/signals';
import { tapResponse } from '@ngrx/operators';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { pipe, switchMap, tap } from 'rxjs';

import { APP_ERROR_KEYS, type AppErrorKey } from '@core/errors/app-error-keys';
import { DashboardService } from './dashboard.service';
import type { DashboardStats, RecentActivityItem, TicketStatusCount } from './dashboard.models';
import type { Ticket } from '@core/tickets/ticket.models';

export interface DashboardState {
  stats: DashboardStats | null;
  statsLoading: boolean;
  myTickets: Ticket[];
  myTicketsLoading: boolean;
  recentActivity: RecentActivityItem[];
  activityLoading: boolean;
  error: AppErrorKey | null;
}

const initialState: DashboardState = {
  stats: null,
  statsLoading: false,
  myTickets: [],
  myTicketsLoading: false,
  recentActivity: [],
  activityLoading: false,
  error: null,
};

export const DashboardStore = signalStore(
  { providedIn: 'root' },
  withState<DashboardState>(initialState),
  withComputed((store) => ({
    totalTickets: computed(() => store.stats()?.total_tickets ?? 0),
    myTicketsCount: computed(() => store.stats()?.my_tickets_count ?? 0),
    activeSprintsCount: computed(() => store.stats()?.active_sprints_count ?? 0),
    overdueTicketsCount: computed(() => store.stats()?.overdue_tickets_count ?? 0),
    ticketsByStatus: computed(() => store.stats()?.tickets_by_status ?? []),
    todoCount: computed(() =>
      store.stats()?.tickets_by_status.find((s) => s.status === 'TODO')?.count ?? 0
    ),
    inProgressCount: computed(() =>
      store.stats()?.tickets_by_status.find((s) => s.status === 'IN_PROGRESS')?.count ?? 0
    ),
    doneCount: computed(() =>
      store.stats()?.tickets_by_status.find((s) => s.status === 'DONE')?.count ?? 0
    ),
    hasMyTickets: computed(() => store.myTickets().length > 0),
    hasRecentActivity: computed(() => store.recentActivity().length > 0),
    isLoading: computed(() => store.statsLoading() || store.myTicketsLoading() || store.activityLoading()),
    hasStats: computed(() => store.stats() !== null),
  })),
  withMethods((store, dashboardService = inject(DashboardService)) => ({
    loadStats: rxMethod<void>(
      pipe(
        tap(() => patchState(store, { statsLoading: true, error: null })),
        switchMap(() =>
          dashboardService.getStats().pipe(
            tapResponse({
              next: (stats) => patchState(store, { stats, statsLoading: false }),
              error: () =>
                patchState(store, {
                  statsLoading: false,
                  error: APP_ERROR_KEYS.DASHBOARD_STATS_LOAD,
                }),
            })
          )
        )
      )
    ),

    loadMyTickets: rxMethod<{ limit?: number; includeDone?: boolean }>(
      pipe(
        tap(() => patchState(store, { myTicketsLoading: true, error: null })),
        switchMap(({ limit = 10, includeDone = false }) =>
          dashboardService.getMyTickets(limit, includeDone).pipe(
            tapResponse({
              next: (response) =>
                patchState(store, { myTickets: response.items, myTicketsLoading: false }),
              error: () =>
                patchState(store, {
                  myTicketsLoading: false,
                  error: APP_ERROR_KEYS.DASHBOARD_MY_TICKETS_LOAD,
                }),
            })
          )
        )
      )
    ),

    loadRecentActivity: rxMethod<{ limit?: number }>(
      pipe(
        tap(() => patchState(store, { activityLoading: true, error: null })),
        switchMap(({ limit = 10 }) =>
          dashboardService.getRecentActivity(limit).pipe(
            tapResponse({
              next: (response) =>
                patchState(store, { recentActivity: response.items, activityLoading: false }),
              error: () =>
                patchState(store, {
                  activityLoading: false,
                  error: APP_ERROR_KEYS.DASHBOARD_RECENT_ACTIVITY_LOAD,
                }),
            })
          )
        )
      )
    ),
  }))
);

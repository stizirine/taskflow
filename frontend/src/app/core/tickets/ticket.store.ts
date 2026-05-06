import { computed, inject } from '@angular/core';
import { signalStore, withComputed, withMethods, withState, patchState } from '@ngrx/signals';
import { withEntities, setAllEntities, upsertEntity } from '@ngrx/signals/entities';
import { tapResponse } from '@ngrx/operators';

import { TicketService } from './ticket.service';
import { ToastService } from '@shared/ui/toast/toast.service';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { filter, pipe, switchMap, tap } from 'rxjs';

const CACHE_TTL_MS = 30_000;
import { APP_ERROR_KEYS, type AppErrorKey } from '@core/errors/app-error-keys';
import type {
  Ticket,
  TicketBacklogFilter,
  TicketCreate,
  TicketQuickCreate,
  TicketUpdate,
} from './ticket.models';

export interface TicketState {
  loading: boolean;
  error: AppErrorKey | null;
  creatingQuick: boolean;
  creating: boolean;
  currentProjectId: string | null;
  lastFetched: number | null;
  updating: boolean;
  sprintTickets: Ticket[];
  sprintLoading: boolean;
  currentSprintId: string | null;
  lastSprintFetched: number | null;
}

const initialState: TicketState = {
  loading: false,
  error: null,
  creatingQuick: false,
  creating: false,
  currentProjectId: null,
  lastFetched: null,
  updating: false,
  sprintTickets: [],
  sprintLoading: false,
  currentSprintId: null,
  lastSprintFetched: null,
};

export const TicketStore = signalStore(
  { providedIn: 'root' },
  withEntities<Ticket>(),
  withState<TicketState>(initialState),
  withComputed((store) => ({
    tickets: computed(() => store.entities()),
    hasTickets: computed(() => store.entities().length > 0),
    isEmpty: computed(
      () => !store.loading() && store.entities().every((t) => t.sprint_id !== null),
    ),
    ticketsCount: computed(() => store.entities().length),
    backlogTickets: computed(() => store.entities().filter((t) => t.sprint_id === null)),
    backlogCount: computed(() => store.entities().filter((t) => t.sprint_id === null).length),
    hasBacklogTickets: computed(() => store.entities().some((t) => t.sprint_id === null)),
    hasSprintTickets: computed(() => store.sprintTickets().length > 0),
    sprintTicketsCount: computed(() => store.sprintTickets().length),
    allLoadedTickets: computed(() => store.entities()),
    isCacheValid: computed(() => {
      const lastFetched = store.lastFetched();
      if (!lastFetched) return false;
      return Date.now() - lastFetched < CACHE_TTL_MS;
    }),
    isSprintCacheValid: computed(() => {
      const lastFetched = store.lastSprintFetched();
      if (!lastFetched) return false;
      return Date.now() - lastFetched < CACHE_TTL_MS;
    }),
  })),
  withMethods((store, ticketService = inject(TicketService), toastService = inject(ToastService)) => ({
    selectProject: rxMethod<string>(
      pipe(
        tap((projectId) => {
          if (store.currentProjectId() !== projectId) {
            patchState(store, {
              currentProjectId: projectId,
              lastFetched: null,
            });
          }
        }),
      ),
    ),

    loadBacklogEffect: rxMethod<{ projectId: string; filters?: TicketBacklogFilter; forceRefresh?: boolean }>(
      pipe(
        filter(({ projectId, filters, forceRefresh }) => {
          if (forceRefresh) return true;
          const hasFilters = filters && Object.values(filters).some((v) => v !== undefined);
          if (hasFilters) return true;
          const isSameProject = store.currentProjectId() === projectId;
          const cacheValid = store.isCacheValid();
          if (isSameProject && cacheValid && store.tickets().length > 0) {
            return false;
          }
          return true;
        }),
        tap(({ projectId }) =>
          patchState(store, {
            loading: true,
            error: null,
            currentProjectId: projectId,
          }),
        ),
        switchMap(({ projectId, filters }) =>
          ticketService.listBacklog(projectId, filters).pipe(
            tapResponse({
              next: (tickets) => {
                patchState(store, setAllEntities(tickets));
                patchState(store, {
                  loading: false,
                  error: null,
                  lastFetched: Date.now(),
                });
              },
              error: (err) => {
                console.error(err);
                patchState(store, {
                  loading: false,
                  error: APP_ERROR_KEYS.TICKETS_LOAD,
                });
              },
            }),
          ),
        ),
      ),
    ),

    createQuickTicket: rxMethod<{ projectId: string; payload: TicketQuickCreate }>(
      pipe(
        tap(() =>
          patchState(store, {
            creatingQuick: true,
            error: null,
          }),
        ),
        switchMap(({ projectId, payload }) =>
          ticketService.createQuick(projectId, payload).pipe(
            tapResponse({
              next: (ticket) => {
                patchState(store, upsertEntity(ticket));
                patchState(store, {
                  creatingQuick: false,
                });
              },
              error: (err: unknown) => {
                console.error(err);
                const httpErr = err as { error?: { code?: string } };
                const errorKey =
                  httpErr?.error?.code === 'PROJECT_ARCHIVED'
                    ? APP_ERROR_KEYS.PROJECTS_ARCHIVED
                    : APP_ERROR_KEYS.TICKETS_CREATE_QUICK;
                patchState(store, {
                  creatingQuick: false,
                  error: errorKey,
                });
              },
            }),
          ),
        ),
      ),
    ),

    createTicket: rxMethod<{ projectId: string; payload: TicketCreate }>(
      pipe(
        tap(() =>
          patchState(store, {
            creating: true,
            error: null,
          }),
        ),
        switchMap(({ projectId, payload }) =>
          ticketService.create(projectId, payload).pipe(
            tapResponse({
              next: (ticket) => {
                patchState(store, upsertEntity(ticket));
                patchState(store, {
                  creating: false,
                });
                toastService.success(`Ticket ${ticket.key} créé`);
              },
              error: (err: unknown) => {
                console.error(err);
                const httpErr = err as { error?: { code?: string } };
                const errorKey =
                  httpErr?.error?.code === 'PROJECT_ARCHIVED'
                    ? APP_ERROR_KEYS.PROJECTS_ARCHIVED
                    : APP_ERROR_KEYS.TICKETS_CREATE;
                patchState(store, {
                  creating: false,
                  error: errorKey,
                });
                toastService.error('Impossible de créer le ticket');
              },
            }),
          ),
        ),
      ),
    ),

    updateTicket: rxMethod<{ ticketId: string; payload: TicketUpdate }>(
      pipe(
        tap(() =>
          patchState(store, {
            updating: true,
            error: null,
          }),
        ),
        switchMap(({ ticketId, payload }) =>
          ticketService.update(ticketId, payload).pipe(
            tapResponse({
              next: (ticket) => {
                patchState(store, upsertEntity(ticket));
                patchState(store, (s) => {
                  // Met à jour la liste des tickets du sprint courant pour refléter
                  // un changement d'affectation (ex : backlog -> sprint).
                  let sprintTickets = s.sprintTickets.map((t) =>
                    t.id === ticket.id ? ticket : t,
                  );

                  const isInCurrentSprint = ticket.sprint_id === s.currentSprintId;
                  const alreadyInCurrent = s.sprintTickets.some((t) => t.id === ticket.id);

                  if (isInCurrentSprint && !alreadyInCurrent) {
                    sprintTickets = [...sprintTickets, ticket];
                  } else if (!isInCurrentSprint && alreadyInCurrent) {
                    sprintTickets = sprintTickets.filter((t) => t.id !== ticket.id);
                  }

                  return {
                    sprintTickets,
                    updating: false,
                  };
                });
              },
              error: (err) => {
                console.error(err);
                patchState(store, {
                  updating: false,
                  error: APP_ERROR_KEYS.TICKETS_UPDATE,
                });
                toastService.error('Impossible de mettre à jour le ticket');
              },
            }),
          ),
        ),
      ),
    ),

    moveTicketToSprint(ticketId: string, sprintId: string | null): void {
      const update: TicketUpdate = {
        sprint_id: sprintId ?? null,
      };
      this.updateTicket({ ticketId, payload: update });
    },

    loadSprintTickets: rxMethod<{ sprintId: string; forceRefresh?: boolean } | string>(
      pipe(
        filter((input) => {
          const sprintId = typeof input === 'string' ? input : input.sprintId;
          const forceRefresh = typeof input === 'string' ? false : input.forceRefresh;
          if (forceRefresh) return true;
          const isSameSprint = store.currentSprintId() === sprintId;
          const cacheValid = store.isSprintCacheValid();
          if (isSameSprint && cacheValid && store.sprintTickets().length > 0) {
            return false;
          }
          return true;
        }),
        tap((input) => {
          const sprintId = typeof input === 'string' ? input : input.sprintId;
          const currentId = store.currentSprintId();
          patchState(store, {
            sprintLoading: true,
            error: null,
            currentSprintId: sprintId,
            sprintTickets: currentId !== sprintId ? [] : store.sprintTickets(),
          });
        }),
        switchMap((input) => {
          const sprintId = typeof input === 'string' ? input : input.sprintId;
          return ticketService.listBySprint(sprintId).pipe(
            tapResponse({
              next: (tickets) => {
                // fusionne les tickets du sprint dans les entités globales
                tickets.forEach((ticket) => {
                  patchState(store, upsertEntity(ticket));
                });

                patchState(store, {
                  sprintTickets: tickets,
                  sprintLoading: false,
                  lastSprintFetched: Date.now(),
                });
              },
              error: (err) => {
                console.error(err);
                patchState(store, {
                  sprintTickets: [],
                  sprintLoading: false,
                  error: APP_ERROR_KEYS.TICKETS_LOAD,
                });
              },
            }),
          );
        }),
      ),
    ),

    loadBacklog(input: { projectId: string; filters?: TicketBacklogFilter; forceRefresh?: boolean }): void {
      this.selectProject(input.projectId);
      this.loadBacklogEffect(input);
    },

    reloadCurrentProjectBacklog(forceRefresh = true): void {
      const projectId = store.currentProjectId();
      if (!projectId) {
        return;
      }
      this.loadBacklogEffect({ projectId, forceRefresh });
    },
  })),
);


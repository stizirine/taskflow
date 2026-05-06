import { computed, inject } from '@angular/core';
import { signalStore, withComputed, withMethods, withState, patchState } from '@ngrx/signals';
import { withEntities, setAllEntities, upsertEntity } from '@ngrx/signals/entities';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { tapResponse } from '@ngrx/operators';
import { filter, pipe, switchMap, tap } from 'rxjs';

import { APP_ERROR_KEYS, type AppErrorKey } from '@core/errors/app-error-keys';
import { SprintService } from './sprint.service';
import { ToastService } from '@shared/ui/toast/toast.service';

const CACHE_TTL_MS = 60_000;
import type {
  CfdPoint,
  Sprint,
  SprintBurndownPoint,
  SprintCreate,
  SprintUpdate,
  SprintVelocityPoint,
} from './sprint.models';

export interface SprintState {
  loading: boolean;
  error: AppErrorKey | null;
  creating: boolean;
  currentProjectId: string | null;
  lastFetched: number | null;
  burndown: SprintBurndownPoint[];
  burndownLoading: boolean;
  velocity: SprintVelocityPoint[];
  velocityLoading: boolean;
  cfd: CfdPoint[];
  cfdLoading: boolean;
}

const initialState: SprintState = {
  loading: false,
  error: null,
  creating: false,
  currentProjectId: null,
  lastFetched: null,
  burndown: [],
  burndownLoading: false,
  velocity: [],
  velocityLoading: false,
  cfd: [],
  cfdLoading: false,
};

export const SprintStore = signalStore(
  { providedIn: 'root' },
  withEntities<Sprint>(),
  withState<SprintState>(initialState),
  withComputed((store) => ({
    sprints: computed(() => store.entities()),
    hasSprints: computed(() => store.entities().length > 0),
    isEmpty: computed(() => !store.loading() && store.entities().length === 0),
    sprintsCount: computed(() => store.entities().length),
    plannedSprints: computed(() => store.entities().filter((s) => s.status === 'PLANNED')),
    activeSprints: computed(() => store.entities().filter((s) => s.status === 'ACTIVE')),
    completedSprints: computed(() => store.entities().filter((s) => s.status === 'COMPLETED')),
    hasActiveSprint: computed(() => store.entities().some((s) => s.status === 'ACTIVE')),
    activeSprint: computed(() => store.entities().find((s) => s.status === 'ACTIVE') ?? null),
    burndownPoints: computed(() => store.burndown()),
    hasBurndown: computed(() => store.burndown().length > 0),
    velocityPoints: computed(() => store.velocity()),
    hasVelocity: computed(() => store.velocity().length > 0),
    cfdPoints: computed(() => store.cfd()),
    hasCfd: computed(() => store.cfd().length > 0),
    isCacheValid: computed(() => {
      const lastFetched = store.lastFetched();
      if (!lastFetched) return false;
      return Date.now() - lastFetched < CACHE_TTL_MS;
    }),
  })),
  withMethods((store, sprintService = inject(SprintService), toastService = inject(ToastService)) => ({
    loadSprints: rxMethod<{ projectId: string; forceRefresh?: boolean }>(
      pipe(
        filter(({ projectId, forceRefresh }) => {
          const isSameProject = store.currentProjectId() === projectId;
          const cacheValid = store.isCacheValid();
          if (forceRefresh) return true;
          if (isSameProject && cacheValid && store.entities().length > 0) {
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
        switchMap(({ projectId }) =>
          sprintService.listByProject(projectId).pipe(
            tapResponse({
              next: (sprints) => {
                patchState(store, setAllEntities(sprints));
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
                  error: APP_ERROR_KEYS.SPRINTS_LOAD,
                });
              },
            }),
          ),
        ),
      ),
    ),

    createSprint: rxMethod<{ projectId: string; payload: SprintCreate }>(
      pipe(
        tap(() =>
          patchState(store, {
            creating: true,
            error: null,
          }),
        ),
        switchMap(({ projectId, payload }) =>
          sprintService.create(projectId, payload).pipe(
            tapResponse({
              next: (sprint) => {
                patchState(store, upsertEntity(sprint));
                patchState(store, {
                  creating: false,
                });
                toastService.success(`Sprint ${sprint.name} créé`);
              },
              error: (err) => {
                console.error(err);
                patchState(store, {
                  creating: false,
                  error: APP_ERROR_KEYS.SPRINTS_CREATE,
                });
                toastService.error('Impossible de créer le sprint');
              },
            }),
          ),
        ),
      ),
    ),

    updateSprint: rxMethod<{ sprintId: string; payload: SprintUpdate }>(
      pipe(
        tap(() =>
          patchState(store, {
            error: null,
          }),
        ),
        switchMap(({ sprintId, payload }) =>
          sprintService.update(sprintId, payload).pipe(
            tapResponse({
              next: (sprint) => {
                patchState(store, upsertEntity(sprint));
                toastService.success(`Sprint ${sprint.name} mis à jour`);
              },
              error: (err: unknown) => {
                console.error(err);
                const httpErr = err as { error?: { code?: string } };
                const errorKey =
                  httpErr?.error?.code === 'SPRINT_ALREADY_ACTIVE'
                    ? APP_ERROR_KEYS.SPRINTS_ALREADY_ACTIVE
                    : APP_ERROR_KEYS.SPRINTS_UPDATE;
                patchState(store, { error: errorKey });
                toastService.error('Impossible de mettre à jour le sprint');
              },
            }),
          ),
        ),
      ),
    ),

    loadBurndown: rxMethod<string>(
      pipe(
        tap(() =>
          patchState(store, {
            burndownLoading: true,
            error: null,
          }),
        ),
        switchMap((sprintId) =>
          sprintService.getBurndown(sprintId).pipe(
            tapResponse({
              next: (points) =>
                patchState(store, {
                  burndown: points,
                  burndownLoading: false,
                }),
              error: (err) => {
                console.error(err);
                patchState(store, {
                  burndown: [],
                  burndownLoading: false,
                  error: APP_ERROR_KEYS.SPRINTS_BURNDOWN,
                });
              },
            }),
          ),
        ),
      ),
    ),

    loadVelocity: rxMethod<string>(
      pipe(
        tap(() =>
          patchState(store, {
            velocityLoading: true,
            error: null,
          }),
        ),
        switchMap((projectId) =>
          sprintService.getVelocity(projectId).pipe(
            tapResponse({
              next: (points) =>
                patchState(store, {
                  velocity: points,
                  velocityLoading: false,
                }),
              error: (err) => {
                console.error(err);
                patchState(store, {
                  velocity: [],
                  velocityLoading: false,
                  error: APP_ERROR_KEYS.SPRINTS_VELOCITY,
                });
              },
            }),
          ),
        ),
      ),
    ),

    loadCfd: rxMethod<string>(
      pipe(
        tap(() =>
          patchState(store, {
            cfdLoading: true,
            error: null,
          }),
        ),
        switchMap((projectId) =>
          sprintService.getCfd(projectId).pipe(
            tapResponse({
              next: (points) =>
                patchState(store, {
                  cfd: points,
                  cfdLoading: false,
                }),
              error: (err) => {
                console.error(err);
                patchState(store, {
                  cfd: [],
                  cfdLoading: false,
                  error: APP_ERROR_KEYS.SPRINTS_CFD,
                });
              },
            }),
          ),
        ),
      ),
    ),
  })),
);


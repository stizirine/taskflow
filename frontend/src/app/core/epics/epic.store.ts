import { computed, inject } from '@angular/core';
import { signalStore, withComputed, withMethods, withState, patchState } from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { tapResponse } from '@ngrx/operators';
import { pipe, switchMap, tap } from 'rxjs';

import { APP_ERROR_KEYS, type AppErrorKey } from '@core/errors/app-error-keys';
import { EpicService } from './epic.service';
import type { Epic, EpicCreate, EpicUpdate } from './epic.models';

export interface EpicState {
  epics: Epic[];
  loading: boolean;
  creating: boolean;
  error: AppErrorKey | null;
  currentProjectId: string | null;
}

const initialState: EpicState = {
  epics: [],
  loading: false,
  creating: false,
  error: null,
  currentProjectId: null,
};

export const EpicStore = signalStore(
  { providedIn: 'root' },
  withState<EpicState>(initialState),
  withComputed((store) => ({
    hasEpics: computed(() => store.epics().length > 0),
    isEmpty: computed(() => !store.loading() && store.epics().length === 0),
    epicsCount: computed(() => store.epics().length),
  })),
  withMethods((store, epicService = inject(EpicService)) => ({
    loadEpics: rxMethod<string>(
      pipe(
        tap((projectId) =>
          patchState(store, {
            loading: true,
            error: null,
            currentProjectId: projectId,
          }),
        ),
        switchMap((projectId) =>
          epicService.listByProject(projectId).pipe(
            tapResponse({
              next: (epics) =>
                patchState(store, {
                  epics,
                  loading: false,
                  error: null,
                }),
              error: (err) => {
                console.error(err);
                patchState(store, {
                  loading: false,
                  error: APP_ERROR_KEYS.EPICS_LOAD,
                });
              },
            }),
          ),
        ),
      ),
    ),

    createEpic: rxMethod<{ projectId: string; payload: EpicCreate }>(
      pipe(
        tap(() =>
          patchState(store, {
            creating: true,
            error: null,
          }),
        ),
        switchMap(({ projectId, payload }) =>
          epicService.create(projectId, payload).pipe(
            tapResponse({
              next: (epic) => {
                patchState(store, (s) => ({
                  epics: [...s.epics, epic],
                  creating: false,
                }));
              },
              error: (err) => {
                console.error(err);
                patchState(store, {
                  creating: false,
                  error: APP_ERROR_KEYS.EPICS_CREATE,
                });
              },
            }),
          ),
        ),
      ),
    ),

    updateEpic: rxMethod<{ epicId: string; payload: EpicUpdate }>(
      pipe(
        tap(() =>
          patchState(store, {
            error: null,
          }),
        ),
        switchMap(({ epicId, payload }) =>
          epicService.update(epicId, payload).pipe(
            tapResponse({
              next: (epic) => {
                patchState(store, (s) => ({
                  epics: s.epics.map((e) => (e.id === epic.id ? epic : e)),
                }));
              },
              error: (err) => {
                console.error(err);
                patchState(store, {
                  error: APP_ERROR_KEYS.EPICS_UPDATE,
                });
              },
            }),
          ),
        ),
      ),
    ),
  })),
);


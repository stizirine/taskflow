import { computed, inject } from '@angular/core';
import { signalStore, withComputed, withMethods, withState, patchState } from '@ngrx/signals';
import { withEntities, setAllEntities, upsertEntity } from '@ngrx/signals/entities';
import { tapResponse } from '@ngrx/operators';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { pipe, switchMap, tap } from 'rxjs';

import { APP_ERROR_KEYS, type AppErrorKey } from '@core/errors/app-error-keys';
import { ProjectService } from './project.service';
import type { Project, ProjectCreate, ProjectUpdate } from './project.models';

export interface ProjectState {
  loading: boolean;
  error: AppErrorKey | null;
  creating: boolean;
  updating: boolean;
}

const initialState: ProjectState = {
  loading: true,
  error: null,
  creating: false,
  updating: false,
};

export const ProjectStore = signalStore(
  { providedIn: 'root' },
  withEntities<Project>(),
  withState<ProjectState>(initialState),
  withComputed((store) => ({
    projects: computed(() => store.entities()),
    hasProjects: computed(() => store.entities().length > 0),
    isEmpty: computed(() => !store.loading() && store.entities().length === 0),
    projectsCount: computed(() => store.entities().length),
    activeProjects: computed(() => store.entities().filter((p) => !p.is_archived)),
    archivedProjects: computed(() => store.entities().filter((p) => p.is_archived)),
    activeCount: computed(() => store.entities().filter((p) => !p.is_archived).length),
    archivedCount: computed(() => store.entities().filter((p) => p.is_archived).length),
  })),
  withMethods((store, projectService = inject(ProjectService)) => ({
    loadProjectsEffect: rxMethod<void>(
      pipe(
        tap(() => patchState(store, { loading: true, error: null })),
        switchMap(() =>
          projectService.list().pipe(
            tapResponse({
              next: (projects) => {
                patchState(store, setAllEntities(projects));
                patchState(store, { loading: false, error: null });
              },
              error: (err) => {
                console.error(err);
                patchState(store, { loading: false, error: APP_ERROR_KEYS.PROJECTS_LOAD });
              },
            })
          )
        )
      )
    ),

    createProjectEffect: rxMethod<ProjectCreate>(
      pipe(
        tap(() => patchState(store, { creating: true })),
        switchMap((payload) => {
          const normalized = {
            ...payload,
            key: payload.key.trim().toUpperCase(),
          };
          return projectService.create(normalized).pipe(
            tapResponse({
              next: (project) => {
                patchState(store, upsertEntity(project));
                patchState(store, { creating: false });
              },
              error: () => patchState(store, { creating: false }),
            })
          );
        })
      )
    ),

    updateProjectEffect: rxMethod<{ projectId: string; payload: ProjectUpdate }>(
      pipe(
        tap(() => patchState(store, { updating: true, error: null })),
        switchMap(({ projectId, payload }) =>
          projectService.update(projectId, payload).pipe(
            tapResponse({
              next: (project) => {
                patchState(store, upsertEntity(project));
                patchState(store, { updating: false });
              },
              error: (err) => {
                console.error(err);
                patchState(store, { updating: false, error: APP_ERROR_KEYS.PROJECTS_UPDATE });
              },
            })
          )
        )
      )
    ),

    loadProjects(): void {
      this.loadProjectsEffect();
    },

    createProject(payload: ProjectCreate): void {
      this.createProjectEffect(payload);
    },

    updateProject(projectId: string, payload: ProjectUpdate): void {
      this.updateProjectEffect({ projectId, payload });
    },

    archiveProject(projectId: string): void {
      this.updateProject(projectId, { is_archived: true });
    },

    unarchiveProject(projectId: string): void {
      this.updateProject(projectId, { is_archived: false });
    },
  })),
);


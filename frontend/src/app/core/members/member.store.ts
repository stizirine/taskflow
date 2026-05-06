import { computed, inject } from '@angular/core';
import { signalStore, withComputed, withMethods, withState, patchState } from '@ngrx/signals';
import { withEntities, setAllEntities } from '@ngrx/signals/entities';
import { tapResponse } from '@ngrx/operators';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { pipe, switchMap, tap } from 'rxjs';

import { APP_ERROR_KEYS, type AppErrorKey } from '@core/errors/app-error-keys';
import { MemberService } from './member.service';
import type { Member } from './member.models';

export interface MemberState {
  loading: boolean;
  currentProjectId: string | null;
  error: AppErrorKey | null;
}

const initialState: MemberState = {
  loading: false,
  currentProjectId: null,
  error: null,
};

export const MemberStore = signalStore(
  { providedIn: 'root' },
  withEntities<Member>(),
  withState<MemberState>(initialState),
  withComputed((store) => ({
    members: computed(() => store.entities()),
    sortedMembers: computed(() =>
      [...store.entities()].sort((a, b) =>
        `${a.first_name} ${a.last_name}`.localeCompare(`${b.first_name} ${b.last_name}`)
      )
    ),
    hasMembers: computed(() => store.entities().length > 0),
    isEmpty: computed(() => !store.loading() && store.entities().length === 0),
    membersCount: computed(() => store.entities().length),
  })),
  withMethods((store, memberService = inject(MemberService)) => ({
    loadByProject: rxMethod<string>(
      pipe(
        tap((projectId) =>
          patchState(store, { loading: true, error: null, currentProjectId: projectId })
        ),
        switchMap((projectId) =>
          memberService.listByProject(projectId).pipe(
            tapResponse({
              next: (members) => {
                patchState(store, setAllEntities(members));
                patchState(store, { loading: false });
              },
              error: () =>
                patchState(store, { loading: false, error: APP_ERROR_KEYS.MEMBERS_LOAD }),
            })
          )
        )
      )
    ),

    reset: () => patchState(store, initialState),
  }))
);

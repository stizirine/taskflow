import { computed, inject } from '@angular/core';
import { signalStore, withComputed, withMethods, withState, patchState } from '@ngrx/signals';
import { withEntities, setAllEntities, upsertEntity } from '@ngrx/signals/entities';
import { tapResponse } from '@ngrx/operators';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { forkJoin, pipe, switchMap, tap } from 'rxjs';

import { APP_ERROR_KEYS, type AppErrorKey } from '@core/errors/app-error-keys';
import { TeamService } from './team.service';
import type { Team, TeamCreate, TeamMember } from './team.models';
import type { InvitationCreateRequest } from '@core/invitations/invitation.models';

export interface TeamState {
  loading: boolean;
  error: AppErrorKey | null;
  creating: boolean;
  selectedTeamId: string | null;
  teamMembers: TeamMember[];
  availableMembers: TeamMember[];
  loadingMembers: boolean;
  addingMember: boolean;
  lastActionError: AppErrorKey | null;
}

const initialState: TeamState = {
  loading: true,
  error: null,
  creating: false,
  selectedTeamId: null,
  teamMembers: [],
  availableMembers: [],
  loadingMembers: false,
  addingMember: false,
  lastActionError: null,
};

export const TeamStore = signalStore(
  { providedIn: 'root' },
  withEntities<Team>(),
  withState<TeamState>(initialState),
  withComputed((store) => ({
    teams: computed(() => store.entities()),
    hasTeams: computed(() => store.entities().length > 0),
    isEmpty: computed(() => !store.loading() && store.entities().length === 0),
    teamsCount: computed(() => store.entities().length),
    totalMembers: computed(() =>
      store.entities().reduce((acc, team) => acc + (team.members_count ?? 0), 0)
    ),
    selectedTeam: computed(() =>
      store.entities().find(t => t.id === store.selectedTeamId()) ?? null
    ),
    hasAvailableMembers: computed(() => store.availableMembers().length > 0),
    hasTeamMembers: computed(() => store.teamMembers().length > 0),
  })),
  withMethods((store, teamService = inject(TeamService)) => ({
    loadTeamsEffect: rxMethod<void>(
      pipe(
        tap(() => patchState(store, { loading: true, error: null })),
        switchMap(() =>
          teamService.list().pipe(
            tapResponse({
              next: (teams) => {
                patchState(store, setAllEntities(teams));
                patchState(store, { loading: false, error: null });
              },
              error: (err) => {
                console.error(err);
                patchState(store, { loading: false, error: APP_ERROR_KEYS.TEAMS_LOAD });
              },
            })
          )
        )
      )
    ),

    createTeamEffect: rxMethod<TeamCreate>(
      pipe(
        tap(() => patchState(store, { creating: true, lastActionError: null })),
        switchMap((payload) => {
          const normalized = {
            ...payload,
            name: payload.name.trim(),
          };
          return teamService.create(normalized).pipe(
            tapResponse({
              next: (team) => {
                patchState(store, upsertEntity(team));
                patchState(store, {
                  creating: false,
                  lastActionError: null,
                });
              },
              error: (err) => {
                console.error(err);
                patchState(store, {
                  creating: false,
                  lastActionError: APP_ERROR_KEYS.TEAMS_CREATE,
                });
              },
            })
          );
        })
      )
    ),

    selectTeamEffect: rxMethod<string>(
      pipe(
        tap((teamId) =>
          patchState(store, {
            selectedTeamId: teamId,
            teamMembers: [],
            availableMembers: [],
            loadingMembers: true,
            lastActionError: null,
          })
        ),
        switchMap((teamId) =>
          forkJoin({
            members: teamService.listMembers(teamId),
            availableMembers: teamService.listAvailableMembers(teamId),
          }).pipe(
            tapResponse({
              next: ({ members, availableMembers }) =>
                patchState(store, {
                  teamMembers: members,
                  availableMembers,
                  loadingMembers: false,
                }),
              error: (err) => {
                console.error(err);
                patchState(store, {
                  loadingMembers: false,
                  lastActionError: APP_ERROR_KEYS.TEAMS_LOAD_MEMBERS,
                });
              },
            })
          )
        )
      )
    ),

    clearSelectedTeam(): void {
      patchState(store, {
        selectedTeamId: null,
        teamMembers: [],
        availableMembers: [],
      });
    },

    loadTeams(): void {
      this.loadTeamsEffect();
    },

    createTeam(payload: TeamCreate): void {
      this.createTeamEffect(payload);
    },

    selectTeam(teamId: string): void {
      this.selectTeamEffect(teamId);
    },

    addMember(teamId: string, userId: string): void {
      this.addMemberEffect({ teamId, userId });
    },

    removeMember(teamId: string, userId: string): void {
      this.removeMemberEffect({ teamId, userId });
    },

    inviteMember(teamId: string, payload: InvitationCreateRequest): void {
      this.inviteMemberEffect({ teamId, payload });
    },

    addMemberEffect: rxMethod<{ teamId: string; userId: string }>(
      pipe(
        tap(() => patchState(store, { addingMember: true, lastActionError: null })),
        switchMap(({ teamId, userId }) =>
          teamService.addMember(teamId, { user_id: userId }).pipe(
            switchMap(() => teamService.listMembers(teamId).pipe(
              tapResponse({
                next: (members) => {
                  patchState(store, (s) => ({
                    addingMember: false,
                    teamMembers: members,
                    availableMembers: s.availableMembers.filter((m) => m.user_id !== userId),
                  }));
                  const team = store.entities().find((t) => t.id === teamId);
                  if (team) {
                    patchState(
                      store,
                      upsertEntity({
                        ...team,
                        members_count: (team.members_count ?? 0) + 1,
                      })
                    );
                  }
                },
                error: (err) => {
                  console.error(err);
                  patchState(store, {
                    addingMember: false,
                    lastActionError: APP_ERROR_KEYS.TEAMS_LOAD_MEMBERS,
                  });
                },
              })
            )),
            tapResponse({
              next: () => {},
              error: (err) => {
                console.error(err);
                patchState(store, {
                  addingMember: false,
                  lastActionError: APP_ERROR_KEYS.TEAMS_ADD_MEMBER,
                });
              },
            })
          )
        )
      )
    ),

    removeMemberEffect: rxMethod<{ teamId: string; userId: string }>(
      pipe(
        switchMap(({ teamId, userId }) => {
          const removedMember = store.teamMembers().find((m) => m.user_id === userId);
          return teamService.removeMember(teamId, userId).pipe(
            tapResponse({
              next: () => {
                patchState(store, (s) => ({
                  teamMembers: s.teamMembers.filter((m) => m.user_id !== userId),
                  availableMembers: removedMember
                    ? [...s.availableMembers, removedMember].sort((a, b) =>
                        `${a.first_name} ${a.last_name}`.localeCompare(`${b.first_name} ${b.last_name}`)
                      )
                    : s.availableMembers,
                }));
                const team = store.entities().find((t) => t.id === teamId);
                if (team) {
                  patchState(
                    store,
                    upsertEntity({
                      ...team,
                      members_count: Math.max(0, (team.members_count ?? 0) - 1),
                    })
                  );
                }
              },
              error: (err) => {
                console.error(err);
                patchState(store, { lastActionError: APP_ERROR_KEYS.TEAMS_REMOVE_MEMBER });
              },
            })
          );
        })
      )
    ),

    inviteMemberEffect: rxMethod<{ teamId: string; payload: InvitationCreateRequest }>(
      pipe(
        switchMap(({ teamId, payload }) =>
          teamService.inviteMember(teamId, payload).pipe(
            tapResponse({
              next: () => {},
              error: (err) => {
                console.error(err);
                patchState(store, { lastActionError: APP_ERROR_KEYS.TEAMS_INVITE });
              },
            })
          )
        )
      )
    ),
  })),
);


import { computed, inject } from '@angular/core';
import { signalStore, withComputed, withMethods, withState, patchState } from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { tapResponse } from '@ngrx/operators';
import { pipe, switchMap, tap } from 'rxjs';

import { APP_ERROR_KEYS, type AppErrorKey } from '@core/errors/app-error-keys';
import { CommentService } from './comment.service';
import type { Comment, CommentCreate } from './comment.models';

export interface CommentState {
  comments: Comment[];
  loading: boolean;
  creating: boolean;
  error: AppErrorKey | null;
  currentTicketId: string | null;
}

const initialState: CommentState = {
  comments: [],
  loading: false,
  creating: false,
  error: null,
  currentTicketId: null,
};

export const CommentStore = signalStore(
  { providedIn: 'root' },
  withState<CommentState>(initialState),
  withComputed((store) => ({
    hasComments: computed(() => store.comments().length > 0),
    isEmpty: computed(() => !store.loading() && store.comments().length === 0),
    commentsCount: computed(() => store.comments().length),
  })),
  withMethods((store, commentService = inject(CommentService)) => ({
    loadForTicket: rxMethod<string>(
      pipe(
        tap((ticketId) =>
          patchState(store, {
            loading: true,
            error: null,
            currentTicketId: ticketId,
          }),
        ),
        switchMap((ticketId) =>
          commentService.listByTicket(ticketId).pipe(
            tapResponse({
              next: (comments) =>
                patchState(store, {
                  comments,
                  loading: false,
                }),
              error: (err) => {
                console.error(err);
                patchState(store, {
                  loading: false,
                  error: APP_ERROR_KEYS.COMMENTS_LOAD,
                });
              },
            }),
          ),
        ),
      ),
    ),

    createForTicket: rxMethod<{ ticketId: string; payload: CommentCreate }>(
      pipe(
        tap(() =>
          patchState(store, {
            creating: true,
            error: null,
          }),
        ),
        switchMap(({ ticketId, payload }) =>
          commentService.create(ticketId, payload).pipe(
            tapResponse({
              next: (comment) => {
                patchState(store, (s) => ({
                  comments: [...s.comments, comment],
                  creating: false,
                }));
              },
              error: (err) => {
                console.error(err);
                patchState(store, {
                  creating: false,
                  error: APP_ERROR_KEYS.COMMENTS_CREATE,
                });
              },
            }),
          ),
        ),
      ),
    ),
  })),
);


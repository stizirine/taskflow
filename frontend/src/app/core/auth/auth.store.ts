import { computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { tapResponse } from '@ngrx/operators';
import { patchState, signalStore, withComputed, withMethods, withState } from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { catchError, firstValueFrom, map, of, pipe, switchMap, tap } from 'rxjs';

import { APP_ERROR_KEYS, type AppErrorKey } from '@core/errors/app-error-keys';
import { withEntities } from '@ngrx/signals/entities';
import type { LoginRequest, RegisterRequest, User } from './auth.models';
import { AuthService } from './auth.service';

const TOKEN_STORAGE_KEY = 'taskflow_access_token';
const REFRESH_TOKEN_STORAGE_KEY = 'taskflow_refresh_token';

function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

function getStoredRefreshToken(): string | null {
  return localStorage.getItem(REFRESH_TOKEN_STORAGE_KEY);
}

function storeTokens(accessToken: string, refreshToken: string): void {
  localStorage.setItem(TOKEN_STORAGE_KEY, accessToken);
  localStorage.setItem(REFRESH_TOKEN_STORAGE_KEY, refreshToken);
}

function clearStoredTokens(): void {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
  localStorage.removeItem(REFRESH_TOKEN_STORAGE_KEY);
}

interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  loading: boolean;
  initialized: boolean;
  error: AppErrorKey | null;
  tokenExpiresAt: number | null;
  rememberMe: boolean;
}

const initialState: AuthState = {
  user: null,
  accessToken: getStoredToken(),
  refreshToken: getStoredRefreshToken(),
  loading: false,
  initialized: false,
  error: null,
  tokenExpiresAt: null,
  rememberMe: true,
};

function decodeJwt(token: string): { exp?: number } | null {
  try {
    const [, payload] = token.split('.');
    if (!payload) return null;
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
    const padding = (4 - (base64.length % 4)) % 4;
    const paddedBase64 = `${base64}${'='.repeat(padding)}`;
    const decoded = atob(paddedBase64);
    // atob returns binary string; here payload is standard base64 JSON
    return JSON.parse(decoded);
  } catch {
    return null;
  }
}

export const AuthStore = signalStore(
  { providedIn: 'root' },
  withEntities<User>(),
  withState<AuthState>(initialState),
  withComputed((store) => ({
    isAuthenticated: computed(() => !!store.accessToken() && !!store.user()),
    isAdmin: computed(() => store.user()?.is_app_admin === true),
    isInitialized: computed(() => store.initialized()),
    currentUserId: computed(() => store.user()?.id ?? null),
    userRole: computed(() => (store.user()?.is_app_admin ? 'admin' : 'user')),
    userName: computed(() => {
      const user = store.user();
      if (!user) return null;
      return `${user.first_name} ${user.last_name}`.trim() || user.email;
    }),
    userEmail: computed(() => store.user()?.email ?? null),
    hasRefreshToken: computed(() => !!store.refreshToken()),
  })),
  withMethods((store, authService = inject(AuthService), router = inject(Router)) => {
    let refreshTimeoutId: any | null = null;

    const scheduleTokenRefresh = () => {
      if (refreshTimeoutId) {
        clearTimeout(refreshTimeoutId);
        refreshTimeoutId = null;
      }
      const accessToken = store.accessToken();
      const expiresAt = store.tokenExpiresAt();
      if (!accessToken || !expiresAt) {
        return;
      }
      const now = Date.now();
      const refreshInMs = expiresAt - now - 60_000; // refresh 1min before expiry
      if (refreshInMs <= 0) {
        // token déjà presque expiré, tenter un refresh immédiat
        void methods.refreshTokens();
        return;
      }
      refreshTimeoutId = setTimeout(() => {
        void methods.refreshTokens();
      }, refreshInMs);
    };

    const methods = {
    initialize(): Promise<void> {
      const token = store.accessToken();
      if (!token) {
        patchState(store, { initialized: true });
        return Promise.resolve();
      }
      return firstValueFrom(
        authService.me().pipe(
          map((user) => {
            const decoded = decodeJwt(store.accessToken() ?? '');
            const expiresAt = decoded?.exp !== undefined ? decoded.exp * 1000 : null;
            patchState(store, { user, tokenExpiresAt: expiresAt, initialized: true });
            scheduleTokenRefresh();
            return void 0;
          }),
          catchError(() => {
            clearStoredTokens();
            patchState(store, {
              user: null,
              accessToken: null,
              refreshToken: null,
              tokenExpiresAt: null,
              initialized: true,
            });
            return of(void 0);
          })
        )
      );
    },

    login: rxMethod<LoginRequest & { rememberMe?: boolean }>(
      pipe(
        tap(() =>
          patchState(store, {
            loading: true,
            error: null
          })
        ),
        switchMap((payload) =>
          authService.login(payload).pipe(
            tap((tokens) => {
              const decoded = decodeJwt(tokens.access_token);
              const expiresAt =
                decoded?.exp !== undefined ? decoded.exp * 1000 : null;
              if (payload.rememberMe) {
                storeTokens(tokens.access_token, tokens.refresh_token);
              }
              patchState(store, {
                accessToken: tokens.access_token,
                refreshToken: tokens.refresh_token,
                tokenExpiresAt: expiresAt,
                rememberMe: !!payload.rememberMe,
              });
              scheduleTokenRefresh();
            }),
            switchMap(() =>
              authService.me().pipe(map((user) => ({ user })))
            ),
            tapResponse({
              next: ({ user }) => {
                patchState(store, {
                  user,
                  loading: false,
                  error: null
                });
                void router.navigate(['/app']);
              },
              error: () => {
                clearStoredTokens();
                patchState(store, {
                  user: null,
                  accessToken: null,
                  refreshToken: null,
                  tokenExpiresAt: null,
                  loading: false,
                  error: APP_ERROR_KEYS.AUTH_LOGIN_FAILED,
                });
              }
            })
          )
        )
      )
    ),

    registerEffect: rxMethod<RegisterRequest>(
      pipe(
        tap(() =>
          patchState(store, {
            loading: true,
            error: null,
          })
        ),
        switchMap((payload) =>
          authService.register(payload).pipe(
            tap((tokens) => {
              const decoded = decodeJwt(tokens.access_token);
              const expiresAt = decoded?.exp !== undefined ? decoded.exp * 1000 : null;
              storeTokens(tokens.access_token, tokens.refresh_token);
              patchState(store, {
                accessToken: tokens.access_token,
                refreshToken: tokens.refresh_token,
                tokenExpiresAt: expiresAt,
                rememberMe: true,
              });
              scheduleTokenRefresh();
            }),
            switchMap(() => authService.me().pipe(map((user) => ({ user })))),
            tapResponse({
              next: ({ user }) => {
                patchState(store, {
                  user,
                  loading: false,
                  error: null
                });
                void router.navigate(['/app']);
              },
              error: () => {
                clearStoredTokens();
                patchState(store, {
                  user: null,
                  accessToken: null,
                  refreshToken: null,
                  tokenExpiresAt: null,
                  loading: false,
                  error: APP_ERROR_KEYS.AUTH_REGISTER_FAILED,
                });
              }
            })
          )
        )
      )
    ),

    register(payload: RegisterRequest): void {
      this.registerEffect(payload);
    },

    logout(): void {
      clearStoredTokens();
      if (refreshTimeoutId) {
        clearTimeout(refreshTimeoutId);
        refreshTimeoutId = null;
      }
      patchState(store, {
        user: null,
        accessToken: null,
        refreshToken: null,
        tokenExpiresAt: null,
        loading: false,
        initialized: true,
        error: null,
      });
      void router.navigate(['/account/login']);
    },

    refreshTokens(): Promise<boolean> {
      const refreshToken = store.refreshToken();
      if (!refreshToken) {
        return Promise.resolve(false);
      }
      return firstValueFrom(
        authService.refresh(refreshToken).pipe(
          map((tokens) => {
            const decoded = decodeJwt(tokens.access_token);
            const expiresAt = decoded?.exp !== undefined ? decoded.exp * 1000 : null;
            if (store.rememberMe()) {
              storeTokens(tokens.access_token, tokens.refresh_token);
            }
            patchState(store, {
              accessToken: tokens.access_token,
              refreshToken: tokens.refresh_token,
              tokenExpiresAt: expiresAt,
            });
            scheduleTokenRefresh();
            return true;
          }),
          catchError(() => {
            clearStoredTokens();
            if (refreshTimeoutId) {
              clearTimeout(refreshTimeoutId);
              refreshTimeoutId = null;
            }
            patchState(store, {
              user: null,
              accessToken: null,
              refreshToken: null,
              tokenExpiresAt: null,
            });
            void router.navigate(['/account/login']);
            return of(false);
          })
        )
      );
    },
  };

    return methods;
  })
);


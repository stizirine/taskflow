import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '@env/environment';
import { LoginRequest, RegisterRequest, TokenResponseDto, User } from './auth.models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/auth`;

  login(payload: LoginRequest): Observable<TokenResponseDto> {
    return this.http.post<TokenResponseDto>(`${this.baseUrl}/login`, payload);
  }

  register(payload: RegisterRequest): Observable<TokenResponseDto> {
    return this.http.post<TokenResponseDto>(`${this.baseUrl}/register`, payload);
  }

  me(): Observable<User> {
    return this.http.get<User>(`${this.baseUrl}/me`);
  }

  refresh(refreshToken: string): Observable<TokenResponseDto> {
    return this.http.post<TokenResponseDto>(`${this.baseUrl}/refresh`, {
      refresh_token: refreshToken,
    });
  }
}


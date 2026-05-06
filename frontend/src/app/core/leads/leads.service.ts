import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '@env/environment';

export interface LeadCreateDto {
  full_name: string;
  company: string;
  email: string;
  message: string;
}

export interface LeadResponseDto {
  id: string;
}

@Injectable({ providedIn: 'root' })
export class LeadsService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/leads`;

  create(payload: LeadCreateDto): Observable<LeadResponseDto> {
    return this.http.post<LeadResponseDto>(this.baseUrl, payload);
  }
}

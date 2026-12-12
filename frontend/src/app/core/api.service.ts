import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { ApiEnvelope, Paginated } from './models';

type Params = Record<string, string | number | boolean | null | undefined>;

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly base = '/api';

  private params(values?: Params): HttpParams {
    let params = new HttpParams();
    for (const [key, value] of Object.entries(values ?? {})) {
      if (value !== undefined && value !== null && value !== '') {
        params = params.set(key, String(value));
      }
    }
    return params;
  }

  get<T>(path: string, values?: Params): Observable<T> {
    return this.http
      .get<ApiEnvelope<T>>(`${this.base}${path}`, { params: this.params(values) })
      .pipe(map((response) => response.data));
  }

  list<T>(path: string, values?: Params): Observable<Paginated<T>> {
    return this.get<Paginated<T>>(path, values);
  }

  post<T>(path: string, body: unknown): Observable<T> {
    return this.http
      .post<ApiEnvelope<T>>(`${this.base}${path}`, body)
      .pipe(map((response) => response.data));
  }

  put<T>(path: string, body: unknown): Observable<T> {
    return this.http
      .put<ApiEnvelope<T>>(`${this.base}${path}`, body)
      .pipe(map((response) => response.data));
  }

  delete<T>(path: string): Observable<T> {
    return this.http
      .delete<ApiEnvelope<T>>(`${this.base}${path}`)
      .pipe(map((response) => response.data));
  }

  upload<T>(path: string, formData: FormData): Observable<T> {
    return this.http
      .post<ApiEnvelope<T>>(`${this.base}${path}`, formData)
      .pipe(map((response) => response.data));
  }
}

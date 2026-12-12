import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiEnvelope, CitizenReport, GuideReply, RecommendationResult } from './models';

@Injectable({ providedIn: 'root' })
export class GuideService {
  private readonly http = inject(HttpClient);

  chat(message: string, sessionId?: string, language: 'es' | 'en' = 'es'): Observable<GuideReply> {
    return this.http
      .post<ApiEnvelope<GuideReply>>('/api/guide/chat', { message, sessionId, language })
      .pipe(mapData());
  }

  recommendations(interests: string, minutes = 90): Observable<RecommendationResult> {
    return this.http
      .get<ApiEnvelope<RecommendationResult>>('/api/recommendations', {
        params: { interests, minutes }
      })
      .pipe(mapData());
  }

  report(payload: Partial<CitizenReport>): Observable<CitizenReport> {
    return this.http
      .post<ApiEnvelope<CitizenReport>>('/api/reports', payload)
      .pipe(mapData());
  }
}

function mapData<T>() {
  return (source: Observable<ApiEnvelope<T>>) =>
    new Observable<T>((subscriber) =>
      source.subscribe({
        next: (response) => subscriber.next(response.data),
        error: (error) => subscriber.error(error),
        complete: () => subscriber.complete()
      })
    );
}

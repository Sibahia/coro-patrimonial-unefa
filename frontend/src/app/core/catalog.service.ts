import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import {
  CitizenReport,
  HeritageHouse,
  Paginated,
  PointOfInterest,
  RecommendationResult,
  TourRoute,
  User
} from './models';

export interface ListQuery {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  theme?: string;
  heritageLevel?: string;
  publicationStatus?: string;
  reportStatus?: string;
  featured?: boolean;
  includeDeleted?: boolean;
  [key: string]: string | number | boolean | undefined;
}

@Injectable({ providedIn: 'root' })
export class CatalogService {
  private readonly api = inject(ApiService);

  points(query: ListQuery = {}): Observable<Paginated<PointOfInterest>> {
    return this.api.list<PointOfInterest>('/points-of-interest', { limit: 60, ...query });
  }

  point(idOrSlug: string): Observable<PointOfInterest> {
    return this.api.get<PointOfInterest>(`/points-of-interest/${idOrSlug}`);
  }

  createPoint(payload: Record<string, unknown>): Observable<PointOfInterest> {
    return this.api.post<PointOfInterest>('/points-of-interest', payload);
  }

  updatePoint(id: string, payload: Record<string, unknown>): Observable<PointOfInterest> {
    return this.api.put<PointOfInterest>(`/points-of-interest/${id}`, payload);
  }

  deletePoint(id: string): Observable<{ id: string; deleted: boolean }> {
    return this.api.delete(`/points-of-interest/${id}`);
  }

  restorePoint(id: string): Observable<PointOfInterest> {
    return this.api.post<PointOfInterest>(`/points-of-interest/${id}/restore`, {});
  }

  houses(query: ListQuery = {}): Observable<Paginated<HeritageHouse>> {
    return this.api.list<HeritageHouse>('/heritage-houses', { limit: 60, ...query });
  }

  house(idOrSlug: string): Observable<HeritageHouse> {
    return this.api.get<HeritageHouse>(`/heritage-houses/${idOrSlug}`);
  }

  createHouse(payload: Record<string, unknown>): Observable<HeritageHouse> {
    return this.api.post<HeritageHouse>('/heritage-houses', payload);
  }

  updateHouse(id: string, payload: Record<string, unknown>): Observable<HeritageHouse> {
    return this.api.put<HeritageHouse>(`/heritage-houses/${id}`, payload);
  }

  deleteHouse(id: string): Observable<{ id: string; deleted: boolean }> {
    return this.api.delete(`/heritage-houses/${id}`);
  }

  restoreHouse(id: string): Observable<HeritageHouse> {
    return this.api.post<HeritageHouse>(`/heritage-houses/${id}/restore`, {});
  }

  routes(query: ListQuery = {}): Observable<Paginated<TourRoute>> {
    return this.api.list<TourRoute>('/tour-routes', { limit: 40, ...query });
  }

  route(idOrSlug: string): Observable<TourRoute> {
    return this.api.get<TourRoute>(`/tour-routes/${idOrSlug}`);
  }

  createRoute(payload: Record<string, unknown>): Observable<TourRoute> {
    return this.api.post<TourRoute>('/tour-routes', payload);
  }

  updateRoute(id: string, payload: Record<string, unknown>): Observable<TourRoute> {
    return this.api.put<TourRoute>(`/tour-routes/${id}`, payload);
  }

  deleteRoute(id: string): Observable<{ id: string; deleted: boolean }> {
    return this.api.delete(`/tour-routes/${id}`);
  }

  restoreRoute(id: string): Observable<TourRoute> {
    return this.api.post<TourRoute>(`/tour-routes/${id}/restore`, {});
  }

  recommendationsQuery(interests: string, minutes: number, category?: string): Observable<RecommendationResult> {
    return this.api.get<RecommendationResult>('/recommendations', {
      interests,
      minutes,
      category,
      limit: 6
    });
  }

  reports(query: ListQuery = {}): Observable<Paginated<CitizenReport>> {    return this.api.list<CitizenReport>('/reports', { limit: 50, ...query });
  }

  report(id: string): Observable<CitizenReport> {
    return this.api.get<CitizenReport>(`/reports/${id}`);
  }

  createReport(payload: Partial<CitizenReport>): Observable<CitizenReport> {
    return this.api.post<CitizenReport>('/reports', payload);
  }

  updateReport(id: string, payload: Partial<CitizenReport>): Observable<CitizenReport> {
    return this.api.put<CitizenReport>(`/reports/${id}`, payload);
  }

  deleteReport(id: string): Observable<{ id: string; deleted: boolean }> {
    return this.api.delete(`/reports/${id}`);
  }

  users(query: ListQuery = {}): Observable<Paginated<User>> {
    return this.api.list<User>('/users', { limit: 50, ...query });
  }

  createUser(payload: {
    name: string;
    email: string;
    password: string;
    role: string;
  }): Observable<User> {
    return this.api.post<User>('/users', payload);
  }

  updateUser(id: string, payload: Partial<User> & { password?: string }): Observable<User> {
    return this.api.put<User>(`/users/${id}`, payload);
  }

  deleteUser(id: string): Observable<{ id: string; deleted: boolean }> {
    return this.api.delete(`/users/${id}`);
  }

  restoreUser(id: string): Observable<User> {
    return this.api.put<User>(`/users/${id}`, { status: true });
  }
}

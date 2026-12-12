import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { ApiService } from './api.service';
import { User } from './models';
import { TOKEN_KEY } from './auth.interceptor';

interface LoginResponse {
  accessToken: string;
  user: User;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly api = inject(ApiService);
  private readonly tokenSignal = signal<string | null>(localStorage.getItem(TOKEN_KEY));
  private readonly userSignal = signal<User | null>(null);

  readonly token = this.tokenSignal.asReadonly();
  readonly user = this.userSignal.asReadonly();
  readonly isLoggedIn = computed(() => Boolean(this.tokenSignal()));
  readonly role = computed(() => this.userSignal()?.role ?? null);
  readonly isAdmin = computed(() => this.role() === 'admin');
  readonly isEditor = computed(() => this.role() === 'admin' || this.role() === 'editor');

  login(email: string, password: string): Observable<LoginResponse> {
    return this.api.post<LoginResponse>('/auth/login', { email, password }).pipe(
      tap((response) => {
        localStorage.setItem(TOKEN_KEY, response.accessToken);
        this.tokenSignal.set(response.accessToken);
        this.userSignal.set(response.user);
      })
    );
  }

  loadMe(): void {
    if (!this.tokenSignal()) return;
    this.api.get<User>('/auth/me').subscribe({
      next: (user) => this.userSignal.set(user),
      error: () => this.clear()
    });
  }

  logout(): void {
    this.api.post('/auth/logout', {}).subscribe({
      next: () => this.clear(),
      error: () => this.clear()
    });
  }

  clear(): void {
    localStorage.removeItem(TOKEN_KEY);
    this.tokenSignal.set(null);
    this.userSignal.set(null);
  }
}

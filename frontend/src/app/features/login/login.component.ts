import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { ToastService } from '../../core/toast.service';
import { readableError } from '../../core/error';

@Component({
  selector: 'app-login',
  imports: [FormsModule, RouterLink],
  templateUrl: './login.component.html'
})
export class LoginComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  readonly email = signal('');
  readonly password = signal('');
  readonly showPassword = signal(false);
  readonly loading = signal(false);
  readonly error = signal('');

  ngOnInit(): void {
    if (this.auth.isLoggedIn()) {
      this.router.navigateByUrl(this.auth.isEditor() ? '/admin' : '/');
    }
  }

  submit(event: Event): void {
    event.preventDefault();
    if (!this.email().trim() || !this.password()) {
      this.error.set('Escribe tu correo y contraseña para continuar.');
      return;
    }

    this.loading.set(true);
    this.error.set('');
    this.auth.login(this.email().trim().toLowerCase(), this.password()).subscribe({
      next: (response) => {
        this.loading.set(false);
        this.toast.success(`Bienvenido, ${response.user.name.split(' ')[0]}.`);
        this.router.navigateByUrl(response.user.role === 'viewer' ? '/' : '/admin');
      },
      error: (error) => {
        this.loading.set(false);
        this.error.set(readableError(error));
      }
    });
  }

  useDemo(role: 'admin' | 'editor' | 'viewer'): void {
    this.email.set(`${role}@prj16.local`);
    this.password.set('Prj16Coro2026!');
  }
}

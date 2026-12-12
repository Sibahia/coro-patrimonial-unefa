import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CatalogService } from '../../core/catalog.service';
import { AuthService } from '../../core/auth.service';
import { ToastService } from '../../core/toast.service';
import { readableError } from '../../core/error';
import { User } from '../../core/models';

@Component({
  selector: 'app-admin-users',
  imports: [FormsModule],
  templateUrl: './admin-users.component.html'
})
export class AdminUsersComponent implements OnInit {
  private readonly catalog = inject(CatalogService);
  private readonly toast = inject(ToastService);
  readonly auth = inject(AuthService);

  readonly users = signal<User[]>([]);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly formOpen = signal(false);
  readonly search = signal('');

  form = { name: '', email: '', password: '', role: 'editor' };

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.catalog.users({ limit: 100, search: this.search().trim() || undefined }).subscribe({
      next: (result) => {
        this.users.set(result.items);
        this.loading.set(false);
      },
      error: (error) => {
        this.loading.set(false);
        this.toast.error(readableError(error));
      }
    });
  }

  openForm(): void {
    this.form = { name: '', email: '', password: '', role: 'editor' };
    this.formOpen.set(true);
  }

  closeForm(): void {
    this.formOpen.set(false);
  }

  create(): void {
    if (!this.form.name.trim() || !this.form.email.trim() || this.form.password.length < 8) {
      this.toast.error('Completa nombre, email y una contraseña de al menos 8 caracteres.');
      return;
    }

    this.saving.set(true);
    this.catalog
      .createUser({
        name: this.form.name.trim(),
        email: this.form.email.trim().toLowerCase(),
        password: this.form.password,
        role: this.form.role
      })
      .subscribe({
        next: (user) => {
          this.saving.set(false);
          this.users.update((items) => [user, ...items]);
          this.formOpen.set(false);
          this.toast.success('Usuario creado correctamente.');
        },
        error: (error) => {
          this.saving.set(false);
          this.toast.error(readableError(error));
        }
      });
  }

  changeRole(user: User, role: string): void {
    this.catalog.updateUser(user.id, { role: role as User['role'] }).subscribe({
      next: (updated) => {
        this.users.update((items) => items.map((item) => (item.id === updated.id ? { ...item, role: updated.role } : item)));
        this.toast.success('Rol actualizado.');
      },
      error: (error) => this.toast.error(readableError(error))
    });
  }

  toggleStatus(user: User): void {
    if (user.id === this.auth.user()?.id) {
      this.toast.error('No puedes desactivar tu propia cuenta.');
      return;
    }

    const done = {
      next: () => {
        this.users.update((items) =>
          items.map((item) => (item.id === user.id ? { ...item, status: !item.status } : item))
        );
        this.toast.success(user.status ? 'Usuario desactivado.' : 'Usuario reactivado.');
      },
      error: (error: unknown) => this.toast.error(readableError(error))
    };

    if (user.status) {
      this.catalog.deleteUser(user.id).subscribe(done);
    } else {
      this.catalog.restoreUser(user.id).subscribe(done);
    }
  }

  roleLabel(role: string): string {
    if (role === 'admin') return 'Administrador';
    if (role === 'editor') return 'Editor';
    return 'Visitante';
  }
}

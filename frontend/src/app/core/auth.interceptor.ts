import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, throwError } from 'rxjs';
import { HttpClient } from '@angular/common/http';

const TOKEN_KEY = 'prj16_access_token';

function isAuthEndpoint(url: string): boolean {
  return url.includes('/api/auth/login') || url.includes('/api/auth/refresh');
}

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const token = localStorage.getItem(TOKEN_KEY);
  const authorized = token
    ? request.clone({ setHeaders: { Authorization: `Bearer ${token}` }, withCredentials: true })
    : request.clone({ withCredentials: true });

  return next(authorized).pipe(
    catchError((error: unknown) => {
      if (
        error instanceof HttpErrorResponse &&
        error.status === 401 &&
        !isAuthEndpoint(request.url)
      ) {
        return inject(HttpClient)
          .post<{ ok: boolean; data: { accessToken: string } }>(
            '/api/auth/refresh',
            {},
            { withCredentials: true }
          )
          .pipe(
            switchMap((response) => {
              localStorage.setItem(TOKEN_KEY, response.data.accessToken);
              return next(
                request.clone({
                  setHeaders: { Authorization: `Bearer ${response.data.accessToken}` },
                  withCredentials: true
                })
              );
            }),
            catchError(() => {
              localStorage.removeItem(TOKEN_KEY);
              return throwError(() => error);
            })
          );
      }
      return throwError(() => error);
    })
  );
};

export { TOKEN_KEY };

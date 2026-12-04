import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';

import { tap } from 'rxjs';

import { AccountService, StateStorageService } from 'app/core/auth';
import { LoginService } from 'app/login/login.service';

// The 401s of the requests in parallel come before the login is reached: the first one leaves for it.
let loginNavigation: Promise<boolean> | undefined;

export const authExpiredInterceptor: HttpInterceptorFn = (req, next) => {
  const loginService = inject(LoginService);
  const accountService = inject(AccountService);
  const stateStorageService = inject(StateStorageService);
  const router = inject(Router);

  return next(req).pipe(
    tap({
      error(err: HttpErrorResponse) {
        if (err.status === 401 && err.url && !err.url.includes('api/account')) {
          if (loginNavigation) {
            return;
          }
          stateStorageService.storeUrl(router.routerState.snapshot.url);
          // Only a session that was authenticated has expired.
          const sessionExpired = accountService.isAuthenticated();
          loginService.logout();
          loginNavigation = router.navigate(['/login'], { state: { sessionExpired } }).finally(() => {
            loginNavigation = undefined;
          });
        }
      },
    }),
  );
};

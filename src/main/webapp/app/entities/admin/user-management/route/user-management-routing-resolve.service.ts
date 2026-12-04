import { HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, Router } from '@angular/router';

import { EMPTY, Observable, catchError, of } from 'rxjs';

import { UserManagementService } from '../service/user-management.service';
import { IUserManagement } from '../user-management.model';

const userManagementResolve = (route: ActivatedRouteSnapshot): Observable<null | IUserManagement> => {
  const { login } = route.params;
  if (login) {
    const router = inject(Router);
    const service = inject(UserManagementService);
    return service.find(login).pipe(
      catchError((error: HttpErrorResponse) => {
        if (error.status === 404) {
          void router.navigate(['404']);
        } else {
          void router.navigate(['error']);
        }
        return EMPTY;
      }),
    );
  }

  return of(null);
};

export default userManagementResolve;

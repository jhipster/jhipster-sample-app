import { HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, Router } from '@angular/router';

import { EMPTY, Observable, catchError, of } from 'rxjs';

import { ILabel } from '../label.model';
import { LabelService } from '../service/label.service';

const labelResolve = (route: ActivatedRouteSnapshot): Observable<null | ILabel> => {
  const { id } = route.params;
  if (id) {
    const router = inject(Router);
    const service = inject(LabelService);
    return service.find(id).pipe(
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

export default labelResolve;

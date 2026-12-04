import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Service, inject, signal } from '@angular/core';
import { Router } from '@angular/router';

import { TranslateService } from '@ngx-translate/core';
import { Observable, catchError, of, shareReplay, tap, throwError } from 'rxjs';

import { serverApiUrl } from 'app/config';

import { Account } from './account.model';
import { StateStorageService } from './state-storage.service';

@Service()
export class AccountService {
  private readonly userIdentity = signal<Account | null>(null);
  // eslint-disable-next-line @typescript-eslint/member-ordering
  readonly account = this.userIdentity.asReadonly();
  private accountCache$?: Observable<Account | null> | null;

  private readonly translateService = inject(TranslateService);
  private readonly http = inject(HttpClient);
  private readonly stateStorageService = inject(StateStorageService);
  private readonly router = inject(Router);

  save(account: Account): Observable<{}> {
    return this.http.post(`${serverApiUrl}api/account`, account);
  }

  authenticate(identity: Account | null): void {
    this.userIdentity.set(identity);
    if (!identity) {
      // Signed out, there is no account until a sign in fetches it.
      this.accountCache$ = of(null);
    }
  }

  hasAnyAuthority(authorities: string[] | string): boolean {
    const userIdentity = this.userIdentity();
    if (!userIdentity) {
      return false;
    }
    if (!Array.isArray(authorities)) {
      authorities = [authorities];
    }
    return userIdentity.authorities.some((authority: string) => authorities.includes(authority));
  }

  identity(force?: boolean): Observable<Account | null> {
    if (!this.accountCache$ || force) {
      this.accountCache$ = this.fetch().pipe(
        // Without a session there is no account, and no reason to fetch it again.
        catchError((error: unknown) => (error instanceof HttpErrorResponse && error.status === 401 ? of(null) : throwError(() => error))),
        tap((account: Account | null) => {
          if (!account) {
            return;
          }
          this.authenticate(account);

          // After retrieve the account info, the language will be changed to
          // the user's preferred language configured in the account setting
          // unless user have chosen another language in the current session
          if (account.langKey && !this.stateStorageService.getLocale()) {
            this.translateService.use(account.langKey);
          }

          this.navigateToStoredUrl();
        }),
        shareReplay(),
      );
    }
    return this.accountCache$.pipe(catchError(() => of(null)));
  }

  isAuthenticated(): boolean {
    return this.userIdentity() !== null;
  }

  private fetch(): Observable<Account> {
    return this.http.get<Account>(`${serverApiUrl}api/account`);
  }

  private navigateToStoredUrl(): void {
    // previousState can be set in the authExpiredInterceptor and in the userRouteAccessService
    // if login is successful, go to stored previousState and clear previousState
    const previousUrl = this.stateStorageService.getUrl();
    if (previousUrl) {
      this.stateStorageService.clearUrl();
      void this.router.navigateByUrl(previousUrl);
    }
  }
}

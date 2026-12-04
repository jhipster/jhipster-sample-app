import { beforeEach, describe, expect, it, vi } from 'vitest';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';

import { AccountService } from 'app/core/auth';
import { LoginService } from 'app/login/login.service';

import { authExpiredInterceptor } from './auth-expired.interceptor';

describe('authExpiredInterceptor', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;
  let navigate: ReturnType<typeof vi.spyOn>;
  const isAuthenticated = vi.fn();

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authExpiredInterceptor])),
        provideHttpClientTesting(),
        { provide: AccountService, useValue: { isAuthenticated } },
        { provide: LoginService, useValue: { logout: vi.fn() } },
      ],
    });
    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
    navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
  });

  const unauthorized = (): void => {
    http.get('api/foos').subscribe({ error: () => undefined });
    httpMock.expectOne('api/foos').flush(null, { status: 401, statusText: 'Unauthorized' });
  };

  it('should tell the login that the session expired', () => {
    isAuthenticated.mockReturnValue(true);
    unauthorized();

    expect(TestBed.inject(LoginService).logout).toHaveBeenCalled();
    expect(navigate).toHaveBeenCalledWith(['/login'], { state: { sessionExpired: true } });
  });

  it('should not tell that a session expired without one', () => {
    isAuthenticated.mockReturnValue(false);
    unauthorized();

    expect(navigate).toHaveBeenCalledWith(['/login'], { state: { sessionExpired: false } });
  });

  it('should keep the expired session of a first 401 for the 401s of the requests in parallel', async () => {
    // The first 401 signs the user out before the others come back.
    isAuthenticated.mockReturnValueOnce(true).mockReturnValue(false);
    let settle: (navigated: boolean) => void = () => undefined;
    navigate.mockReturnValueOnce(new Promise<boolean>(resolve => (settle = resolve)));

    unauthorized();
    unauthorized();

    expect(TestBed.inject(LoginService).logout).toHaveBeenCalledTimes(1);
    expect(navigate).toHaveBeenCalledTimes(1);
    expect(navigate).toHaveBeenCalledWith(['/login'], { state: { sessionExpired: true } });

    // Once the navigation to the login settles, a new 401 leaves for the login again.
    settle(true);
    await new Promise(resolve => setTimeout(resolve));
    unauthorized();

    expect(navigate).toHaveBeenCalledTimes(2);
  });
});

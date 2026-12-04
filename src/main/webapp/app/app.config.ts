import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { ApplicationConfig, LOCALE_ID, inject } from '@angular/core';
import { provideSignalFormsConfig } from '@angular/forms/signals';
import {
  NavigationError,
  Router,
  RouterFeatures,
  TitleStrategy,
  provideRouter,
  withComponentInputBinding,
  withDebugTracing,
  withNavigationErrorHandler,
} from '@angular/router';
import { provideServiceWorker } from '@angular/service-worker';

import { NgbDateAdapter } from '@ng-bootstrap/ng-bootstrap/datepicker';
import { environment } from 'environments/environment';

import { authExpiredInterceptor } from 'app/core/interceptor/auth-expired.interceptor';
import { authInterceptor } from 'app/core/interceptor/auth.interceptor';
import { errorHandlerInterceptor } from 'app/core/interceptor/error-handler.interceptor';
import { languageInterceptor } from 'app/core/interceptor/language.interceptor';
import { notificationInterceptor } from 'app/core/interceptor/notification.interceptor';

import './config/dayjs';
import { provideTranslation } from 'app/shared/language';

import { AppPageTitleStrategy } from './app-page-title-strategy';
import routes from './app.routes';
import { NgbDateDayjsAdapter } from './config/datepicker-adapter';

const routerFeatures: RouterFeatures[] = [
  withComponentInputBinding(),
  withNavigationErrorHandler((e: NavigationError) => {
    const router = inject(Router);
    if (e.error.status === 403) {
      void router.navigate(['/accessdenied']);
    } else if (e.error.status === 404) {
      void router.navigate(['/404']);
    } else if (e.error.status === 401) {
      void router.navigate(['/login']);
    } else {
      void router.navigate(['/error']);
    }
  }),
];
if (environment.DEBUG_INFO_ENABLED) {
  routerFeatures.push(withDebugTracing());
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideTranslation(),
    // The validation classes of Bootstrap, the ones the clients have in common: a field is marked once touched or changed.
    provideSignalFormsConfig({
      classes: {
        'is-invalid': ({ state }) => (state().touched() || state().dirty()) && state().invalid(),
        'is-valid': ({ state }) => (state().touched() || state().dirty()) && state().valid(),
        'is-touched': ({ state }) => state().touched(),
      },
    }),
    provideRouter(routes, ...routerFeatures),
    // Set this to true to enable service worker (PWA)
    provideServiceWorker('ngsw-worker.js', { enabled: false }),
    provideHttpClient(
      withInterceptors([languageInterceptor, authInterceptor, authExpiredInterceptor, errorHandlerInterceptor, notificationInterceptor]),
    ),
    { provide: LOCALE_ID, useValue: 'en' },
    { provide: NgbDateAdapter, useClass: NgbDateDayjsAdapter },
    { provide: TitleStrategy, useClass: AppPageTitleStrategy },
  ],
};

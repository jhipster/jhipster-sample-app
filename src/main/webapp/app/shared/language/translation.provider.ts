import { EnvironmentProviders, Provider, inject, provideAppInitializer } from '@angular/core';

import { MissingTranslationHandler, TranslateLoader, TranslateService, provideTranslateService } from '@ngx-translate/core';

import { LANGUAGES, missingTranslationHandler, translatePartialLoader } from 'app/config';
import { StateStorageService } from 'app/core/auth';

export function provideTranslation(): (Provider | EnvironmentProviders)[] {
  return [
    provideTranslateService({
      loader: {
        provide: TranslateLoader,
        useFactory: translatePartialLoader,
      },
      missingTranslationHandler: {
        provide: MissingTranslationHandler,
        useFactory: missingTranslationHandler,
      },
    }),
    provideAppInitializer(() => {
      const translateService = inject(TranslateService);
      const stateStorageService = inject(StateStorageService);
      translateService.setFallbackLang('en');
      // The language the user chose, else the one of the browser or the native one: the one of the account, once loaded,
      // when the user chose none (AccountService).
      const langKey =
        [stateStorageService.getLocale(), navigator.language].find(language => language && LANGUAGES.includes(language)) ?? 'en';
      translateService.use(langKey);
    }),
  ];
}

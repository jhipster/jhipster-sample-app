import { afterEach, describe, expect, it, vi } from 'vitest';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { TranslateService } from '@ngx-translate/core';

import { LANGUAGES } from 'app/config';
import { StateStorageService } from 'app/core/auth';

import { provideTranslation } from './translation.provider';

describe('provideTranslation', () => {
  // A language of the application other than the native one, the one of the browser in the tests.
  const otherLanguage = LANGUAGES.find(language => language !== 'en');

  /** The language the application starts with. */
  const initialLanguage = ({ chosen, browser }: { chosen: string | null; browser: string }): string | undefined => {
    vi.spyOn(navigator, 'language', 'get').mockReturnValue(browser);
    const use = vi.fn<(language: string) => void>();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideTranslation(),
        { provide: TranslateService, useValue: { setFallbackLang: vi.fn(), use } },
        { provide: StateStorageService, useValue: { getLocale: () => chosen } },
      ],
    });
    // Runs the initializers of the application.
    TestBed.inject(TranslateService);
    return use.mock.calls[0]?.[0];
  };

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should start with the language the user chose', () => {
    expect(initialLanguage({ chosen: 'en', browser: otherLanguage ?? 'zz' })).toBe('en');
  });

  it.skipIf(!otherLanguage)('should start with the language of the browser when the user chose none', () => {
    expect(initialLanguage({ chosen: null, browser: otherLanguage! })).toBe(otherLanguage);
  });

  it.skipIf(!otherLanguage)('should start with the language of the browser when the one the user chose is not supported', () => {
    expect(initialLanguage({ chosen: 'zz', browser: otherLanguage! })).toBe(otherLanguage);
  });

  it('should start with the native language when the user chose none and the browser one is not supported', () => {
    expect(initialLanguage({ chosen: null, browser: 'zz' })).toBe('en');
  });
});

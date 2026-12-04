import { Component, OnInit, inject, signal } from '@angular/core';
import { FormField, FormRoot, email, form, maxLength, minLength, required } from '@angular/forms/signals';

import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { firstValueFrom } from 'rxjs';

import { LANGUAGES } from 'app/config';
import { Account, AccountService } from 'app/core/auth';
import { AlertError } from 'app/shared/alert';
import { FindLanguageFromKeyPipe, TranslateDirective } from 'app/shared/language';

@Component({
  selector: 'jhi-settings',
  imports: [TranslateDirective, TranslatePipe, FindLanguageFromKeyPipe, AlertError, FormField, FormRoot],
  templateUrl: './settings.html',
})
export default class Settings implements OnInit {
  readonly success = signal(false);
  readonly languages = LANGUAGES;

  readonly settingsModel = signal({ firstName: '', lastName: '', email: '', langKey: '' });

  readonly settingsForm = form(
    this.settingsModel,
    path => {
      maxLength(path.firstName, 50);
      maxLength(path.lastName, 50);
      required(path.email);
      minLength(path.email, 5);
      maxLength(path.email, 191);
      email(path.email);
    },
    // A submit marks the fields as touched and sends nothing while the form is invalid.
    { submission: { action: () => this.save() } },
  );

  readonly login = signal<string | undefined>(undefined);

  private account?: Account;
  private readonly accountService = inject(AccountService);
  private readonly translateService = inject(TranslateService);

  ngOnInit(): void {
    this.accountService.identity().subscribe(account => {
      if (account) {
        this.account = account;
        this.login.set(account.login);
        const { firstName, lastName, email: accountEmail, langKey } = account;
        this.settingsModel.set({ firstName: firstName ?? '', lastName: lastName ?? '', email: accountEmail, langKey });
      }
    });
  }

  async save(): Promise<void> {
    this.success.set(false);

    const { firstName, lastName, ...settings } = this.settingsModel();
    const account: Account = {
      ...this.account!,
      ...settings,
      firstName: firstName === '' ? null : firstName,
      lastName: lastName === '' ? null : lastName,
    };
    try {
      await firstValueFrom(this.accountService.save(account));
      this.success.set(true);

      this.accountService.authenticate(account);

      if (account.langKey !== this.translateService.getCurrentLang()) {
        this.translateService.use(account.langKey);
      }
    } catch {
      // Handled by interceptor.
    }
  }
}

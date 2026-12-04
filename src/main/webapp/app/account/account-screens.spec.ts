import { beforeEach, describe, expect, it, vi } from 'vitest';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { Type, WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FieldTree } from '@angular/forms/signals';
import { ActivatedRoute, provideRouter } from '@angular/router';

import { FaIconLibrary } from '@fortawesome/angular-fontawesome';
import { fas } from '@fortawesome/free-solid-svg-icons';
import { provideTranslateService } from '@ngx-translate/core';
import { of } from 'rxjs';

import { Account } from 'app/core/auth/account.model';
import { AccountService } from 'app/core/auth/account.service';

import Activate from './activate/activate';
import Password from './password/password';
import PasswordStrengthBar from './password/password-strength-bar/password-strength-bar';
import PasswordResetFinish from './password-reset/finish/password-reset-finish';
import PasswordResetInit from './password-reset/init/password-reset-init';
import Register from './register/register';
import Settings from './settings/settings';

const account: Account = {
  activated: true,
  authorities: [],
  email: 'user@localhost',
  firstName: 'first',
  langKey: 'en',
  lastName: 'last',
  login: 'user',
  imageUrl: null,
};

describe('Account screens', () => {
  /** Every field takes values that its validators refuse, each one showing a message of an error. */
  const showValidations = async <T>(
    fixture: ComponentFixture<T>,
    form: FieldTree<Record<string, string>>,
    model: WritableSignal<Record<string, string>>,
  ): Promise<void> => {
    form().markAsTouched();
    for (const value of ['', 'a', 'a b', 'x'.repeat(300)]) {
      model.update(fields => Object.fromEntries(Object.keys(fields).map(field => [field, value])));
      await fixture.whenStable();
      expect(fixture.nativeElement.querySelector('small.text-danger')).not.toBeNull();
    }
  };

  const render = async <T>(component: Type<T>): Promise<ComponentFixture<T>> => {
    const fixture = TestBed.createComponent(component);
    await fixture.whenStable();
    return fixture;
  };

  const submit = async <T>(fixture: ComponentFixture<T>): Promise<void> => {
    fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit'));
    await fixture.whenStable();
  };

  const showStates = async <T>(fixture: ComponentFixture<T>, states: (keyof T)[]): Promise<void> => {
    for (const state of states) {
      (fixture.componentInstance[state] as any).set(true);
    }
    await fixture.whenStable();
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideTranslateService(),
        provideHttpClientTesting(),
        provideRouter([]),
        { provide: ActivatedRoute, useValue: { queryParams: of({ key: 'key' }) } },
      ],
    });
    TestBed.inject(FaIconLibrary).addIconPacks(fas);
    const accountService = TestBed.inject(AccountService);
    accountService.authenticate(account);
    vi.spyOn(accountService, 'identity').mockReturnValue(of(account));
  });

  it('should show the register form and its messages', async () => {
    const fixture = await render(Register);

    await submit(fixture);
    await showValidations(fixture, fixture.componentInstance.registerForm as any, fixture.componentInstance.registerModel as any);
    await showStates(fixture, ['error', 'errorEmailExists', 'errorUserExists']);
    await showStates(fixture, ['success']);

    expect(fixture.nativeElement.querySelector('.alert')).not.toBeNull();
  });

  it('should show the settings form and its messages', async () => {
    const fixture = await render(Settings);

    await submit(fixture);
    await showValidations(fixture, fixture.componentInstance.settingsForm as any, fixture.componentInstance.settingsModel as any);
    await showStates(fixture, ['success']);

    expect(fixture.nativeElement.querySelector('.alert')).not.toBeNull();
  });

  it('should show the password form and its messages', async () => {
    const fixture = await render(Password);

    await submit(fixture);
    await showValidations(fixture, fixture.componentInstance.passwordForm as any, fixture.componentInstance.passwordModel as any);
    await showStates(fixture, ['error', 'doNotMatch', 'success']);

    expect(fixture.nativeElement.querySelector('.alert')).not.toBeNull();
  });

  it('should show the form to finish the password reset and its messages', async () => {
    const fixture = await render(PasswordResetFinish);

    await submit(fixture);
    await showValidations(fixture, fixture.componentInstance.passwordForm as any, fixture.componentInstance.passwordModel as any);
    await showStates(fixture, ['error', 'doNotMatch', 'success']);

    expect(fixture.nativeElement.querySelector('.alert')).not.toBeNull();
  });

  it('should tell when the key of the password reset is missing', async () => {
    TestBed.inject(ActivatedRoute).queryParams = of({});
    const fixture = await render(PasswordResetFinish);

    expect(fixture.nativeElement.querySelector('.alert-danger')).not.toBeNull();
  });

  it('should show the form to request a password reset and its messages', async () => {
    const fixture = await render(PasswordResetInit);

    await submit(fixture);
    await showValidations(fixture, fixture.componentInstance.resetRequestForm as any, fixture.componentInstance.resetRequestModel as any);
    await showStates(fixture, ['success']);

    expect(fixture.nativeElement.querySelector('.alert')).not.toBeNull();
  });

  it('should show the result of the activation', async () => {
    const fixture = await render(Activate);

    await showStates(fixture, ['success', 'error']);

    expect(fixture.nativeElement.querySelector('.alert')).not.toBeNull();
  });

  it('should show the strength of a password', async () => {
    const fixture = TestBed.createComponent(PasswordStrengthBar);

    for (const passwordToCheck of ['', 'a', 'password', 'P4ssw0rd!long-enough-to-be-strong']) {
      fixture.componentRef.setInput('passwordToCheck', passwordToCheck);
      await fixture.whenStable();
    }

    expect(fixture.nativeElement.querySelector('ul')).not.toBeNull();
  });
});

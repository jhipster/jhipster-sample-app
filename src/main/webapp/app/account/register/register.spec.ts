import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ComponentFixture, TestBed, inject } from '@angular/core/testing';
import { submit } from '@angular/forms/signals';
import { ActivatedRoute } from '@angular/router';

import { TranslateService, provideTranslateService } from '@ngx-translate/core';
import { of, throwError } from 'rxjs';

import { EMAIL_ALREADY_USED_TYPE, LOGIN_ALREADY_USED_TYPE } from 'app/shared/jhipster/error.constants';

import Register from './register';
import { RegisterService } from './register.service';

describe('Register', () => {
  let fixture: ComponentFixture<Register>;
  let comp: Register;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideTranslateService(),
        {
          provide: ActivatedRoute,
          useValue: {},
        },
      ],
    });
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(Register);
    comp = fixture.componentInstance;
  });

  it('should ensure the two passwords entered match', inject([RegisterService], async (service: RegisterService) => {
    vi.spyOn(service, 'save');
    comp.registerModel.update(model => ({
      ...model,
      ...{
        login: 'user',
        email: 'user@example.com',
        password: 'password',
        confirmPassword: 'non-matching',
      },
    }));

    await submit(comp.registerForm);

    expect(comp.registerForm.confirmPassword().getError('dontMatch')).toBeDefined();
    expect(comp.registerForm.confirmPassword().touched()).toBe(true);
    expect(service.save).not.toHaveBeenCalled();
  }));

  it('should check the confirmation again when the password changes', () => {
    comp.registerModel.update(model => ({ ...model, ...{ password: 'password', confirmPassword: 'other-password' } }));
    expect(comp.registerForm.confirmPassword().getError('dontMatch')).toBeDefined();

    comp.registerModel.update(model => ({ ...model, ...{ password: 'other-password' } }));

    expect(comp.registerForm.confirmPassword().getError('dontMatch')).toBeUndefined();
  });

  it('should update success to true after creating an account', inject(
    [RegisterService, TranslateService],
    async (service: RegisterService, mockTranslateService: TranslateService) => {
      vi.spyOn(service, 'save').mockReturnValue(of({}));
      vi.spyOn(mockTranslateService, 'getCurrentLang').mockReturnValue('en');
      comp.registerModel.update(model => ({
        ...model,
        ...{
          login: 'user',
          email: 'user@example.com',
          password: 'password',
          confirmPassword: 'password',
        },
      }));

      await submit(comp.registerForm);

      expect(service.save).toHaveBeenCalledWith({
        email: 'user@example.com',
        password: 'password',
        login: 'user',
        langKey: 'en',
      });
      expect(comp.success()).toBe(true);
      expect(comp.errorUserExists()).toBe(false);
      expect(comp.errorEmailExists()).toBe(false);
      expect(comp.error()).toBe(false);
    },
  ));

  it('should notify of user existence upon 400/login already in use', inject([RegisterService], async (service: RegisterService) => {
    const err = { status: 400, error: { type: LOGIN_ALREADY_USED_TYPE } };
    vi.spyOn(service, 'save').mockReturnValue(throwError(() => err));
    comp.registerModel.update(model => ({
      ...model,
      ...{
        login: 'user',
        email: 'user@example.com',
        password: 'password',
        confirmPassword: 'password',
      },
    }));

    await submit(comp.registerForm);

    expect(comp.errorUserExists()).toBe(true);
    expect(comp.errorEmailExists()).toBe(false);
    expect(comp.error()).toBe(false);
  }));

  it('should notify of email existence upon 400/email address already in use', inject(
    [RegisterService],
    async (service: RegisterService) => {
      const err = { status: 400, error: { type: EMAIL_ALREADY_USED_TYPE } };
      vi.spyOn(service, 'save').mockReturnValue(throwError(() => err));
      comp.registerModel.update(model => ({
        ...model,
        ...{
          login: 'user',
          email: 'user@example.com',
          password: 'password',
          confirmPassword: 'password',
        },
      }));

      await submit(comp.registerForm);

      expect(comp.errorEmailExists()).toBe(true);
      expect(comp.errorUserExists()).toBe(false);
      expect(comp.error()).toBe(false);
    },
  ));

  it('should notify of generic error', inject([RegisterService], async (service: RegisterService) => {
    const err = { status: 503 };
    vi.spyOn(service, 'save').mockReturnValue(throwError(() => err));
    comp.registerModel.update(model => ({
      ...model,
      ...{
        login: 'user',
        email: 'user@example.com',
        password: 'password',
        confirmPassword: 'password',
      },
    }));

    await submit(comp.registerForm);

    expect(comp.errorUserExists()).toBe(false);
    expect(comp.errorEmailExists()).toBe(false);
    expect(comp.error()).toBe(true);
  }));
});

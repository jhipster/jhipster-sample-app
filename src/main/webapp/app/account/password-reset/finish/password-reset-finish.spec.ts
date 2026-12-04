import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ElementRef } from '@angular/core';
import { ComponentFixture, TestBed, inject } from '@angular/core/testing';
import { submit } from '@angular/forms/signals';
import { ActivatedRoute } from '@angular/router';

import { provideTranslateService } from '@ngx-translate/core';
import { of, throwError } from 'rxjs';

import PasswordResetFinish from './password-reset-finish';
import { PasswordResetFinishService } from './password-reset-finish.service';

describe('PasswordResetFinish', () => {
  let fixture: ComponentFixture<PasswordResetFinish>;
  let comp: PasswordResetFinish;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideTranslateService(),
        {
          provide: ActivatedRoute,
          useValue: { queryParams: of({ key: 'XYZPDQ' }) },
        },
      ],
    });
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PasswordResetFinish);
    comp = fixture.componentInstance;
    comp.ngOnInit();
  });

  it('should define its initial state', () => {
    expect(comp.initialized()).toBe(true);
    expect(comp.key()).toEqual('XYZPDQ');
  });

  it('sets focus after the view has been initialized', () => {
    const node = {
      focus: vi.fn(),
    };
    vi.spyOn(comp, 'newPassword').mockReturnValue(new ElementRef(node));

    comp.ngAfterViewInit();

    expect(node.focus).toHaveBeenCalled();
  });

  it('should ensure the two passwords entered match', async () => {
    comp.passwordModel.update(model => ({
      ...model,
      ...{
        newPassword: 'password',
        confirmPassword: 'non-matching',
      },
    }));

    await submit(comp.passwordForm);

    expect(comp.doNotMatch()).toBe(true);
  });

  it('should update success to true after resetting password', inject(
    [PasswordResetFinishService],
    async (service: PasswordResetFinishService) => {
      vi.spyOn(service, 'save').mockReturnValue(of({}));
      comp.passwordModel.update(model => ({
        ...model,
        ...{
          newPassword: 'password',
          confirmPassword: 'password',
        },
      }));

      await submit(comp.passwordForm);

      expect(service.save).toHaveBeenCalledWith('XYZPDQ', 'password');
      expect(comp.success()).toBe(true);
    },
  ));

  it('should notify of generic error', inject([PasswordResetFinishService], async (service: PasswordResetFinishService) => {
    vi.spyOn(service, 'save').mockReturnValue(throwError(() => new Error()));
    comp.passwordModel.update(model => ({
      ...model,
      ...{
        newPassword: 'password',
        confirmPassword: 'password',
      },
    }));

    await submit(comp.passwordForm);

    expect(service.save).toHaveBeenCalledWith('XYZPDQ', 'password');
    expect(comp.success()).toBe(false);
    expect(comp.error()).toBe(true);
  }));
});

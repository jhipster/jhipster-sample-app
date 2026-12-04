import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ElementRef } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { submit } from '@angular/forms/signals';

import { provideTranslateService } from '@ngx-translate/core';
import { of, throwError } from 'rxjs';

import PasswordResetInit from './password-reset-init';
import { PasswordResetInitService } from './password-reset-init.service';

describe('PasswordResetInit', () => {
  let fixture: ComponentFixture<PasswordResetInit>;
  let comp: PasswordResetInit;
  let service: PasswordResetInitService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideTranslateService()],
    });
    fixture = TestBed.createComponent(PasswordResetInit);
    comp = fixture.componentInstance;
    service = TestBed.inject(PasswordResetInitService);
  });

  it('sets focus after the view has been initialized', () => {
    const node = {
      focus: vi.fn(),
    };
    vi.spyOn(comp, 'email').mockReturnValue(new ElementRef(node));

    comp.ngAfterViewInit();

    expect(node.focus).toHaveBeenCalled();
  });

  it('notifies of success upon successful requestReset', async () => {
    vi.spyOn(service, 'save').mockReturnValue(of({}));
    comp.resetRequestModel.update(model => ({
      ...model,
      ...{
        email: 'user@domain.com',
      },
    }));

    await submit(comp.resetRequestForm);

    expect(service.save).toHaveBeenCalledWith('user@domain.com');
    expect(comp.success()).toBe(true);
  });

  it('no notification of success upon error response', async () => {
    const err = { status: 503, data: 'something else' };
    vi.spyOn(service, 'save').mockReturnValue(throwError(() => err));
    comp.resetRequestModel.update(model => ({
      ...model,
      ...{
        email: 'user@domain.com',
      },
    }));
    await submit(comp.resetRequestForm);

    expect(service.save).toHaveBeenCalledWith('user@domain.com');
    expect(comp.success()).toBe(false);
  });
});

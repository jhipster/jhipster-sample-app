import { AfterViewInit, Component, ElementRef, OnInit, inject, signal, viewChild } from '@angular/core';
import { FormField, FormRoot, form, maxLength, minLength, required } from '@angular/forms/signals';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { TranslatePipe } from '@ngx-translate/core';
import { firstValueFrom } from 'rxjs';

import PasswordStrengthBar from 'app/account/password/password-strength-bar/password-strength-bar';
import { TranslateDirective } from 'app/shared/language';

import { PasswordResetFinishService } from './password-reset-finish.service';

@Component({
  selector: 'jhi-password-reset-finish',
  imports: [TranslateDirective, TranslatePipe, RouterLink, FormField, FormRoot, PasswordStrengthBar],
  templateUrl: './password-reset-finish.html',
})
export default class PasswordResetFinish implements OnInit, AfterViewInit {
  readonly newPassword = viewChild<ElementRef>('newPassword');

  readonly initialized = signal(false);
  readonly doNotMatch = signal(false);
  readonly error = signal(false);
  readonly success = signal(false);
  readonly key = signal('');

  readonly passwordModel = signal({ newPassword: '', confirmPassword: '' });

  readonly passwordForm = form(
    this.passwordModel,
    path => {
      required(path.newPassword);
      minLength(path.newPassword, 4);
      maxLength(path.newPassword, 50);
      required(path.confirmPassword);
      minLength(path.confirmPassword, 4);
      maxLength(path.confirmPassword, 50);
    },
    // A submit marks the fields as touched and sends nothing while the form is invalid.
    { submission: { action: () => this.finishReset() } },
  );

  private readonly passwordResetFinishService = inject(PasswordResetFinishService);
  private readonly route = inject(ActivatedRoute);

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      if (params.key) {
        this.key.set(params.key);
      }
      this.initialized.set(true);
    });
  }

  ngAfterViewInit(): void {
    this.newPassword()?.nativeElement.focus();
  }

  async finishReset(): Promise<void> {
    this.doNotMatch.set(false);
    this.error.set(false);

    const { newPassword, confirmPassword } = this.passwordModel();
    if (newPassword === confirmPassword) {
      try {
        await firstValueFrom(this.passwordResetFinishService.save(this.key(), newPassword));
        this.success.set(true);
      } catch {
        this.error.set(true);
      }
    } else {
      this.doNotMatch.set(true);
    }
  }
}

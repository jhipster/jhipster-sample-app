import { Component, OnInit, inject, signal } from '@angular/core';
import { FormField, FormRoot, TreeValidationResult } from '@angular/forms/signals';
import { ActivatedRoute } from '@angular/router';

import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { Observable, tap } from 'rxjs';

import { AlertError } from 'app/shared/alert';
import { ServerError, toSubmissionResult } from 'app/shared/form';
import { TranslateDirective } from 'app/shared/language';
import { IAuthority } from '../authority.model';
import { AuthorityService } from '../service/authority.service';

import { AuthorityFormService } from './authority-form.service';

@Component({
  selector: 'jhi-authority-update',
  templateUrl: './authority-update.html',
  imports: [TranslateDirective, FontAwesomeModule, AlertError, FormField, FormRoot, ServerError],
})
export class AuthorityUpdate implements OnInit {
  authority: IAuthority | null = null;

  private readonly authorityService = inject(AuthorityService);
  private readonly authorityFormService = inject(AuthorityFormService);
  private readonly activatedRoute = inject(ActivatedRoute);

  private readonly editing = signal(false);
  // eslint-disable-next-line @typescript-eslint/member-ordering
  readonly authorityModel = signal(this.authorityFormService.createAuthorityFormModel());
  // The properties showing the error of the server, which marks them invalid and leaves them out of the alert.
  // eslint-disable-next-line @typescript-eslint/member-ordering
  readonly serverErrorFields = ['name'] as const;

  // A submit marks the fields as touched and sends nothing while the form is invalid.
  // eslint-disable-next-line @typescript-eslint/member-ordering
  readonly editForm = this.authorityFormService.createAuthorityForm(this.authorityModel, this.editing, {
    submission: { action: () => this.save() },
  });

  ngOnInit(): void {
    this.activatedRoute.data.subscribe(({ authority }) => {
      this.authority = authority;
      if (authority) {
        this.updateForm(authority);
      }
    });
  }

  previousState(): void {
    globalThis.history.back();
  }

  save(): Promise<TreeValidationResult> {
    const authority = this.authorityFormService.getAuthority(this.authorityModel());
    return this.subscribeToSaveResponse(this.authorityService.create(authority));
  }

  private subscribeToSaveResponse(result: Observable<IAuthority | null>): Promise<TreeValidationResult> {
    return toSubmissionResult(
      this.editForm,
      this.serverErrorFields,
      result.pipe(tap({ next: () => this.onSaveSuccess(), error: () => this.onSaveError() })),
    );
  }

  private onSaveSuccess(): void {
    this.previousState();
  }

  private onSaveError(): void {
    // API for inheritance.
  }

  private updateForm(authority: IAuthority): void {
    this.authority = authority;
    this.authorityModel.set(this.authorityFormService.createAuthorityFormModel(authority));
    this.editing.set(true);
  }
}

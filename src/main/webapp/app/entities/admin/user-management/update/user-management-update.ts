import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormField, FormRoot, TreeValidationResult } from '@angular/forms/signals';
import { ActivatedRoute } from '@angular/router';

import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { Observable, tap } from 'rxjs';

import { LANGUAGES } from 'app/config';
import { AuthorityService } from 'app/entities/admin/authority/service/authority.service';
import { AlertError } from 'app/shared/alert';
import { SelectOptionsDirective, ServerError, toSubmissionResult } from 'app/shared/form';
import { FindLanguageFromKeyPipe, TranslateDirective } from 'app/shared/language';
import { UserManagementService } from '../service/user-management.service';
import { IUserManagement, NewUserManagement } from '../user-management.model';

import { UserManagementFormService } from './user-management-form.service';

@Component({
  selector: 'jhi-user-management-update',
  templateUrl: './user-management-update.html',
  imports: [
    TranslateDirective,
    FindLanguageFromKeyPipe,
    FontAwesomeModule,
    AlertError,
    FormField,
    FormRoot,
    SelectOptionsDirective,
    ServerError,
  ],
})
export class UserManagementUpdate implements OnInit {
  userManagement: IUserManagement | null = null;
  readonly langKeyValues = LANGUAGES;

  private readonly userManagementService = inject(UserManagementService);
  private readonly userManagementFormService = inject(UserManagementFormService);
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly authorityService = inject(AuthorityService);
  // eslint-disable-next-line @typescript-eslint/member-ordering
  readonly authorities = computed(() => this.authorityService.authorities().map(authority => authority.name));

  // eslint-disable-next-line @typescript-eslint/member-ordering
  readonly userManagementModel = signal(this.userManagementFormService.createUserManagementFormModel());
  // The properties showing the error of the server, which marks them invalid and leaves them out of the alert.
  // eslint-disable-next-line @typescript-eslint/member-ordering
  readonly serverErrorFields = ['login', 'firstName', 'lastName', 'email', 'activated', 'langKey', 'authorities'] as const;

  // A submit marks the fields as touched and sends nothing while the form is invalid.
  // eslint-disable-next-line @typescript-eslint/member-ordering
  readonly editForm = this.userManagementFormService.createUserManagementForm(this.userManagementModel, {
    submission: { action: () => this.save() },
  });

  ngOnInit(): void {
    // Load the authorities used by the profiles select.
    this.authorityService.authoritiesParams.set({});
    this.activatedRoute.data.subscribe(({ userManagement }) => {
      this.userManagement = userManagement;
      if (userManagement) {
        this.updateForm(userManagement);
      }
    });
  }

  previousState(): void {
    globalThis.history.back();
  }

  save(): Promise<TreeValidationResult> {
    const userManagement = this.userManagementFormService.getUserManagement(this.userManagementModel(), this.userManagement);
    if (userManagement.id === null) {
      return this.subscribeToSaveResponse(this.userManagementService.create(userManagement as NewUserManagement));
    }
    return this.subscribeToSaveResponse(this.userManagementService.update(userManagement as IUserManagement));
  }

  private subscribeToSaveResponse(result: Observable<IUserManagement | null>): Promise<TreeValidationResult> {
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

  private updateForm(userManagement: IUserManagement): void {
    this.userManagement = userManagement;
    this.userManagementModel.set(this.userManagementFormService.createUserManagementFormModel(userManagement));
  }
}

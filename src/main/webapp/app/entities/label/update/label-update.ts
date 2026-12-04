import { Component, OnInit, inject, signal } from '@angular/core';
import { FormField, FormRoot, TreeValidationResult } from '@angular/forms/signals';
import { ActivatedRoute } from '@angular/router';

import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { Observable, tap } from 'rxjs';

import { AlertError } from 'app/shared/alert';
import { ServerError, toSubmissionResult } from 'app/shared/form';
import { TranslateDirective } from 'app/shared/language';
import { ILabel } from '../label.model';
import { LabelService } from '../service/label.service';

import { LabelFormService } from './label-form.service';

@Component({
  selector: 'jhi-label-update',
  templateUrl: './label-update.html',
  imports: [TranslateDirective, FontAwesomeModule, AlertError, FormField, FormRoot, ServerError],
})
export class LabelUpdate implements OnInit {
  label: ILabel | null = null;

  private readonly labelService = inject(LabelService);
  private readonly labelFormService = inject(LabelFormService);
  private readonly activatedRoute = inject(ActivatedRoute);

  // eslint-disable-next-line @typescript-eslint/member-ordering
  readonly labelModel = signal(this.labelFormService.createLabelFormModel());
  // The properties showing the error of the server, which marks them invalid and leaves them out of the alert.
  // eslint-disable-next-line @typescript-eslint/member-ordering
  readonly serverErrorFields = ['label'] as const;

  // A submit marks the fields as touched and sends nothing while the form is invalid.
  // eslint-disable-next-line @typescript-eslint/member-ordering
  readonly editForm = this.labelFormService.createLabelForm(this.labelModel, {
    submission: { action: () => this.save() },
  });

  ngOnInit(): void {
    this.activatedRoute.data.subscribe(({ label }) => {
      this.label = label;
      if (label) {
        this.updateForm(label);
      }
    });
  }

  previousState(): void {
    globalThis.history.back();
  }

  save(): Promise<TreeValidationResult> {
    const label = this.labelFormService.getLabel(this.labelModel());
    if (label.id === null) {
      return this.subscribeToSaveResponse(this.labelService.create(label));
    }
    return this.subscribeToSaveResponse(this.labelService.update(label));
  }

  private subscribeToSaveResponse(result: Observable<ILabel | null>): Promise<TreeValidationResult> {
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

  private updateForm(label: ILabel): void {
    this.label = label;
    this.labelModel.set(this.labelFormService.createLabelFormModel(label));
  }
}

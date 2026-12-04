import { HttpResponse } from '@angular/common/http';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormField, FormRoot, TreeValidationResult } from '@angular/forms/signals';
import { ActivatedRoute } from '@angular/router';

import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { Observable, map, tap } from 'rxjs';

import { IBankAccount } from 'app/entities/bank-account/bank-account.model';
import { BankAccountService } from 'app/entities/bank-account/service/bank-account.service';
import { ILabel } from 'app/entities/label/label.model';
import { LabelService } from 'app/entities/label/service/label.service';
import { AlertError } from 'app/shared/alert';
import { SelectOptionsDirective, ServerError, toSubmissionResult } from 'app/shared/form';
import { TranslateDirective } from 'app/shared/language';
import { IOperation } from '../operation.model';
import { OperationService } from '../service/operation.service';

import { OperationFormService } from './operation-form.service';

@Component({
  selector: 'jhi-operation-update',
  templateUrl: './operation-update.html',
  imports: [TranslateDirective, FontAwesomeModule, AlertError, FormField, FormRoot, SelectOptionsDirective, ServerError],
})
export class OperationUpdate implements OnInit {
  operation: IOperation | null = null;

  bankAccountsSharedCollection = signal<IBankAccount[]>([]);
  labelsSharedCollection = signal<ILabel[]>([]);

  private readonly operationService = inject(OperationService);
  private readonly operationFormService = inject(OperationFormService);
  private readonly bankAccountService = inject(BankAccountService);
  private readonly labelService = inject(LabelService);
  private readonly activatedRoute = inject(ActivatedRoute);

  // eslint-disable-next-line @typescript-eslint/member-ordering
  readonly operationModel = signal(this.operationFormService.createOperationFormModel());
  // The properties showing the error of the server, which marks them invalid and leaves them out of the alert.
  // eslint-disable-next-line @typescript-eslint/member-ordering
  readonly serverErrorFields = ['date', 'description', 'amount', 'bankAccount', 'labels'] as const;

  // A submit marks the fields as touched and sends nothing while the form is invalid.
  // eslint-disable-next-line @typescript-eslint/member-ordering
  readonly editForm = this.operationFormService.createOperationForm(this.operationModel, {
    submission: { action: () => this.save() },
  });

  compareBankAccount = (o1: IBankAccount | null, o2: IBankAccount | null): boolean => this.bankAccountService.compareBankAccount(o1, o2);

  compareLabel = (o1: ILabel | null, o2: ILabel | null): boolean => this.labelService.compareLabel(o1, o2);

  ngOnInit(): void {
    this.activatedRoute.data.subscribe(({ operation }) => {
      this.operation = operation;
      if (operation) {
        this.updateForm(operation);
      }

      this.loadRelationshipsOptions();
    });
  }

  previousState(): void {
    globalThis.history.back();
  }

  save(): Promise<TreeValidationResult> {
    const operation = this.operationFormService.getOperation(this.operationModel(), this.operation);
    if (operation.id === null) {
      return this.subscribeToSaveResponse(this.operationService.create(operation));
    }
    return this.subscribeToSaveResponse(this.operationService.update(operation));
  }

  private subscribeToSaveResponse(result: Observable<IOperation | null>): Promise<TreeValidationResult> {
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

  private updateForm(operation: IOperation): void {
    this.operation = operation;
    this.operationModel.set(this.operationFormService.createOperationFormModel(operation));

    this.bankAccountsSharedCollection.update(bankAccounts =>
      this.bankAccountService.addBankAccountToCollectionIfMissing<IBankAccount>(bankAccounts, operation.bankAccount),
    );
    this.labelsSharedCollection.update(labels =>
      this.labelService.addLabelToCollectionIfMissing<ILabel>(labels, ...(operation.labels ?? [])),
    );
  }

  private loadRelationshipsOptions(): void {
    this.bankAccountService
      .query()
      .pipe(map((res: HttpResponse<IBankAccount[]>) => res.body ?? []))
      .pipe(
        map((bankAccounts: IBankAccount[]) =>
          this.bankAccountService.addBankAccountToCollectionIfMissing<IBankAccount>(bankAccounts, this.operation?.bankAccount),
        ),
      )
      .subscribe((bankAccounts: IBankAccount[]) => this.bankAccountsSharedCollection.set(bankAccounts));

    this.labelService
      .query()
      .pipe(map((res: HttpResponse<ILabel[]>) => res.body ?? []))
      .pipe(map((labels: ILabel[]) => this.labelService.addLabelToCollectionIfMissing<ILabel>(labels, ...(this.operation?.labels ?? []))))
      .subscribe((labels: ILabel[]) => this.labelsSharedCollection.set(labels));
  }
}

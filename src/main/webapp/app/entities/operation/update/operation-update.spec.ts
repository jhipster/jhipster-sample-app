import { beforeEach, describe, expect, it, vi } from 'vitest';
import { HttpErrorResponse, HttpResponse } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { submit } from '@angular/forms/signals';
import { ActivatedRoute } from '@angular/router';

import { provideTranslateService } from '@ngx-translate/core';
import { Subject, from, of } from 'rxjs';

import { IBankAccount } from 'app/entities/bank-account/bank-account.model';
import { BankAccountService } from 'app/entities/bank-account/service/bank-account.service';
import { ILabel } from 'app/entities/label/label.model';
import { LabelService } from 'app/entities/label/service/label.service';
import { IOperation } from '../operation.model';
import { sampleWithRequiredData } from '../operation.test-samples';
import { OperationService } from '../service/operation.service';

import { OperationFormService } from './operation-form.service';
import { OperationUpdate } from './operation-update';

describe('Operation Management Update Component', () => {
  let comp: OperationUpdate;
  let fixture: ComponentFixture<OperationUpdate>;
  let activatedRoute: ActivatedRoute;
  let operationFormService: OperationFormService;
  let operationService: OperationService;
  let bankAccountService: BankAccountService;
  let labelService: LabelService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideTranslateService(),
        provideHttpClientTesting(),
        {
          provide: ActivatedRoute,
          useValue: {
            params: from([{}]),
          },
        },
      ],
    });

    fixture = TestBed.createComponent(OperationUpdate);
    activatedRoute = TestBed.inject(ActivatedRoute);
    operationFormService = TestBed.inject(OperationFormService);
    operationService = TestBed.inject(OperationService);
    bankAccountService = TestBed.inject(BankAccountService);
    labelService = TestBed.inject(LabelService);

    comp = fixture.componentInstance;
  });

  describe('ngOnInit', () => {
    it('should call BankAccount query and add missing value', () => {
      const operation: IOperation = { id: 5986 };
      const bankAccount: IBankAccount = { id: 22720 };
      operation.bankAccount = bankAccount;

      const bankAccountCollection: IBankAccount[] = [{ id: 22720 }];
      vi.spyOn(bankAccountService, 'query').mockReturnValue(of(new HttpResponse({ body: bankAccountCollection })));
      const additionalBankAccounts = [bankAccount];
      const expectedCollection: IBankAccount[] = [...additionalBankAccounts, ...bankAccountCollection];
      vi.spyOn(bankAccountService, 'addBankAccountToCollectionIfMissing').mockReturnValue(expectedCollection);

      activatedRoute.data = of({ operation });
      comp.ngOnInit();

      expect(bankAccountService.query).toHaveBeenCalled();
      expect(bankAccountService.addBankAccountToCollectionIfMissing).toHaveBeenCalledWith(
        bankAccountCollection,
        ...additionalBankAccounts.map(i => expect.objectContaining(i) as typeof i),
      );
      expect(comp.bankAccountsSharedCollection()).toEqual(expectedCollection);
    });

    it('should call Label query and add missing value', () => {
      const operation: IOperation = { id: 5986 };
      const labels: ILabel[] = [{ id: 4199 }];
      operation.labels = labels;

      const labelCollection: ILabel[] = [{ id: 4199 }];
      vi.spyOn(labelService, 'query').mockReturnValue(of(new HttpResponse({ body: labelCollection })));
      const additionalLabels = [...labels];
      const expectedCollection: ILabel[] = [...additionalLabels, ...labelCollection];
      vi.spyOn(labelService, 'addLabelToCollectionIfMissing').mockReturnValue(expectedCollection);

      activatedRoute.data = of({ operation });
      comp.ngOnInit();

      expect(labelService.query).toHaveBeenCalled();
      expect(labelService.addLabelToCollectionIfMissing).toHaveBeenCalledWith(
        labelCollection,
        ...additionalLabels.map(i => expect.objectContaining(i) as typeof i),
      );
      expect(comp.labelsSharedCollection()).toEqual(expectedCollection);
    });

    it('should update editForm', () => {
      const operation: IOperation = { id: 5986 };
      const bankAccount: IBankAccount = { id: 22720 };
      operation.bankAccount = bankAccount;
      const label: ILabel = { id: 4199 };
      operation.labels = [label];

      activatedRoute.data = of({ operation });
      comp.ngOnInit();

      expect(comp.bankAccountsSharedCollection()).toContainEqual(bankAccount);
      expect(comp.labelsSharedCollection()).toContainEqual(label);
      expect(comp.operation).toEqual(operation);
    });
  });

  describe('save', () => {
    it('should mark the fields of an invalid form instead of saving it', async () => {
      // GIVEN
      vi.spyOn(comp, 'save');
      activatedRoute.data = of({ operation: null });
      comp.ngOnInit();

      // WHEN
      await submit(comp.editForm);

      // THEN
      expect(comp.editForm().touched()).toBe(true);
      expect(comp.save).not.toHaveBeenCalled();
    });

    it('should save a valid submitted form', async () => {
      // GIVEN
      vi.spyOn(comp, 'save').mockResolvedValue(undefined);
      activatedRoute.data = of({ operation: sampleWithRequiredData });
      comp.ngOnInit();

      // WHEN
      await submit(comp.editForm);

      // THEN
      expect(comp.save).toHaveBeenCalled();
    });

    it('should call update service on save for existing entity', () => {
      // GIVEN
      const saveSubject = new Subject<IOperation>();
      const operation = { id: 13822 };
      vi.spyOn(operationFormService, 'getOperation').mockReturnValue(operation);
      vi.spyOn(operationService, 'update').mockReturnValue(saveSubject);
      vi.spyOn(comp, 'previousState');
      activatedRoute.data = of({ operation });
      comp.ngOnInit();

      // WHEN
      comp.save();
      saveSubject.next(operation);
      saveSubject.complete();

      // THEN
      expect(operationFormService.getOperation).toHaveBeenCalledWith(comp.operationModel(), operation);
      expect(comp.previousState).toHaveBeenCalled();
      expect(operationService.update).toHaveBeenCalledWith(expect.objectContaining(operation));
    });

    it('should call create service on save for new entity', () => {
      // GIVEN
      const saveSubject = new Subject<IOperation>();
      const operation = { id: 13822 };
      vi.spyOn(operationFormService, 'getOperation').mockReturnValue({ id: null });
      vi.spyOn(operationService, 'create').mockReturnValue(saveSubject);
      vi.spyOn(comp, 'previousState');
      activatedRoute.data = of({ operation: null });
      comp.ngOnInit();

      // WHEN
      comp.save();
      saveSubject.next(operation);
      saveSubject.complete();

      // THEN
      expect(operationFormService.getOperation).toHaveBeenCalled();
      expect(operationService.create).toHaveBeenCalled();
      expect(comp.previousState).toHaveBeenCalled();
    });

    it('should resolve the submission when the service completes without a value', async () => {
      // GIVEN
      const saveSubject = new Subject<IOperation>();
      vi.spyOn(operationFormService, 'getOperation').mockReturnValue({ id: null });
      vi.spyOn(operationService, 'create').mockReturnValue(saveSubject);
      activatedRoute.data = of({ operation: null });
      comp.ngOnInit();

      // WHEN
      const result = comp.save();
      saveSubject.complete();

      // THEN
      expect(await result).toBeUndefined();
    });

    it('should not go back on error', () => {
      // GIVEN
      const saveSubject = new Subject<IOperation>();
      const operation = { id: 13822 };
      vi.spyOn(operationService, 'update').mockReturnValue(saveSubject);
      vi.spyOn(comp, 'previousState');
      activatedRoute.data = of({ operation });
      comp.ngOnInit();

      // WHEN
      comp.save();
      saveSubject.error('This is an error!');

      // THEN
      expect(operationService.update).toHaveBeenCalled();
      expect(comp.previousState).not.toHaveBeenCalled();
    });

    it('should mark the fields the server refused', async () => {
      // GIVEN
      const saveSubject = new Subject<IOperation>();
      vi.spyOn(operationFormService, 'getOperation').mockReturnValue({ id: null });
      vi.spyOn(operationService, 'create').mockReturnValue(saveSubject);
      activatedRoute.data = of({ operation: null });
      comp.ngOnInit();

      // WHEN
      const result = comp.save();
      saveSubject.error(
        new HttpErrorResponse({
          status: 400,
          error: {
            type: 'https://www.jhipster.tech/problem/constraint-violation',
            message: 'error.validation',
            fieldErrors: [
              { objectName: 'operation', field: 'date', message: 'is refused', code: 'Refused' },
              { objectName: 'operation', field: 'id', message: 'is refused', code: 'Refused' },
              { objectName: 'operation', field: 'notAField', message: 'is refused', code: 'Refused' },
            ],
          },
        }),
      );

      // THEN
      expect(await result).toEqual([expect.objectContaining({ kind: 'server', message: 'is refused', fieldTree: comp.editForm.date })]);
    });

    it('should mark no field for an error without field errors', async () => {
      // GIVEN
      const saveSubject = new Subject<IOperation>();
      vi.spyOn(operationFormService, 'getOperation').mockReturnValue({ id: null });
      vi.spyOn(operationService, 'create').mockReturnValue(saveSubject);
      activatedRoute.data = of({ operation: null });
      comp.ngOnInit();

      // WHEN
      const result = comp.save();
      saveSubject.error(new HttpErrorResponse({ status: 500, error: null }));

      // THEN
      expect(await result).toBeUndefined();
    });
  });

  describe('Compare relationships', () => {
    describe('compareBankAccount', () => {
      it('should forward to bankAccountService', () => {
        const entity = { id: 22720 };
        const entity2 = { id: 22583 };
        vi.spyOn(bankAccountService, 'compareBankAccount');
        comp.compareBankAccount(entity, entity2);
        expect(bankAccountService.compareBankAccount).toHaveBeenCalledWith(entity, entity2);
      });
    });

    describe('compareLabel', () => {
      it('should forward to labelService', () => {
        const entity = { id: 4199 };
        const entity2 = { id: 7351 };
        vi.spyOn(labelService, 'compareLabel');
        comp.compareLabel(entity, entity2);
        expect(labelService.compareLabel).toHaveBeenCalledWith(entity, entity2);
      });
    });
  });
});

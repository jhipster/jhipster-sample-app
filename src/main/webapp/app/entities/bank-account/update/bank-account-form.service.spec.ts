import { beforeEach, describe, expect, it } from 'vitest';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { sampleWithNewData, sampleWithRequiredData } from '../bank-account.test-samples';

import { BankAccountFormService } from './bank-account-form.service';

describe('BankAccount Form Service', () => {
  let service: BankAccountFormService;

  beforeEach(() => {
    service = TestBed.inject(BankAccountFormService);
  });

  describe('Service methods', () => {
    describe('createBankAccountFormModel', () => {
      it('should create the model of a new entity', () => {
        const model = service.createBankAccountFormModel();

        expect(Object.keys(model)).toEqual(expect.arrayContaining(['id', 'name', 'balance', 'user']));
      });
    });

    describe('createBankAccountForm', () => {
      it('should create the form of the model', () => {
        const model = signal(service.createBankAccountFormModel(sampleWithRequiredData));

        const form = TestBed.runInInjectionContext(() => service.createBankAccountForm(model));

        expect(form().value()).toEqual(model());
      });

      it('should accept the values of an entity with its required data', () => {
        const entity = sampleWithRequiredData;
        const form = TestBed.runInInjectionContext(() => service.createBankAccountForm(signal(service.createBankAccountFormModel(entity))));

        expect(
          form()
            .errorSummary()
            .map(error => error.kind),
        ).toEqual([]);
        expect(form().valid()).toBe(true);
      });

      it('should keep the id readonly', () => {
        const form = TestBed.runInInjectionContext(() => service.createBankAccountForm(signal(service.createBankAccountFormModel())));

        expect(form.id().readonly()).toBe(true);
      });
    });

    describe('getBankAccount', () => {
      it('should return NewBankAccount for default BankAccount initial value', () => {
        const bankAccount = service.getBankAccount(service.createBankAccountFormModel(sampleWithNewData));

        expect(bankAccount).toMatchObject(sampleWithNewData);
      });

      it('should return NewBankAccount for empty BankAccount initial value', () => {
        const bankAccount = service.getBankAccount(service.createBankAccountFormModel());

        expect(bankAccount).toMatchObject({});
      });

      it('should return IBankAccount', () => {
        const bankAccount = service.getBankAccount(service.createBankAccountFormModel(sampleWithRequiredData));

        expect(bankAccount).toMatchObject(sampleWithRequiredData);
      });
    });
  });
});

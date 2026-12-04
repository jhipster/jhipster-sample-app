import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { IBankAccount } from '../bank-account.model';
import { sampleWithFullData, sampleWithNewData, sampleWithPartialData, sampleWithRequiredData } from '../bank-account.test-samples';

import { BankAccountService, BankAccountsService } from './bank-account.service';

const requireRestSample: IBankAccount = {
  ...sampleWithRequiredData,
};

describe('BankAccount Service', () => {
  let service: BankAccountService;
  let httpMock: HttpTestingController;
  let expectedResult: IBankAccount | IBankAccount[] | boolean | null;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClientTesting()],
    });
    expectedResult = null;
    service = TestBed.inject(BankAccountService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  describe('Service methods', () => {
    it('should find an element', () => {
      const returnedFromService = { ...requireRestSample };
      const expected = { ...sampleWithRequiredData };

      service.find(22720).subscribe(resp => (expectedResult = resp));

      const req = httpMock.expectOne({ method: 'GET' });
      req.flush(returnedFromService);
      expect(expectedResult).toMatchObject(expected);
    });

    it('should create a BankAccount', () => {
      const bankAccount = { ...sampleWithNewData };
      const returnedFromService = { ...requireRestSample };
      const expected = { ...sampleWithRequiredData };

      service.create(bankAccount).subscribe(resp => (expectedResult = resp));

      const req = httpMock.expectOne({ method: 'POST' });
      req.flush(returnedFromService);
      expect(expectedResult).toMatchObject(expected);
    });

    it('should update a BankAccount', () => {
      const bankAccount = { ...sampleWithRequiredData };
      const returnedFromService = { ...requireRestSample };
      const expected = { ...sampleWithRequiredData };

      service.update(bankAccount).subscribe(resp => (expectedResult = resp));

      const req = httpMock.expectOne({ method: 'PUT' });
      req.flush(returnedFromService);
      expect(expectedResult).toMatchObject(expected);
    });

    it('should return a list of BankAccount', () => {
      const returnedFromService = { ...requireRestSample };

      const expected = { ...sampleWithRequiredData };

      service.query().subscribe(resp => (expectedResult = resp.body));

      const req = httpMock.expectOne({ method: 'GET' });
      req.flush([returnedFromService]);
      expect(expectedResult).toMatchObject([expected]);
    });

    it('should delete a BankAccount', () => {
      service.delete(22720).subscribe();

      const requests = httpMock.match({ method: 'DELETE' });
      expect(requests).toHaveLength(1);
    });

    describe('addBankAccountToCollectionIfMissing', () => {
      it('should add a BankAccount to an empty array', () => {
        const bankAccount: IBankAccount = sampleWithRequiredData;
        expectedResult = service.addBankAccountToCollectionIfMissing([], bankAccount);
        expect(expectedResult).toEqual([bankAccount]);
      });

      it('should not add a BankAccount to an array that contains it', () => {
        const bankAccount: IBankAccount = sampleWithRequiredData;
        const bankAccountCollection: IBankAccount[] = [
          {
            ...bankAccount,
          },
          sampleWithPartialData,
        ];
        expectedResult = service.addBankAccountToCollectionIfMissing(bankAccountCollection, bankAccount);
        expect(expectedResult).toHaveLength(2);
      });

      it("should add a BankAccount to an array that doesn't contain it", () => {
        const bankAccount: IBankAccount = sampleWithRequiredData;
        const bankAccountCollection: IBankAccount[] = [sampleWithPartialData];
        expectedResult = service.addBankAccountToCollectionIfMissing(bankAccountCollection, bankAccount);
        expect(expectedResult).toHaveLength(2);
        expect(expectedResult).toContain(bankAccount);
      });

      it('should add only unique BankAccount to an array', () => {
        const bankAccountArray: IBankAccount[] = [sampleWithRequiredData, sampleWithPartialData, sampleWithFullData];
        const bankAccountCollection: IBankAccount[] = [sampleWithRequiredData];
        expectedResult = service.addBankAccountToCollectionIfMissing(bankAccountCollection, ...bankAccountArray);
        expect(expectedResult).toHaveLength(3);
      });

      it('should accept varargs', () => {
        const bankAccount: IBankAccount = sampleWithRequiredData;
        const bankAccount2: IBankAccount = sampleWithPartialData;
        expectedResult = service.addBankAccountToCollectionIfMissing([], bankAccount, bankAccount2);
        expect(expectedResult).toEqual([bankAccount, bankAccount2]);
      });

      it('should accept null and undefined values', () => {
        const bankAccount: IBankAccount = sampleWithRequiredData;
        expectedResult = service.addBankAccountToCollectionIfMissing([], null, bankAccount, undefined);
        expect(expectedResult).toEqual([bankAccount]);
      });

      it('should return initial array if no BankAccount is added', () => {
        const bankAccountCollection: IBankAccount[] = [sampleWithRequiredData];
        expectedResult = service.addBankAccountToCollectionIfMissing(bankAccountCollection, undefined, null);
        expect(expectedResult).toEqual(bankAccountCollection);
      });
    });

    describe('compareBankAccount', () => {
      it('should return true if both entities are null', () => {
        const entity1 = null;
        const entity2 = null;

        const compareResult = service.compareBankAccount(entity1, entity2);

        expect(compareResult).toEqual(true);
      });

      it('should return false if one entity is null', () => {
        const entity1 = { id: 22720 };
        const entity2 = null;

        const compareResult1 = service.compareBankAccount(entity1, entity2);
        const compareResult2 = service.compareBankAccount(entity2, entity1);

        expect(compareResult1).toEqual(false);
        expect(compareResult2).toEqual(false);
      });

      it('should return false if primaryKey differs', () => {
        const entity1 = { id: 22720 };
        const entity2 = { id: 22583 };

        const compareResult1 = service.compareBankAccount(entity1, entity2);
        const compareResult2 = service.compareBankAccount(entity2, entity1);

        expect(compareResult1).toEqual(false);
        expect(compareResult2).toEqual(false);
      });

      it('should return true if primaryKey matches', () => {
        const entity1 = { id: 22720 };
        const entity2 = { id: 22720 };

        const compareResult1 = service.compareBankAccount(entity1, entity2);
        const compareResult2 = service.compareBankAccount(entity2, entity1);

        expect(compareResult1).toEqual(true);
        expect(compareResult2).toEqual(true);
      });
    });
  });

  describe('BankAccountsService', () => {
    it('should list the bankAccounts of the params', async () => {
      const bankAccountsService = TestBed.inject(BankAccountsService);
      bankAccountsService.bankAccountsParams.set({ page: 0 });
      TestBed.tick();

      httpMock.expectOne({ method: 'GET' }).flush([requireRestSample]);

      await vi.waitFor(() => {
        TestBed.tick();
        expect(bankAccountsService.bankAccounts()).toMatchObject([sampleWithRequiredData]);
      });
    });
  });

  afterEach(() => {
    httpMock.verify();
  });
});

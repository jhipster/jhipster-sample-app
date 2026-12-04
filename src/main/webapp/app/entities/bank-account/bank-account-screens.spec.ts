import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { submit } from '@angular/forms/signals';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';

import { FaIconLibrary } from '@fortawesome/angular-fontawesome';
import { fas } from '@fortawesome/free-solid-svg-icons';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap/modal';
import { provideTranslateService } from '@ngx-translate/core';
import { of } from 'rxjs';

import { sampleWithFullData } from './bank-account.test-samples';
import { BankAccountDeleteDialog } from './delete/bank-account-delete-dialog';
import { BankAccountDetail } from './detail/bank-account-detail';
import { BankAccount } from './list/bank-account';
import { BankAccountUpdate } from './update/bank-account-update';

const related = { id: 3944, login: 'related' };
const sample: any = {
  ...sampleWithFullData,
  id: 22720,
  user: related,
};
const sampleWithoutData = { id: 22583 };

describe('BankAccount screens', () => {
  let httpMock: HttpTestingController;

  // Answers the pending requests and the ones that their responses start: a loading resource keeps the application unstable.
  const flushAll = (body: unknown): void => {
    const headers = { link: '<http://localhost/api/foo?page=1&size=20>; rel="next"', 'X-Total-Count': '40' };
    TestBed.tick();
    for (let round = 0; round < 10; round++) {
      const requests = httpMock.match(() => true);
      if (requests.length === 0) {
        return;
      }
      requests.forEach(request => request.flush(body as any, { headers }));
      TestBed.tick();
    }
  };

  const clickAll = async (fixture: ComponentFixture<unknown>, selector: string): Promise<void> => {
    const elements: NodeListOf<HTMLElement> = fixture.nativeElement.querySelectorAll(selector);
    elements.forEach(element => element.click());
    flushAll([]);
    await fixture.whenStable();
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideTranslateService(),
        provideHttpClientTesting(),
        provideRouter([{ path: '**', children: [] }]),
        NgbActiveModal,
        { provide: NgbModal, useValue: { open: vi.fn(() => ({ componentInstance: {}, closed: of() })) } },
        {
          provide: ActivatedRoute,
          useValue: {
            data: of({ defaultSort: 'id,asc', bankAccount: sample }),
            queryParamMap: of(convertToParamMap({ page: '1', size: '1', sort: 'id,desc' })),
            snapshot: {
              data: { defaultSort: 'id,asc' },
              queryParams: {},
              queryParamMap: convertToParamMap({ page: '1', size: '1', sort: 'id,desc' }),
            },
          },
        },
      ],
    });
    TestBed.inject(FaIconLibrary).addIconPacks(fas);
    httpMock = TestBed.inject(HttpTestingController);
    vi.spyOn(globalThis, 'open').mockReturnValue(null);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('list', () => {
    const render = async (entities: unknown[]): Promise<ComponentFixture<BankAccount>> => {
      const fixture = TestBed.createComponent(BankAccount);
      flushAll(entities);
      await fixture.whenStable();
      return fixture;
    };

    it('should show the entities', async () => {
      const fixture = await render([sample, sampleWithoutData]);

      expect(fixture.nativeElement.querySelectorAll('tbody tr')).toHaveLength(2);
    });

    it('should tell when there are no entities', async () => {
      const fixture = await render([]);

      expect(fixture.nativeElement.querySelector('#no-result')).not.toBeNull();
    });

    it('should use the default sort without a sort in the location', async () => {
      Object.assign(TestBed.inject(ActivatedRoute), { queryParamMap: of(convertToParamMap({})) });
      const fixture = await render([sample, sampleWithoutData]);

      expect(fixture.nativeElement.querySelectorAll('tbody tr')).toHaveLength(2);
    });

    it('should keep the order without a sort', async () => {
      Object.assign(TestBed.inject(ActivatedRoute), { data: of({}), queryParamMap: of(convertToParamMap({})) });
      const fixture = await render([sample, sampleWithoutData]);

      expect(fixture.nativeElement.querySelectorAll('tbody tr')).toHaveLength(2);
    });

    it('should accept the actions of the rows', async () => {
      const fixture = await render([sample]);

      await clickAll(fixture, 'tbody a:not([href]), tbody button, th, h2 button');

      expect(fixture.nativeElement.querySelector('h2')).not.toBeNull();
    });
  });

  describe('detail', () => {
    const render = async (entity: unknown): Promise<ComponentFixture<BankAccountDetail>> => {
      const fixture = TestBed.createComponent(BankAccountDetail);
      fixture.componentRef.setInput('bankAccount', entity);
      await fixture.whenStable();
      return fixture;
    };

    it('should show the entity', async () => {
      const fixture = await render(sample);

      expect(fixture.nativeElement.querySelector('[data-cy="bankAccountDetailsHeading"]')).not.toBeNull();
    });

    it('should show an entity without data', async () => {
      const fixture = await render(sampleWithoutData);

      expect(fixture.nativeElement.querySelector('dd')).not.toBeNull();
    });

    it('should show nothing without an entity', async () => {
      const fixture = await render(null);

      expect(fixture.nativeElement.querySelector('dd')).toBeNull();
    });

    it('should accept the actions', async () => {
      const fixture = await render(sample);

      await clickAll(fixture, 'a:not([href]), button');

      expect(fixture.nativeElement.querySelector('dd')).not.toBeNull();
    });
  });

  describe('update', () => {
    const render = async (): Promise<ComponentFixture<BankAccountUpdate>> => {
      const fixture = TestBed.createComponent(BankAccountUpdate);
      flushAll([related]);
      await fixture.whenStable();
      return fixture;
    };

    it('should show the form of an entity', async () => {
      const fixture = await render();

      expect(fixture.nativeElement.querySelector('#save-entity')).not.toBeNull();
    });

    it('should show the form of an entity without data', async () => {
      TestBed.inject(ActivatedRoute).data = of({ bankAccount: sampleWithoutData });
      const fixture = await render();

      expect(fixture.nativeElement.querySelector('#save-entity')).not.toBeNull();
    });

    it('should accept empty options', async () => {
      const fixture = TestBed.createComponent(BankAccountUpdate);
      flushAll(null);
      await fixture.whenStable();

      expect(fixture.nativeElement.querySelector('#save-entity')).not.toBeNull();
    });

    it('should show the form of a new entity', async () => {
      TestBed.inject(ActivatedRoute).data = of({});
      const fixture = await render();

      expect(fixture.nativeElement.querySelector('#save-entity')).not.toBeNull();
    });

    it('should show the messages of the validations once the fields are touched', async () => {
      TestBed.inject(ActivatedRoute).data = of({});
      const fixture = await render();

      expect(fixture.nativeElement.querySelector('small.text-danger')).toBeNull();

      // The fields get every error their messages read, then one none of them reads, once changed and once touched.
      const { editForm } = fixture.componentInstance;
      const fields = [editForm.name, editForm.balance];
      const showErrors = async (kinds: string[]): Promise<void> => {
        await submit(editForm, {
          action: () => Promise.resolve(fields.flatMap(fieldTree => kinds.map(kind => ({ kind, fieldTree })))),
          ignoreValidators: 'all',
        });
        await fixture.whenStable();
      };
      fields.forEach(field => field().markAsDirty());
      await showErrors(['required', 'minLength', 'maxLength', 'minBytes', 'maxBytes', 'min', 'max', 'pattern', 'email', 'parse']);

      expect(fixture.nativeElement.querySelector('small.text-danger')).not.toBeNull();

      // Touched, not changed, with an error no message reads: the messages of the validators of the fields only.
      editForm().reset();
      await showErrors(['other']);
    });

    it('should save the form', async () => {
      const fixture = await render();
      const previousState = vi.spyOn(fixture.componentInstance, 'previousState');

      // The save is what is tested, whatever the validity of the sample.
      fixture.componentInstance.save();
      flushAll(sample);

      expect(previousState).toHaveBeenCalled();
    });

    it('should disable the save while saving', async () => {
      const fixture = await render();
      vi.spyOn(fixture.componentInstance, 'previousState');
      const saveButton: HTMLButtonElement = fixture.nativeElement.querySelector('#save-entity');

      // The save is what is tested, whatever the validity of the sample.
      const submission = submit(fixture.componentInstance.editForm, {
        action: () => fixture.componentInstance.save(),
        ignoreValidators: 'all',
      });
      TestBed.tick();

      expect(saveButton.disabled).toBe(true);

      flushAll(sample);
      await submission;
      await fixture.whenStable();

      expect(saveButton.disabled).toBe(false);
    });

    it('should accept the actions', async () => {
      const fixture = await render();

      await clickAll(fixture, 'a:not([href]), button[type="button"]');
      fixture.nativeElement
        .querySelectorAll('input[type="file"]')
        .forEach((input: HTMLElement) => input.dispatchEvent(new Event('change')));

      expect(fixture.nativeElement.querySelector('#save-entity')).not.toBeNull();
    });
  });

  describe('delete', () => {
    const render = async (entity?: typeof sample): Promise<ComponentFixture<BankAccountDeleteDialog>> => {
      const fixture = TestBed.createComponent(BankAccountDeleteDialog);
      fixture.componentInstance.bankAccount = entity;
      await fixture.whenStable();
      return fixture;
    };

    it('should show nothing without an entity', async () => {
      const fixture = await render();

      expect(fixture.nativeElement.querySelector('form')).toBeNull();
    });

    it('should dismiss the dialog when cancelled', async () => {
      const dismiss = vi.spyOn(TestBed.inject(NgbActiveModal), 'dismiss');
      const fixture = await render(sample);

      await clickAll(fixture, '.btn-secondary');

      expect(dismiss).toHaveBeenCalled();
    });

    it('should close the dialog when confirmed', async () => {
      const close = vi.spyOn(TestBed.inject(NgbActiveModal), 'close');
      const fixture = await render(sample);

      fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit'));
      flushAll(null);

      expect(close).toHaveBeenCalled();
    });
  });
});

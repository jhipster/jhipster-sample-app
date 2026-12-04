import { beforeEach, describe, expect, it } from 'vitest';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { sampleWithNewData, sampleWithRequiredData } from '../operation.test-samples';

import { OperationFormService } from './operation-form.service';

describe('Operation Form Service', () => {
  let service: OperationFormService;

  beforeEach(() => {
    service = TestBed.inject(OperationFormService);
  });

  describe('Service methods', () => {
    describe('createOperationFormModel', () => {
      it('should create the model of a new entity', () => {
        const model = service.createOperationFormModel();

        expect(Object.keys(model)).toEqual(expect.arrayContaining(['id', 'date', 'description', 'amount', 'bankAccount', 'labels']));
      });

      it('should leave the dates and times of a new entity empty', () => {
        const model = service.createOperationFormModel();

        expect(model.date).toBe('');
      });

      it('passing IOperation without dates nor relationships should create a model with empty values', () => {
        const model = service.createOperationFormModel({
          ...sampleWithRequiredData,
          date: null,
          labels: null,
        });

        expect(model.date).toBe('');
        expect(model.labels).toEqual([]);
      });
    });

    describe('createOperationForm', () => {
      it('should create the form of the model', () => {
        const model = signal(service.createOperationFormModel(sampleWithRequiredData));

        const form = TestBed.runInInjectionContext(() => service.createOperationForm(model));

        expect(form().value()).toEqual(model());
      });

      it('should accept the values of an entity with its required data', () => {
        const entity = sampleWithRequiredData;
        const form = TestBed.runInInjectionContext(() => service.createOperationForm(signal(service.createOperationFormModel(entity))));

        expect(
          form()
            .errorSummary()
            .map(error => error.kind),
        ).toEqual([]);
        expect(form().valid()).toBe(true);
      });

      it('should keep the id readonly', () => {
        const form = TestBed.runInInjectionContext(() => service.createOperationForm(signal(service.createOperationFormModel())));

        expect(form.id().readonly()).toBe(true);
      });
    });

    describe('getOperation', () => {
      it('should return NewOperation for default Operation initial value', () => {
        const operation = service.getOperation(service.createOperationFormModel(sampleWithNewData));

        expect(operation).toMatchObject(sampleWithNewData);
      });

      it('should return NewOperation for empty Operation initial value', () => {
        const operation = service.getOperation(service.createOperationFormModel());

        expect(operation).toMatchObject({});
      });

      it('should return IOperation', () => {
        const operation = service.getOperation(service.createOperationFormModel(sampleWithRequiredData));

        expect(operation).toMatchObject(sampleWithRequiredData);
      });

      it('should keep the empty values of the edited entity', () => {
        const entity = {
          ...sampleWithRequiredData,
          description: '',
        };

        const operation = service.getOperation(service.createOperationFormModel(entity), entity);

        expect(operation.description).toBe('');
      });

      it('should return the empty values of an entity without them', () => {
        const entity = {
          ...sampleWithRequiredData,
          description: null,
        };

        const operation = service.getOperation(service.createOperationFormModel(entity), entity);

        expect(operation.description).toBeNull();
      });
    });
  });
});

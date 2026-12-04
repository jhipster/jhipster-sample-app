import { beforeEach, describe, expect, it } from 'vitest';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { sampleWithNewData, sampleWithRequiredData } from '../label.test-samples';

import { LabelFormService } from './label-form.service';

describe('Label Form Service', () => {
  let service: LabelFormService;

  beforeEach(() => {
    service = TestBed.inject(LabelFormService);
  });

  describe('Service methods', () => {
    describe('createLabelFormModel', () => {
      it('should create the model of a new entity', () => {
        const model = service.createLabelFormModel();

        expect(Object.keys(model)).toEqual(expect.arrayContaining(['id', 'label']));
      });
    });

    describe('createLabelForm', () => {
      it('should create the form of the model', () => {
        const model = signal(service.createLabelFormModel(sampleWithRequiredData));

        const form = TestBed.runInInjectionContext(() => service.createLabelForm(model));

        expect(form().value()).toEqual(model());
      });

      it('should accept the values of an entity with its required data', () => {
        const entity = sampleWithRequiredData;
        const form = TestBed.runInInjectionContext(() => service.createLabelForm(signal(service.createLabelFormModel(entity))));

        expect(
          form()
            .errorSummary()
            .map(error => error.kind),
        ).toEqual([]);
        expect(form().valid()).toBe(true);
      });

      it('should keep the id readonly', () => {
        const form = TestBed.runInInjectionContext(() => service.createLabelForm(signal(service.createLabelFormModel())));

        expect(form.id().readonly()).toBe(true);
      });
    });

    describe('getLabel', () => {
      it('should return NewLabel for default Label initial value', () => {
        const label = service.getLabel(service.createLabelFormModel(sampleWithNewData));

        expect(label).toMatchObject(sampleWithNewData);
      });

      it('should return NewLabel for empty Label initial value', () => {
        const label = service.getLabel(service.createLabelFormModel());

        expect(label).toMatchObject({});
      });

      it('should return ILabel', () => {
        const label = service.getLabel(service.createLabelFormModel(sampleWithRequiredData));

        expect(label).toMatchObject(sampleWithRequiredData);
      });
    });
  });
});

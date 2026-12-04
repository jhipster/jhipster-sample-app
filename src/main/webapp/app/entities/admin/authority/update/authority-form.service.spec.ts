import { beforeEach, describe, expect, it } from 'vitest';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { sampleWithNewData, sampleWithRequiredData } from '../authority.test-samples';

import { AuthorityFormService } from './authority-form.service';

describe('Authority Form Service', () => {
  let service: AuthorityFormService;

  beforeEach(() => {
    service = TestBed.inject(AuthorityFormService);
  });

  describe('Service methods', () => {
    describe('createAuthorityFormModel', () => {
      it('should create the model of a new entity', () => {
        const model = service.createAuthorityFormModel();

        expect(Object.keys(model)).toEqual(expect.arrayContaining(['name']));
      });
    });

    describe('createAuthorityForm', () => {
      it('should create the form of the model', () => {
        const model = signal(service.createAuthorityFormModel(sampleWithRequiredData));

        const form = TestBed.runInInjectionContext(() => service.createAuthorityForm(model, signal(false)));

        expect(form().value()).toEqual(model());
      });

      it('should accept the values of an entity with its required data', () => {
        const entity = sampleWithRequiredData;
        const form = TestBed.runInInjectionContext(() =>
          service.createAuthorityForm(signal(service.createAuthorityFormModel(entity)), signal(true)),
        );

        expect(
          form()
            .errorSummary()
            .map(error => error.kind),
        ).toEqual([]);
        expect(form().valid()).toBe(true);
      });

      it('should make the name readonly once an entity is edited', () => {
        const editing = signal(false);
        const form = TestBed.runInInjectionContext(() => service.createAuthorityForm(signal(service.createAuthorityFormModel()), editing));

        expect(form.name().readonly()).toBe(false);

        editing.set(true);

        expect(form.name().readonly()).toBe(true);
      });
    });

    describe('getAuthority', () => {
      it('should return NewAuthority for default Authority initial value', () => {
        const authority = service.getAuthority(service.createAuthorityFormModel(sampleWithNewData));

        expect(authority).toMatchObject(sampleWithNewData);
      });

      it('should return NewAuthority for empty Authority initial value', () => {
        const authority = service.getAuthority(service.createAuthorityFormModel());

        expect(authority).toMatchObject({});
      });

      it('should return IAuthority', () => {
        const authority = service.getAuthority(service.createAuthorityFormModel(sampleWithRequiredData));

        expect(authority).toMatchObject(sampleWithRequiredData);
      });
    });
  });
});

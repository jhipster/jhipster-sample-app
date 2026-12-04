import { beforeEach, describe, expect, it } from 'vitest';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { sampleWithNewData, sampleWithRequiredData } from '../user-management.test-samples';

import { UserManagementFormService } from './user-management-form.service';

describe('UserManagement Form Service', () => {
  let service: UserManagementFormService;

  beforeEach(() => {
    service = TestBed.inject(UserManagementFormService);
  });

  describe('Service methods', () => {
    describe('createUserManagementFormModel', () => {
      it('should create the model of a new entity', () => {
        const model = service.createUserManagementFormModel();

        expect(Object.keys(model)).toEqual(
          expect.arrayContaining([
            'id',
            'login',
            'firstName',
            'lastName',
            'email',
            'activated',
            'langKey',
            'imageUrl',
            'createdBy',
            'createdDate',
            'lastModifiedBy',
            'lastModifiedDate',
            'authorities',
          ]),
        );
      });

      it('should leave the dates and times of a new entity empty', () => {
        const model = service.createUserManagementFormModel();

        expect(model.createdDate).toBe('');
        expect(model.lastModifiedDate).toBe('');
      });

      it('passing IUserManagement without dates nor relationships should create a model with empty values', () => {
        const model = service.createUserManagementFormModel({
          ...sampleWithRequiredData,
          createdDate: null,
          lastModifiedDate: null,
          authorities: null,
        });

        expect(model.createdDate).toBe('');
        expect(model.lastModifiedDate).toBe('');
        expect(model.authorities).toEqual([]);
      });
    });

    describe('createUserManagementForm', () => {
      it('should create the form of the model', () => {
        const model = signal(service.createUserManagementFormModel(sampleWithRequiredData));

        const form = TestBed.runInInjectionContext(() => service.createUserManagementForm(model));

        expect(form().value()).toEqual(model());
      });

      it('should accept the values of an entity with its required data, false booleans included', () => {
        const entity = {
          ...sampleWithRequiredData,
          activated: false,
        };
        const form = TestBed.runInInjectionContext(() =>
          service.createUserManagementForm(signal(service.createUserManagementFormModel(entity))),
        );

        expect(
          form()
            .errorSummary()
            .map(error => error.kind),
        ).toEqual([]);
        expect(form().valid()).toBe(true);
      });
    });

    describe('getUserManagement', () => {
      it('should return NewUserManagement for default UserManagement initial value', () => {
        const userManagement = service.getUserManagement(service.createUserManagementFormModel(sampleWithNewData));

        expect(userManagement).toMatchObject(sampleWithNewData);
      });

      it('should return NewUserManagement for empty UserManagement initial value', () => {
        const userManagement = service.getUserManagement(service.createUserManagementFormModel());

        expect(userManagement).toMatchObject({});
      });

      it('should return IUserManagement', () => {
        const userManagement = service.getUserManagement(service.createUserManagementFormModel(sampleWithRequiredData));

        expect(userManagement).toMatchObject(sampleWithRequiredData);
      });

      it('should keep the empty values of the edited entity', () => {
        const entity = {
          ...sampleWithRequiredData,
          firstName: '',
          lastName: '',
          activated: null,
          imageUrl: '',
          createdBy: '',
          lastModifiedBy: '',
        };

        const userManagement = service.getUserManagement(service.createUserManagementFormModel(entity), entity);

        expect(userManagement.firstName).toBe('');
        expect(userManagement.lastName).toBe('');
        expect(userManagement.activated).toBeNull();
        expect(userManagement.imageUrl).toBe('');
        expect(userManagement.createdBy).toBe('');
        expect(userManagement.lastModifiedBy).toBe('');
      });

      it('should return the empty values of an entity without them', () => {
        const entity = {
          ...sampleWithRequiredData,
          firstName: null,
          lastName: null,
          activated: false,
          imageUrl: null,
          createdBy: null,
          lastModifiedBy: null,
        };

        const userManagement = service.getUserManagement(service.createUserManagementFormModel(entity), entity);

        expect(userManagement.firstName).toBeNull();
        expect(userManagement.lastName).toBeNull();
        expect(userManagement.activated).toBe(false);
        expect(userManagement.imageUrl).toBeNull();
        expect(userManagement.createdBy).toBeNull();
        expect(userManagement.lastModifiedBy).toBeNull();
      });
    });
  });
});

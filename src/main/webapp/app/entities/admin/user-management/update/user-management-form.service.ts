import { Service, WritableSignal } from '@angular/core';
import { FieldTree, FormOptions, email, form, maxLength, minLength, pattern, readonly, required } from '@angular/forms/signals';

import dayjs from 'dayjs/esm';

import { DATE_TIME_FORMAT } from 'app/config';
import { keepEmptyBoolean, keepEmptyText } from 'app/shared/form';
import { IUserManagement, NewUserManagement } from '../user-management.model';

/**
 * A partial Type with required key is used as form input.
 */
type PartialWithRequiredKeyOf<T extends { login: unknown }> = Partial<Omit<T, 'login'>> & { login: T['login'] };

/**
 * Type for the createFormModel argument.
 * It accepts IUserManagement for edit and NewUserManagementFormInput for create.
 */
type UserManagementFormInput = IUserManagement | PartialWithRequiredKeyOf<NewUserManagement>;

type UserManagementFormDefaults = Pick<NewUserManagement, 'login' | 'activated' | 'langKey' | 'authorities'>;

/**
 * The value of the form: the text fields are strings, empty when the entity has no value, and the dates and times
 * are the text of their inputs.
 */
export type UserManagementFormModel = {
  id: NonNullable<IUserManagement['id']> | null;
  login: string;
  firstName: string;
  lastName: string;
  email: string;
  activated: boolean;
  langKey: string;
  imageUrl: string;
  createdBy: string;
  createdDate: string;
  lastModifiedBy: string;
  lastModifiedDate: string;
  authorities: NonNullable<IUserManagement['authorities']>;
};

export type UserManagementForm = FieldTree<UserManagementFormModel>;

@Service()
export class UserManagementFormService {
  createUserManagementFormModel(userManagement?: UserManagementFormInput): UserManagementFormModel {
    const value: Partial<IUserManagement> | Partial<NewUserManagement> = { ...this.getFormDefaults(), ...userManagement };
    return {
      id: value.id ?? null,
      login: value.login ?? '',
      firstName: value.firstName ?? '',
      lastName: value.lastName ?? '',
      email: value.email ?? '',
      activated: value.activated ?? false,
      langKey: value.langKey ?? '',
      imageUrl: value.imageUrl ?? '',
      createdBy: value.createdBy ?? '',
      createdDate: value.createdDate ? dayjs(value.createdDate).format(DATE_TIME_FORMAT) : '',
      lastModifiedBy: value.lastModifiedBy ?? '',
      lastModifiedDate: value.lastModifiedDate ? dayjs(value.lastModifiedDate).format(DATE_TIME_FORMAT) : '',
      authorities: value.authorities ?? [],
    };
  }

  /**
   * The form of the model, its validation included, created in an injection context.
   */
  createUserManagementForm(
    model: WritableSignal<UserManagementFormModel>,
    options: FormOptions<UserManagementFormModel> = {},
  ): UserManagementForm {
    return form(
      model,
      path => {
        readonly(path.id);
        required(path.login);
        maxLength(path.login, 50);
        pattern(path.login, new RegExp('^[a-zA-Z0-9!$&*+=?^_`{|}~.-]+@[a-zA-Z0-9-]+(?:\\.[a-zA-Z0-9-]+)*$|^[_.@A-Za-z0-9-]+$')); // NOSONAR
        maxLength(path.firstName, 50);
        maxLength(path.lastName, 50);
        required(path.email);
        email(path.email);
        minLength(path.email, 5);
        maxLength(path.email, 191);
        minLength(path.langKey, 2);
        maxLength(path.langKey, 10);
        maxLength(path.imageUrl, 256);
        readonly(path.createdBy);
        readonly(path.createdDate);
        readonly(path.lastModifiedBy);
        readonly(path.lastModifiedDate);
      },
      options,
    );
  }

  /**
   * The entity of the form. An empty value of the form keeps the empty value of the edited entity, a null one included.
   */
  getUserManagement(model: UserManagementFormModel, userManagement?: UserManagementFormInput | null): IUserManagement | NewUserManagement {
    return {
      id: model.id,
      login: model.login || null,
      firstName: keepEmptyText(model.firstName, userManagement?.firstName),
      lastName: keepEmptyText(model.lastName, userManagement?.lastName),
      email: model.email || null,
      activated: keepEmptyBoolean(model.activated, userManagement?.activated),
      langKey: model.langKey || null,
      imageUrl: keepEmptyText(model.imageUrl, userManagement?.imageUrl),
      createdBy: keepEmptyText(model.createdBy, userManagement?.createdBy),
      createdDate: model.createdDate ? dayjs(model.createdDate, DATE_TIME_FORMAT).toJSON() : null,
      lastModifiedBy: keepEmptyText(model.lastModifiedBy, userManagement?.lastModifiedBy),
      lastModifiedDate: model.lastModifiedDate ? dayjs(model.lastModifiedDate, DATE_TIME_FORMAT).toJSON() : null,
      authorities: model.authorities,
    };
  }

  private getFormDefaults(): UserManagementFormDefaults {
    return {
      login: null,
      activated: true,
      langKey: 'en',
      authorities: [],
    };
  }
}

import { Service, Signal, WritableSignal } from '@angular/core';
import { FieldTree, FormOptions, form, maxLength, readonly, required } from '@angular/forms/signals';

import { IAuthority, NewAuthority } from '../authority.model';

/**
 * A partial Type with required key is used as form input.
 */
type PartialWithRequiredKeyOf<T extends { name: unknown }> = Partial<Omit<T, 'name'>> & { name: T['name'] };

/**
 * Type for the createFormModel argument.
 * It accepts IAuthority for edit and NewAuthorityFormInput for create.
 */
type AuthorityFormInput = IAuthority | PartialWithRequiredKeyOf<NewAuthority>;

type AuthorityFormDefaults = Pick<NewAuthority, 'name'>;

/**
 * The value of the form: the text fields are strings, empty when the entity has no value, and the dates and times
 * are the text of their inputs.
 */
export type AuthorityFormModel = {
  name: string;
};

export type AuthorityForm = FieldTree<AuthorityFormModel>;

@Service()
export class AuthorityFormService {
  createAuthorityFormModel(authority?: AuthorityFormInput): AuthorityFormModel {
    const value: Partial<IAuthority> | Partial<NewAuthority> = { ...this.getFormDefaults(), ...authority };
    return {
      name: value.name ?? '',
    };
  }

  /**
   * The form of the model, its validation included, created in an injection context.
   */
  createAuthorityForm(
    model: WritableSignal<AuthorityFormModel>,
    editing: Signal<boolean>,
    options: FormOptions<AuthorityFormModel> = {},
  ): AuthorityForm {
    return form(
      model,
      path => {
        readonly(path.name, { when: () => editing() });
        required(path.name);
        maxLength(path.name, 50);
      },
      options,
    );
  }

  getAuthority(model: AuthorityFormModel): NewAuthority {
    return {
      name: model.name || null,
    } as NewAuthority;
  }

  private getFormDefaults(): AuthorityFormDefaults {
    return {
      name: null,
    };
  }
}

import { Service, WritableSignal } from '@angular/core';
import { FieldTree, FormOptions, form, readonly, required } from '@angular/forms/signals';

import { IBankAccount, NewBankAccount } from '../bank-account.model';

/**
 * A partial Type with required key is used as form input.
 */
type PartialWithRequiredKeyOf<T extends { id: unknown }> = Partial<Omit<T, 'id'>> & { id: T['id'] };

/**
 * Type for the createFormModel argument.
 * It accepts IBankAccount for edit and NewBankAccountFormInput for create.
 */
type BankAccountFormInput = IBankAccount | PartialWithRequiredKeyOf<NewBankAccount>;

type BankAccountFormDefaults = Pick<NewBankAccount, 'id'>;

/**
 * The value of the form: the text fields are strings, empty when the entity has no value, and the dates and times
 * are the text of their inputs.
 */
export type BankAccountFormModel = {
  id: IBankAccount['id'] | NewBankAccount['id'];
  name: string;
  balance: NonNullable<IBankAccount['balance']> | null;
  user: NonNullable<IBankAccount['user']> | null;
};

export type BankAccountForm = FieldTree<BankAccountFormModel>;

@Service()
export class BankAccountFormService {
  createBankAccountFormModel(bankAccount?: BankAccountFormInput): BankAccountFormModel {
    const value: Partial<IBankAccount> | Partial<NewBankAccount> = { ...this.getFormDefaults(), ...bankAccount };
    return {
      id: value.id ?? null,
      name: value.name ?? '',
      balance: value.balance ?? null,
      user: value.user ?? null,
    };
  }

  /**
   * The form of the model, its validation included, created in an injection context.
   */
  createBankAccountForm(model: WritableSignal<BankAccountFormModel>, options: FormOptions<BankAccountFormModel> = {}): BankAccountForm {
    return form(
      model,
      path => {
        readonly(path.id);
        required(path.name);
        required(path.balance);
      },
      options,
    );
  }

  getBankAccount(model: BankAccountFormModel): IBankAccount | NewBankAccount {
    return {
      id: model.id,
      name: model.name || null,
      balance: model.balance,
      user: model.user,
    };
  }

  private getFormDefaults(): BankAccountFormDefaults {
    return {
      id: null,
    };
  }
}

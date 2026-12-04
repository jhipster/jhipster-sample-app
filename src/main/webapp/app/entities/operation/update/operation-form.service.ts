import { Service, WritableSignal } from '@angular/core';
import { FieldTree, FormOptions, form, readonly, required } from '@angular/forms/signals';

import dayjs from 'dayjs/esm';

import { DATE_TIME_FORMAT } from 'app/config';
import { keepEmptyText } from 'app/shared/form';
import { IOperation, NewOperation } from '../operation.model';

/**
 * A partial Type with required key is used as form input.
 */
type PartialWithRequiredKeyOf<T extends { id: unknown }> = Partial<Omit<T, 'id'>> & { id: T['id'] };

/**
 * Type for the createFormModel argument.
 * It accepts IOperation for edit and NewOperationFormInput for create.
 */
type OperationFormInput = IOperation | PartialWithRequiredKeyOf<NewOperation>;

type OperationFormDefaults = Pick<NewOperation, 'id' | 'labels'>;

/**
 * The value of the form: the text fields are strings, empty when the entity has no value, and the dates and times
 * are the text of their inputs.
 */
export type OperationFormModel = {
  id: IOperation['id'] | NewOperation['id'];
  date: string;
  description: string;
  amount: NonNullable<IOperation['amount']> | null;
  bankAccount: NonNullable<IOperation['bankAccount']> | null;
  labels: NonNullable<IOperation['labels']>;
};

export type OperationForm = FieldTree<OperationFormModel>;

@Service()
export class OperationFormService {
  createOperationFormModel(operation?: OperationFormInput): OperationFormModel {
    const value: Partial<IOperation> | Partial<NewOperation> = { ...this.getFormDefaults(), ...operation };
    return {
      id: value.id ?? null,
      date: value.date ? dayjs(value.date).format(DATE_TIME_FORMAT) : '',
      description: value.description ?? '',
      amount: value.amount ?? null,
      bankAccount: value.bankAccount ?? null,
      labels: value.labels ?? [],
    };
  }

  /**
   * The form of the model, its validation included, created in an injection context.
   */
  createOperationForm(model: WritableSignal<OperationFormModel>, options: FormOptions<OperationFormModel> = {}): OperationForm {
    return form(
      model,
      path => {
        readonly(path.id);
        required(path.date);
        required(path.amount);
      },
      options,
    );
  }

  /**
   * The entity of the form. An empty value of the form keeps the empty value of the edited entity, a null one included.
   */
  getOperation(model: OperationFormModel, operation?: OperationFormInput | null): IOperation | NewOperation {
    return {
      id: model.id,
      date: model.date ? dayjs(model.date, DATE_TIME_FORMAT).toJSON() : null,
      description: keepEmptyText(model.description, operation?.description),
      amount: model.amount,
      bankAccount: model.bankAccount,
      labels: model.labels,
    };
  }

  private getFormDefaults(): OperationFormDefaults {
    return {
      id: null,
      labels: [],
    };
  }
}

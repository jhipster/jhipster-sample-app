import { Service, WritableSignal } from '@angular/core';
import { FieldTree, FormOptions, form, minLength, readonly, required } from '@angular/forms/signals';

import { ILabel, NewLabel } from '../label.model';

/**
 * A partial Type with required key is used as form input.
 */
type PartialWithRequiredKeyOf<T extends { id: unknown }> = Partial<Omit<T, 'id'>> & { id: T['id'] };

/**
 * Type for the createFormModel argument.
 * It accepts ILabel for edit and NewLabelFormInput for create.
 */
type LabelFormInput = ILabel | PartialWithRequiredKeyOf<NewLabel>;

type LabelFormDefaults = Pick<NewLabel, 'id'>;

/**
 * The value of the form: the text fields are strings, empty when the entity has no value, and the dates and times
 * are the text of their inputs.
 */
export type LabelFormModel = {
  id: ILabel['id'] | NewLabel['id'];
  label: string;
};

export type LabelForm = FieldTree<LabelFormModel>;

@Service()
export class LabelFormService {
  createLabelFormModel(label?: LabelFormInput): LabelFormModel {
    const value: Partial<ILabel> | Partial<NewLabel> = { ...this.getFormDefaults(), ...label };
    return {
      id: value.id ?? null,
      label: value.label ?? '',
    };
  }

  /**
   * The form of the model, its validation included, created in an injection context.
   */
  createLabelForm(model: WritableSignal<LabelFormModel>, options: FormOptions<LabelFormModel> = {}): LabelForm {
    return form(
      model,
      path => {
        readonly(path.id);
        required(path.label);
        minLength(path.label, 3);
      },
      options,
    );
  }

  getLabel(model: LabelFormModel): ILabel | NewLabel {
    return {
      id: model.id,
      label: model.label || null,
    };
  }

  private getFormDefaults(): LabelFormDefaults {
    return {
      id: null,
    };
  }
}

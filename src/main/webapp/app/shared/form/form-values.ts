/**
 * The value of a text field of a form for its entity: the text of the form, else the empty value of the edited entity,
 * an empty string kept and null otherwise.
 */
export const keepEmptyText = (value: string, edited: string | null | undefined): string | null => value || (edited === '' ? '' : null);

/**
 * The value of a boolean field of a form for its entity: true when checked, else the empty value of the edited entity,
 * null kept and false otherwise.
 */
export const keepEmptyBoolean = (value: boolean, edited: boolean | null | undefined): boolean | null =>
  value || (edited === null ? null : false);

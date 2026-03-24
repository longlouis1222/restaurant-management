import { AbstractControl, FormGroup } from '@angular/forms';
import { BaseServerSideList } from './base-server-side-list';

type ValidationKey = 'required' | 'maxlength' | 'min' | 'max' | 'pattern';

export type ValidationMessageMap = Record<
  string,
  Partial<Record<ValidationKey, string>> & { default?: string }
>;

export abstract class BaseFormValidation<
  TItem,
  TResponseItem,
  TId extends string | number = string,
> extends BaseServerSideList<TItem, TResponseItem, TId> {
  protected abstract getValidationForm(): FormGroup;

  protected getValidationMessages(): ValidationMessageMap {
    return {};
  }

  protected isSubmittedForValidation(): boolean {
    return false;
  }

  isControlInvalid(controlName: string): boolean {
    const control: AbstractControl | null = this.getValidationForm().get(controlName);
    return !!control && control.invalid && (control.touched || this.isSubmittedForValidation());
  }

  getControlError(controlName: string): string {
    const control: AbstractControl | null = this.getValidationForm().get(controlName);
    if (!control || !control.errors) {
      return '';
    }

    const messages = this.getValidationMessages()[controlName] ?? {};
    const errorKeys = Object.keys(control.errors) as ValidationKey[];

    for (const key of errorKeys) {
      if (messages[key]) {
        return messages[key] as string;
      }
    }

    return messages.default ?? 'Gia tri khong hop le';
  }
}

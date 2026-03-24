import { FormGroup } from '@angular/forms';
import { Observable, takeUntil } from 'rxjs';
import { BaseFormValidation } from './base-form-validation';

export abstract class BaseCrudDrawerForm<
  TItem,
  TResponseItem,
  TCreate,
  TUpdate,
  TId extends string | number = string,
> extends BaseFormValidation<TItem, TResponseItem, TId> {
  isVisibleDrawer = false;
  isCreateMode = true;
  isSaving = false;
  submitted = false;

  private editingId: TId | null = null;

  protected abstract getDrawerForm(): FormGroup;
  protected abstract getDefaultFormValue(): Record<string, unknown>;
  protected abstract patchFormForEdit(item: TItem): void;
  protected abstract afterOpenCreate(): void;

  protected abstract buildCreatePayload(): TCreate;
  protected abstract buildUpdatePayload(): TUpdate;

  protected abstract createRequest(payload: TCreate): Observable<unknown>;
  protected abstract updateRequest(id: TId, payload: TUpdate): Observable<unknown>;

  protected abstract onSubmitSucceeded(isCreateMode: boolean): void;
  protected abstract onSubmitFailed(isCreateMode: boolean): void;

  openCreateDrawer(): void {
    this.isCreateMode = true;
    this.editingId = null;
    this.submitted = false;
    this.getDrawerForm().reset(this.getDefaultFormValue());
    this.afterOpenCreate();
    this.isVisibleDrawer = true;
  }

  openEditDrawer(item: TItem): void {
    this.isCreateMode = false;
    this.editingId = this.getItemId(item);
    this.submitted = false;
    this.patchFormForEdit(item);
    this.isVisibleDrawer = true;
  }

  close(): void {
    this.isVisibleDrawer = false;
    this.isSaving = false;
    this.submitted = false;
  }

  submitForm(): void {
    this.submitted = true;
    const form = this.getDrawerForm();

    if (form.invalid) {
      form.markAllAsTouched();
      return;
    }

    const request$ = this.isCreateMode
      ? this.createRequest(this.buildCreatePayload())
      : this.updateRequest(this.getEditingId(), this.buildUpdatePayload());

    this.isSaving = true;
    request$.pipe(takeUntil(this.destroy$)).subscribe({
      next: () => {
        this.close();
        this.onSubmitSucceeded(this.isCreateMode);
      },
      error: () => {
        this.onSubmitFailed(this.isCreateMode);
        this.isSaving = false;
      },
    });
  }

  protected override getValidationForm(): FormGroup {
    return this.getDrawerForm();
  }

  protected override isSubmittedForValidation(): boolean {
    return this.submitted;
  }

  private getEditingId(): TId {
    if (this.editingId === null) {
      throw new Error('Editing id is missing');
    }

    return this.editingId;
  }
}

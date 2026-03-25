import { AfterViewInit, Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { SharedModule } from '../../../shared/shared.module';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import {
  CreateIngredientDto,
  IngredientApiService,
  IngredientEntity,
  IngredientListRequest,
  UpdateIngredientDto,
} from '../../../shared/services/ingredient-api.service';
import { finalize, Observable, takeUntil } from 'rxjs';
import { BaseCrudDrawerForm } from '../../../core/components/base-crud-drawer-form';
import { ValidationMessageMap } from '../../../core/components/base-form-validation';
import { ApiPageRequest, ApiPageResponse } from '../../../core/models';

interface IngredientItem {
  maNguyenLieu: string;
  tenNguyenLieu: string;
  donViTinh: string;
  giaNhap: number;
}

@Component({
  selector: 'app-ingredient',
  imports: [SharedModule],
  templateUrl: './ingredient.html',
  styleUrl: './ingredient.scss',
})
export class Ingredient
  extends BaseCrudDrawerForm<
    IngredientItem,
    IngredientEntity,
    CreateIngredientDto,
    UpdateIngredientDto,
    string
  >
  implements OnInit, AfterViewInit
{
  ingredientForm!: FormGroup;

  private readonly defaultFormValue = {
    maNguyenLieu: '',
    tenNguyenLieu: '',
    donViTinh: '',
    giaNhap: null,
  };

  constructor(
    private fb: FormBuilder,
    private notification: NzNotificationService,
    private ingredientApiService: IngredientApiService,
  ) {
    super();
  }

  ngOnInit(): void {
    this.initForm();
    this.initServerSideList();
  }

  ngAfterViewInit(): void {
    setTimeout(() => this.loadList(), 0);
  }

  initForm(): void {
    this.ingredientForm = this.fb.group({
      maNguyenLieu: ['', [Validators.required, Validators.maxLength(20)]],
      tenNguyenLieu: ['', [Validators.required, Validators.maxLength(150)]],
      donViTinh: ['', [Validators.required, Validators.maxLength(20)]],
      giaNhap: [null, [Validators.required, Validators.min(0)]],
    });
  }

  protected fetchList(payload: ApiPageRequest): Observable<ApiPageResponse<IngredientEntity>> {
    return this.ingredientApiService.list(payload as IngredientListRequest);
  }

  protected mapListItem(item: IngredientEntity): IngredientItem {
    return {
      maNguyenLieu: item.maNguyenLieu,
      tenNguyenLieu: item.tenNguyenLieu,
      donViTinh: item.donViTinh,
      giaNhap: item.giaNhap,
    };
  }

  protected onLoadListError(): void {
    this.notification.error('Lỗi', 'Không tải được danh sách nguyên liệu');
  }

  deleteSelected(): void {
    const ids = Array.from(this.setOfCheckedId);
    const selectedCount = ids.length;
    if (selectedCount === 0) {
      this.notification.create('warning', 'Cảnh báo', 'Chưa có bản ghi nào được chọn');
      return;
    }

    this.isLoadingSubject.next(true);
    this.ingredientApiService
      .removeMany(ids)
      .pipe(
        finalize(() => this.isLoadingSubject.next(false)),
        takeUntil(this.destroy$),
      )
      .subscribe({
        next: () => {
          this.clearSelection();
          this.notification.success('Thành công', `${selectedCount} bản ghi đã được xóa`);
          this.loadList();
        },
        error: () => {
          this.notification.error('Lỗi', 'Không thể xóa các bản ghi đã chọn');
        },
      });
  }

  addNew(): void {
    this.openCreateDrawer();
  }

  protected buildCreatePayload(): CreateIngredientDto {
    const raw = this.ingredientForm.getRawValue();
    return {
      maNguyenLieu: String(raw.maNguyenLieu || ''),
      tenNguyenLieu: String(raw.tenNguyenLieu || ''),
      donViTinh: String(raw.donViTinh || ''),
      giaNhap: Number(raw.giaNhap || 0),
    };
  }

  protected buildUpdatePayload(): UpdateIngredientDto {
    const raw = this.ingredientForm.getRawValue();
    return {
      tenNguyenLieu: String(raw.tenNguyenLieu || ''),
      donViTinh: String(raw.donViTinh || ''),
      giaNhap: Number(raw.giaNhap || 0),
    };
  }

  protected getItemId(item: IngredientItem): string {
    return item.maNguyenLieu;
  }

  protected getDrawerForm(): FormGroup {
    return this.ingredientForm;
  }

  protected getDefaultFormValue(): Record<string, unknown> {
    return this.defaultFormValue;
  }

  protected patchFormForEdit(item: IngredientItem): void {
    this.ingredientForm.reset({
      maNguyenLieu: item.maNguyenLieu,
      tenNguyenLieu: item.tenNguyenLieu,
      donViTinh: item.donViTinh,
      giaNhap: item.giaNhap,
    });
    this.ingredientForm.get('maNguyenLieu')?.disable();
  }

  protected afterOpenCreate(): void {
    this.ingredientForm.get('maNguyenLieu')?.enable();
  }

  protected createRequest(payload: CreateIngredientDto): Observable<unknown> {
    return this.ingredientApiService.create(payload);
  }

  protected updateRequest(id: string, payload: UpdateIngredientDto): Observable<unknown> {
    return this.ingredientApiService.update(id, payload);
  }

  protected onSubmitSucceeded(isCreateMode: boolean): void {
    this.notification.success(
      'Thành công',
      isCreateMode ? 'Đã thêm nguyên liệu mới' : 'Đã cập nhật nguyên liệu',
    );
    this.loadList();
  }

  protected onSubmitFailed(isCreateMode: boolean): void {
    this.notification.error(
      'Lỗi',
      isCreateMode ? 'Không thể thêm nguyên liệu' : 'Không thể cập nhật nguyên liệu',
    );
  }

  protected override getValidationMessages(): ValidationMessageMap {
    return {
      maNguyenLieu: {
        required: 'Trường này là bắt buộc',
        maxlength: 'Tối đa 20 ký tự',
      },
      tenNguyenLieu: {
        required: 'Trường này là bắt buộc',
        maxlength: 'Tối đa 150 ký tự',
      },
      donViTinh: {
        required: 'Trường này là bắt buộc',
        maxlength: 'Tối đa 20 ký tự',
      },
      giaNhap: {
        required: 'Trường này là bắt buộc',
        min: 'Giá trị phải lớn hơn hoặc bằng 0',
      },
    };
  }
}

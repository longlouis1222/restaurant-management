import { AfterViewInit, Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { SharedModule } from '../../../shared/shared.module';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import {
  CreateFoodGroupDto,
  FoodGroupApiService,
  FoodGroupEntity,
  FoodGroupListRequest,
  UpdateFoodGroupDto,
} from '../../../shared/services/food-group-api.service';
import { finalize, Observable, takeUntil } from 'rxjs';
import { BaseCrudDrawerForm } from '../../../core/components/base-crud-drawer-form';
import { ValidationMessageMap } from '../../../core/components/base-form-validation';
import { ApiPageRequest, ApiPageResponse } from '../../../core/models';

interface FoodGroupItem {
  maNhomMon: string;
  tenNhomMon: string;
  moTa: string;
}

@Component({
  selector: 'app-food-group',
  imports: [SharedModule],
  templateUrl: './food-group.html',
  styleUrl: './food-group.scss',
})
export class FoodGroup
  extends BaseCrudDrawerForm<
    FoodGroupItem,
    FoodGroupEntity,
    CreateFoodGroupDto,
    UpdateFoodGroupDto,
    string
  >
  implements OnInit, AfterViewInit
{
  foodGroupForm!: FormGroup;

  private readonly defaultFormValue = {
    maNhomMon: '',
    tenNhomMon: '',
    moTa: '',
  };

  constructor(
    private fb: FormBuilder,
    private notification: NzNotificationService,
    private foodGroupApiService: FoodGroupApiService,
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
    this.foodGroupForm = this.fb.group({
      maNhomMon: ['', [Validators.required, Validators.maxLength(10)]],
      tenNhomMon: ['', [Validators.required, Validators.maxLength(100)]],
      moTa: ['', [Validators.maxLength(255)]],
    });
  }

  protected fetchList(payload: ApiPageRequest): Observable<ApiPageResponse<FoodGroupEntity>> {
    return this.foodGroupApiService.list(payload as FoodGroupListRequest);
  }

  protected mapListItem(item: FoodGroupEntity): FoodGroupItem {
    return {
      maNhomMon: item.maNhomMon,
      tenNhomMon: item.tenNhomMon,
      moTa: item.moTa ?? '',
    };
  }

  protected onLoadListError(): void {
    this.notification.error('Lỗi', 'Không tải được danh sách nhóm món ăn');
  }

  deleteSelected(): void {
    const ids = Array.from(this.setOfCheckedId);
    const selectedCount = ids.length;
    if (selectedCount === 0) {
      this.notification.create('warning', 'Cảnh báo', 'Chưa có bản ghi nào được chọn');
      return;
    }

    this.isLoadingSubject.next(true);
    this.foodGroupApiService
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

  protected buildCreatePayload(): CreateFoodGroupDto {
    const raw = this.foodGroupForm.getRawValue();
    return {
      maNhomMon: String(raw.maNhomMon || ''),
      tenNhomMon: String(raw.tenNhomMon || ''),
      moTa: String(raw.moTa || ''),
    };
  }

  protected buildUpdatePayload(): UpdateFoodGroupDto {
    const raw = this.foodGroupForm.getRawValue();
    return {
      tenNhomMon: String(raw.tenNhomMon || ''),
      moTa: String(raw.moTa || ''),
    };
  }

  protected getItemId(item: FoodGroupItem): string {
    return item.maNhomMon;
  }

  protected getDrawerForm(): FormGroup {
    return this.foodGroupForm;
  }

  protected getDefaultFormValue(): Record<string, unknown> {
    return this.defaultFormValue;
  }

  protected patchFormForEdit(item: FoodGroupItem): void {
    this.foodGroupForm.reset({
      maNhomMon: item.maNhomMon,
      tenNhomMon: item.tenNhomMon,
      moTa: item.moTa,
    });
    this.foodGroupForm.get('maNhomMon')?.disable();
  }

  protected afterOpenCreate(): void {
    this.foodGroupForm.get('maNhomMon')?.enable();
  }

  protected createRequest(payload: CreateFoodGroupDto): Observable<unknown> {
    return this.foodGroupApiService.create(payload);
  }

  protected updateRequest(id: string, payload: UpdateFoodGroupDto): Observable<unknown> {
    return this.foodGroupApiService.update(id, payload);
  }

  protected onSubmitSucceeded(isCreateMode: boolean): void {
    this.notification.success(
      'Thành công',
      isCreateMode ? 'Đã thêm nhóm món ăn mới' : 'Đã cập nhật nhóm món ăn',
    );
    this.loadList();
  }

  protected onSubmitFailed(isCreateMode: boolean): void {
    this.notification.error(
      'Lỗi',
      isCreateMode ? 'Không thể thêm nhóm món ăn' : 'Không thể cập nhật nhóm món ăn',
    );
  }

  protected override getValidationMessages(): ValidationMessageMap {
    return {
      maNhomMon: {
        required: 'Trường này là bắt buộc',
        maxlength: 'Tối đa 10 ký tự',
      },
      tenNhomMon: {
        required: 'Trường này là bắt buộc',
        maxlength: 'Tối đa 100 ký tự',
      },
      moTa: {
        maxlength: 'Tối đa 255 ký tự',
      },
    };
  }
}

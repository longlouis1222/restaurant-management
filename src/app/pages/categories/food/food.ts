import { AfterViewInit, Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { SharedModule } from '../../../shared/shared.module';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import {
  CreateFoodDto,
  FoodApiService,
  FoodEntity,
  FoodListRequest,
  UpdateFoodDto,
} from '../../../shared/services/food-api.service';
import {
  FoodGroupApiService,
  FoodGroupEntity,
  FoodGroupListRequest,
} from '../../../shared/services/food-group-api.service';
import { finalize, Observable, takeUntil } from 'rxjs';
import { BaseCrudDrawerForm } from '../../../core/components/base-crud-drawer-form';
import { ValidationMessageMap } from '../../../core/components/base-form-validation';
import { ApiPageRequest, ApiPageResponse } from '../../../core/models';

interface FoodItem {
  maMon: string;
  tenMon: string;
  donGia: number;
  thoiGianCheBien: number;
  maNhomMon: string;
}

@Component({
  selector: 'app-food',
  imports: [SharedModule],
  templateUrl: './food.html',
  styleUrl: './food.scss',
})
export class Food
  extends BaseCrudDrawerForm<FoodItem, FoodEntity, CreateFoodDto, UpdateFoodDto, string>
  implements OnInit, AfterViewInit
{
  foodForm!: FormGroup;
  foodGroupOptions: FoodGroupEntity[] = [];

  private readonly defaultFormValue = {
    maMon: '',
    tenMon: '',
    donGia: null,
    thoiGianCheBien: null,
    maNhomMon: null,
  };

  constructor(
    private fb: FormBuilder,
    private notification: NzNotificationService,
    private foodApiService: FoodApiService,
    private foodGroupApiService: FoodGroupApiService,
  ) {
    super();
  }

  ngOnInit(): void {
    this.initForm();
    this.initServerSideList();
    this.loadFoodGroupOptions();
  }

  ngAfterViewInit(): void {
    setTimeout(() => this.loadList(), 0);
  }

  initForm(): void {
    this.foodForm = this.fb.group({
      maMon: ['', [Validators.required, Validators.maxLength(20)]],
      tenMon: ['', [Validators.required, Validators.maxLength(150)]],
      donGia: [null, [Validators.required, Validators.min(0)]],
      thoiGianCheBien: [null, [Validators.required, Validators.min(1)]],
      maNhomMon: [null, [Validators.required]],
    });
  }

  protected fetchList(payload: ApiPageRequest): Observable<ApiPageResponse<FoodEntity>> {
    return this.foodApiService.list(payload as FoodListRequest);
  }

  protected mapListItem(item: FoodEntity): FoodItem {
    return {
      maMon: item.maMon,
      tenMon: item.tenMon,
      donGia: item.donGia,
      thoiGianCheBien: item.thoiGianCheBien,
      maNhomMon: item.maNhomMon,
    };
  }

  protected onLoadListError(): void {
    this.notification.error('Lỗi', 'Không tải được danh sách món ăn');
  }

  deleteSelected(): void {
    const ids = Array.from(this.setOfCheckedId);
    const selectedCount = ids.length;
    if (selectedCount === 0) {
      this.notification.create('warning', 'Cảnh báo', 'Chưa có bản ghi nào được chọn');
      return;
    }

    this.isLoadingSubject.next(true);
    this.foodApiService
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

  protected buildCreatePayload(): CreateFoodDto {
    const raw = this.foodForm.getRawValue();
    return {
      maMon: String(raw.maMon || ''),
      tenMon: String(raw.tenMon || ''),
      donGia: Number(raw.donGia || 0),
      thoiGianCheBien: Number(raw.thoiGianCheBien || 0),
      maNhomMon: String(raw.maNhomMon || ''),
    };
  }

  protected buildUpdatePayload(): UpdateFoodDto {
    const raw = this.foodForm.getRawValue();
    return {
      tenMon: String(raw.tenMon || ''),
      donGia: Number(raw.donGia || 0),
      thoiGianCheBien: Number(raw.thoiGianCheBien || 0),
      maNhomMon: String(raw.maNhomMon || ''),
    };
  }

  protected getItemId(item: FoodItem): string {
    return item.maMon;
  }

  protected getDrawerForm(): FormGroup {
    return this.foodForm;
  }

  protected getDefaultFormValue(): Record<string, unknown> {
    return this.defaultFormValue;
  }

  protected patchFormForEdit(item: FoodItem): void {
    this.foodForm.reset({
      maMon: item.maMon,
      tenMon: item.tenMon,
      donGia: item.donGia,
      thoiGianCheBien: item.thoiGianCheBien,
      maNhomMon: item.maNhomMon,
    });
    this.foodForm.get('maMon')?.disable();
  }

  protected afterOpenCreate(): void {
    this.foodForm.get('maMon')?.enable();
  }

  protected createRequest(payload: CreateFoodDto): Observable<unknown> {
    return this.foodApiService.create(payload);
  }

  protected updateRequest(id: string, payload: UpdateFoodDto): Observable<unknown> {
    return this.foodApiService.update(id, payload);
  }

  protected onSubmitSucceeded(isCreateMode: boolean): void {
    this.notification.success('Thành công', isCreateMode ? 'Đã thêm món ăn mới' : 'Đã cập nhật món ăn');
    this.loadList();
  }

  protected onSubmitFailed(isCreateMode: boolean): void {
    this.notification.error('Lỗi', isCreateMode ? 'Không thể thêm món ăn' : 'Không thể cập nhật món ăn');
  }

  protected override getValidationMessages(): ValidationMessageMap {
    return {
      maMon: {
        required: 'Trường này là bắt buộc',
        maxlength: 'Tối đa 20 ký tự',
      },
      tenMon: {
        required: 'Trường này là bắt buộc',
        maxlength: 'Tối đa 150 ký tự',
      },
      donGia: {
        required: 'Trường này là bắt buộc',
        min: 'Giá trị phải lớn hơn hoặc bằng 0',
      },
      thoiGianCheBien: {
        required: 'Trường này là bắt buộc',
        min: 'Giá trị phải lớn hơn 0',
      },
      maNhomMon: {
        required: 'Trường này là bắt buộc',
      },
    };
  }

  private loadFoodGroupOptions(): void {
    const payload: FoodGroupListRequest = {
      page: 0,
      size: 1000,
    };

    this.foodGroupApiService
      .list(payload)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          this.foodGroupOptions = response.data?.content ?? [];
        },
        error: () => {
          this.foodGroupOptions = [];
          this.notification.warning('Cảnh báo', 'Không tải được danh mục nhóm món ăn');
        },
      });
  }
}

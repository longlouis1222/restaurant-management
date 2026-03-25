import { AfterViewInit, Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { SharedModule } from '../../../shared/shared.module';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import {
  CreatePositionDto,
  PositionApiService,
  PositionEntity,
  PositionListRequest,
  UpdatePositionDto,
} from '../../../shared/services/position-api.service';
import { BaseCrudDrawerForm } from '../../../core/components/base-crud-drawer-form';
import { ValidationMessageMap } from '../../../core/components/base-form-validation';
import { ApiPageRequest, ApiPageResponse } from '../../../core/models';
import {
  SalaryApiService,
  SalaryEntity,
  SalaryListRequest,
} from '../../../shared/services/salary-api.service';
import { finalize, Observable, takeUntil } from 'rxjs';

interface PositionItem {
  maChucVu: string;
  tenChucVu: string;
  maLuong: string;
}

@Component({
  selector: 'app-position',
  imports: [SharedModule],
  templateUrl: './position.html',
  styleUrl: './position.scss',
})
export class Position
  extends BaseCrudDrawerForm<
    PositionItem,
    PositionEntity,
    CreatePositionDto,
    UpdatePositionDto,
    string
  >
  implements OnInit, AfterViewInit
{
  positionForm!: FormGroup;
  salaryOptions: string[] = [];

  private readonly defaultFormValue = {
    maChucVu: '',
    tenChucVu: '',
    maLuong: null,
  };

  constructor(
    private fb: FormBuilder,
    private notification: NzNotificationService,
    private positionApiService: PositionApiService,
    private salaryApiService: SalaryApiService,
  ) {
    super();
  }

  ngOnInit(): void {
    this.initForm();
    this.initServerSideList();
    this.loadSalaryOptions();
  }

  ngAfterViewInit(): void {
    setTimeout(() => this.loadList(), 0);
  }

  initForm(): void {
    this.positionForm = this.fb.group({
      maChucVu: ['', [Validators.required, Validators.maxLength(10)]],
      tenChucVu: ['', [Validators.required, Validators.maxLength(100)]],
      maLuong: [null, [Validators.required]],
    });
  }

  protected fetchList(payload: ApiPageRequest): Observable<ApiPageResponse<PositionEntity>> {
    return this.positionApiService.list(payload as PositionListRequest);
  }

  protected mapListItem(item: PositionEntity): PositionItem {
    return {
      maChucVu: item.maChucVu,
      tenChucVu: item.tenChucVu,
      maLuong: item.maLuong,
    };
  }

  protected onLoadListError(): void {
    this.notification.error('Lỗi', 'Không tải được danh sách chức vụ');
  }

  deleteSelected(): void {
    const ids = Array.from(this.setOfCheckedId);
    const selectedCount = ids.length;
    if (selectedCount === 0) {
      this.notification.create('warning', 'Cảnh báo', 'Chưa có bản ghi nào được chọn');
      return;
    }

    this.isLoadingSubject.next(true);
    this.positionApiService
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

  protected buildCreatePayload(): CreatePositionDto {
    const raw = this.positionForm.getRawValue();
    return {
      maChucVu: String(raw.maChucVu || ''),
      tenChucVu: String(raw.tenChucVu || ''),
      maLuong: String(raw.maLuong || ''),
    };
  }

  protected buildUpdatePayload(): UpdatePositionDto {
    const raw = this.positionForm.getRawValue();
    return {
      tenChucVu: String(raw.tenChucVu || ''),
      maLuong: String(raw.maLuong || ''),
    };
  }

  protected getItemId(item: PositionItem): string {
    return item.maChucVu;
  }

  protected getDrawerForm(): FormGroup {
    return this.positionForm;
  }

  protected getDefaultFormValue(): Record<string, unknown> {
    return this.defaultFormValue;
  }

  protected patchFormForEdit(item: PositionItem): void {
    this.positionForm.reset({
      maChucVu: item.maChucVu,
      tenChucVu: item.tenChucVu,
      maLuong: item.maLuong,
    });
    this.positionForm.get('maChucVu')?.disable();
  }

  protected afterOpenCreate(): void {
    this.positionForm.get('maChucVu')?.enable();
  }

  protected createRequest(payload: CreatePositionDto): Observable<unknown> {
    return this.positionApiService.create(payload);
  }

  protected updateRequest(id: string, payload: UpdatePositionDto): Observable<unknown> {
    return this.positionApiService.update(id, payload);
  }

  protected onSubmitSucceeded(isCreateMode: boolean): void {
    this.notification.success(
      'Thành công',
      isCreateMode ? 'Đã thêm chức vụ mới' : 'Đã cập nhật chức vụ',
    );
    this.loadList();
  }

  protected onSubmitFailed(isCreateMode: boolean): void {
    this.notification.error('Lỗi', isCreateMode ? 'Không thể thêm chức vụ' : 'Không thể cập nhật chức vụ');
  }

  protected override getValidationMessages(): ValidationMessageMap {
    return {
      maChucVu: {
        required: 'Trường này là bắt buộc',
        maxlength: 'Tối đa 10 ký tự',
      },
      tenChucVu: {
        required: 'Trường này là bắt buộc',
        maxlength: 'Tối đa 100 ký tự',
      },
      maLuong: {
        required: 'Trường này là bắt buộc',
      },
    };
  }

  private loadSalaryOptions(): void {
    const payload: SalaryListRequest = {
      page: 0,
      size: 1000,
    };

    this.salaryApiService
      .list(payload)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          const items: SalaryEntity[] = response.data?.content ?? [];
          this.salaryOptions = items.map((salary) => salary.maLuong);
        },
        error: () => {
          this.salaryOptions = [];
          this.notification.warning('Cảnh báo', 'Không tải được danh mục lương');
        },
      });
  }
}

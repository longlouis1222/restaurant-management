import { AfterViewInit, Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { SharedModule } from '../../../shared/shared.module';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import {
  SalaryApiService,
  CreateSalaryDto,
  SalaryListRequest,
  SalaryEntity,
  UpdateSalaryDto,
} from '../../../shared/services/salary-api.service';
import { finalize, Observable, takeUntil } from 'rxjs';
import { BaseCrudDrawerForm } from '../../../core/components/base-crud-drawer-form';
import { ValidationMessageMap } from '../../../core/components/base-form-validation';
import { ApiPageRequest, ApiPageResponse } from '../../../core/models';

interface SalaryItem {
  maLuong: string;
  mucLuong: number;
  thuong: number;
  ngayCongThang: number;
  ngayCongThucTe: number;
  phat: number;
  ghiChu?: string;
}

@Component({
  selector: 'app-salary',
  imports: [SharedModule],
  templateUrl: './salary.html',
  styleUrl: './salary.scss',
})
export class Salary
  extends BaseCrudDrawerForm<SalaryItem, SalaryEntity, CreateSalaryDto, UpdateSalaryDto, string>
  implements OnInit, AfterViewInit
{
  // form
  salaryForm!: FormGroup;
  private readonly defaultFormValue = {
    maLuong: '',
    mucLuong: null,
    ngayCongTheoThang: null,
    ngayCongThucTe: null,
    thuong: 0,
    phat: 0,
    ghiChu: '',
  };

  constructor(
    private fb: FormBuilder,
    private notification: NzNotificationService,
    private salaryApiService: SalaryApiService,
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
    this.salaryForm = this.fb.group({
      maLuong: ['', [Validators.required, Validators.maxLength(10)]],
      mucLuong: [null, [Validators.required, Validators.min(0)]],
      ngayCongTheoThang: [null, [Validators.required, Validators.min(1)]],
      ngayCongThucTe: [null, [Validators.required, Validators.min(0)]],
      thuong: [0, [Validators.min(0)]],
      phat: [0, [Validators.min(0)]],
      ghiChu: [''],
    });
  }

  protected fetchList(payload: ApiPageRequest): Observable<ApiPageResponse<SalaryEntity>> {
    return this.salaryApiService.list(payload as SalaryListRequest);
  }

  protected mapListItem(item: SalaryEntity): SalaryItem {
    return {
      maLuong: item.maLuong,
      mucLuong: item.mucLuong,
      thuong: item.thuong,
      ngayCongThang: item.ngayCongTheoThang,
      ngayCongThucTe: item.ngayCongThucTe,
      phat: item.phat,
      ghiChu: item.ghiChu ?? '',
    };
  }

  protected onLoadListError(): void {
    this.notification.error('Lỗi', 'Không tải được danh sách bảng lương');
  }

  deleteSelected(): void {
    const ids = Array.from(this.setOfCheckedId);
    const selectedCount = ids.length;
    if (selectedCount === 0) {
      this.notification.create('warning', 'Cảnh báo', 'Chưa có bản ghi nào được chọn');
      return;
    }

    this.isLoadingSubject.next(true);
    this.salaryApiService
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

  protected buildCreatePayload(): CreateSalaryDto {
    const raw = this.salaryForm.getRawValue();
    return {
      maLuong: raw.maLuong,
      mucLuong: this.toNumber(raw.mucLuong),
      ngayCongTheoThang: this.toNumber(raw.ngayCongTheoThang),
      ngayCongThucTe: this.toNumber(raw.ngayCongThucTe),
      thuong: this.toNumber(raw.thuong),
      phat: this.toNumber(raw.phat),
      ghiChu: raw.ghiChu || '',
    };
  }

  protected buildUpdatePayload(): UpdateSalaryDto {
    const raw = this.salaryForm.getRawValue();
    return {
      mucLuong: this.toNumber(raw.mucLuong),
      ngayCongTheoThang: this.toNumber(raw.ngayCongTheoThang),
      ngayCongThucTe: this.toNumber(raw.ngayCongThucTe),
      thuong: this.toNumber(raw.thuong),
      phat: this.toNumber(raw.phat),
      ghiChu: raw.ghiChu || '',
    };
  }

  private toNumber(value: unknown): number {
    return Number(value || 0);
  }

  protected getItemId(item: SalaryItem): string {
    return item.maLuong;
  }

  protected getDrawerForm(): FormGroup {
    return this.salaryForm;
  }

  protected getDefaultFormValue(): Record<string, unknown> {
    return this.defaultFormValue;
  }

  protected patchFormForEdit(item: SalaryItem): void {
    this.salaryForm.reset({
      maLuong: item.maLuong,
      mucLuong: item.mucLuong,
      ngayCongTheoThang: item.ngayCongThang,
      ngayCongThucTe: item.ngayCongThucTe,
      thuong: item.thuong,
      phat: item.phat,
      ghiChu: item.ghiChu ?? '',
    });
    this.salaryForm.get('maLuong')?.disable();
  }

  protected afterOpenCreate(): void {
    this.salaryForm.get('maLuong')?.enable();
  }

  protected createRequest(payload: CreateSalaryDto): Observable<unknown> {
    return this.salaryApiService.create(payload);
  }

  protected updateRequest(id: string, payload: UpdateSalaryDto): Observable<unknown> {
    return this.salaryApiService.update(id, payload);
  }

  protected onSubmitSucceeded(isCreateMode: boolean): void {
    this.notification.success(
      'Thành công',
      isCreateMode ? 'Đã thêm bảng lương mới' : 'Đã cập nhật bảng lương',
    );
    this.loadList();
  }

  protected onSubmitFailed(isCreateMode: boolean): void {
    this.notification.error(
      'Lỗi',
      isCreateMode ? 'Không thể thêm bảng lương' : 'Không thể cập nhật bảng lương',
    );
  }

  protected override getValidationMessages(): ValidationMessageMap {
    return {
      maLuong: {
        required: 'Trường này là bắt buộc',
        maxlength: 'Tối đa 10 ký tự',
      },
      mucLuong: {
        required: 'Trường này là bắt buộc',
        min: 'Giá trị phải lớn hơn hoặc bằng 0',
      },
      ngayCongTheoThang: {
        required: 'Trường này là bắt buộc',
        min: 'Ngày công theo tháng phải lớn hơn 0',
      },
      ngayCongThucTe: {
        required: 'Trường này là bắt buộc',
        min: 'Giá trị phải lớn hơn hoặc bằng 0',
      },
      thuong: {
        min: 'Giá trị phải lớn hơn hoặc bằng 0',
      },
      phat: {
        min: 'Giá trị phải lớn hơn hoặc bằng 0',
      },
    };
  }
}

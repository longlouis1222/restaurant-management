import { AfterViewInit, Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { SharedModule } from '../../shared/shared.module';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import {
  CreateCustomerDto,
  CustomerApiService,
  CustomerEntity,
  CustomerListRequest,
  UpdateCustomerDto,
} from '../../shared/services/customer-api.service';
import { BaseCrudDrawerForm } from '../../core/components/base-crud-drawer-form';
import { ValidationMessageMap } from '../../core/components/base-form-validation';
import { ApiPageRequest, ApiPageResponse } from '../../core/models';
import { finalize, Observable, takeUntil } from 'rxjs';

interface CustomerItem {
  tenKhachHang: string;
  sdt: string;
  diaChi: string;
  ngaySinh: string;
  diemTichLuy: number;
  id: string;
}

@Component({
  selector: 'app-customer',
  imports: [SharedModule],
  templateUrl: './customer.html',
  styleUrl: './customer.scss',
})
export class Customer
  extends BaseCrudDrawerForm<
    CustomerItem,
    CustomerEntity,
    CreateCustomerDto,
    UpdateCustomerDto,
    string
  >
  implements OnInit, AfterViewInit
{
  customerForm!: FormGroup;

  private readonly defaultFormValue = {
    tenKhachHang: '',
    sdt: '',
    diaChi: '',
    ngaySinh: null,
    diemTichLuy: 0,
  };

  constructor(
    private fb: FormBuilder,
    private notification: NzNotificationService,
    private customerApiService: CustomerApiService,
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
    this.customerForm = this.fb.group({
      tenKhachHang: ['', [Validators.required, Validators.maxLength(100)]],
      sdt: ['', [Validators.required, Validators.maxLength(20)]],
      diaChi: [''],
      ngaySinh: [null],
      diemTichLuy: [0, [Validators.min(0)]],
    });
  }

  protected fetchList(payload: ApiPageRequest): Observable<ApiPageResponse<CustomerEntity>> {
    return this.customerApiService.list(payload as CustomerListRequest);
  }

  protected mapListItem(item: CustomerEntity): CustomerItem {
    const id = item.maKhachHang || item.sdt;
    return {
      id,
      tenKhachHang: item.tenKhachHang,
      sdt: item.sdt,
      diaChi: item.diaChi ?? '',
      ngaySinh: this.normalizeDate(item.ngaySinh),
      diemTichLuy: Number(item.diemTichLuy ?? 0),
    };
  }

  protected onLoadListError(): void {
    this.notification.error('Lỗi', 'Không tải được danh sách khách hàng');
  }

  deleteSelected(): void {
    const ids = Array.from(this.setOfCheckedId);
    const selectedCount = ids.length;
    if (selectedCount === 0) {
      this.notification.create('warning', 'Cảnh báo', 'Chưa có bản ghi nào được chọn');
      return;
    }

    this.isLoadingSubject.next(true);
    this.customerApiService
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

  protected buildCreatePayload(): CreateCustomerDto {
    const raw = this.customerForm.getRawValue();
    return {
      tenKhachHang: String(raw.tenKhachHang || ''),
      sdt: String(raw.sdt || ''),
      diaChi: String(raw.diaChi || ''),
      ngaySinh: raw.ngaySinh || undefined,
      diemTichLuy: Number(raw.diemTichLuy || 0),
    };
  }

  protected buildUpdatePayload(): UpdateCustomerDto {
    const raw = this.customerForm.getRawValue();
    return {
      tenKhachHang: String(raw.tenKhachHang || ''),
      sdt: String(raw.sdt || ''),
      diaChi: String(raw.diaChi || ''),
      ngaySinh: raw.ngaySinh || undefined,
      diemTichLuy: Number(raw.diemTichLuy || 0),
    };
  }

  protected getItemId(item: CustomerItem): string {
    return item.id;
  }

  protected getDrawerForm(): FormGroup {
    return this.customerForm;
  }

  protected getDefaultFormValue(): Record<string, unknown> {
    return this.defaultFormValue;
  }

  protected patchFormForEdit(item: CustomerItem): void {
    this.customerForm.reset({
      tenKhachHang: item.tenKhachHang,
      sdt: item.sdt,
      diaChi: item.diaChi,
      ngaySinh: item.ngaySinh || null,
      diemTichLuy: item.diemTichLuy,
    });
  }

  protected afterOpenCreate(): void {
    this.customerForm.get('sdt')?.enable();
  }

  protected createRequest(payload: CreateCustomerDto): Observable<unknown> {
    return this.customerApiService.create(payload);
  }

  protected updateRequest(id: string, payload: UpdateCustomerDto): Observable<unknown> {
    return this.customerApiService.update(id, payload);
  }

  protected onSubmitSucceeded(isCreateMode: boolean): void {
    this.notification.success(
      'Thành công',
      isCreateMode ? 'Đã thêm khách hàng mới' : 'Đã cập nhật khách hàng',
    );
    this.loadList();
  }

  protected onSubmitFailed(isCreateMode: boolean): void {
    this.notification.error(
      'Lỗi',
      isCreateMode ? 'Không thể thêm khách hàng' : 'Không thể cập nhật khách hàng',
    );
  }

  protected override getValidationMessages(): ValidationMessageMap {
    return {
      tenKhachHang: {
        required: 'Trường này là bắt buộc',
        maxlength: 'Tối đa 100 ký tự',
      },
      sdt: {
        required: 'Trường này là bắt buộc',
        maxlength: 'Tối đa 20 ký tự',
      },
      diemTichLuy: {
        min: 'Giá trị phải lớn hơn hoặc bằng 0',
      },
    };
  }

  private normalizeDate(dateValue?: string | null): string {
    if (!dateValue) {
      return '';
    }

    return dateValue.slice(0, 10);
  }
}

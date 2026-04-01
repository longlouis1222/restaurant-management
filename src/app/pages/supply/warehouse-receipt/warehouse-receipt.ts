import { AfterViewInit, Component, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { SharedModule } from '../../../shared/shared.module';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import { finalize, Observable, takeUntil } from 'rxjs';
import { BaseCrudDrawerForm } from '../../../core/components/base-crud-drawer-form';
import { ValidationMessageMap } from '../../../core/components/base-form-validation';
import { ApiPageRequest, ApiPageResponse } from '../../../core/models';
import {
  CreateWarehouseReceiptDto,
  UpdateWarehouseReceiptDto,
  WarehouseReceiptApiService,
  WarehouseReceiptDetailEntity,
  WarehouseReceiptEntity,
  WarehouseReceiptListRequest,
} from '../../../shared/services/warehouse-receipt-api.service';
import {
  SupplierApiService,
  SupplierEntity,
  SupplierListRequest,
} from '../../../shared/services/supplier-api.service';
import {
  EmployeeApiService,
  EmployeeEntity,
  EmployeeListRequest,
} from '../../../shared/services/employee-api.service';
import {
  IngredientApiService,
  IngredientEntity,
  IngredientListRequest,
} from '../../../shared/services/ingredient-api.service';

interface WarehouseReceiptItem {
  maPhieuNhap: string;
  maNcc: string;
  maNhanVien: string;
  ngayNhap: string;
  soMatHang: number;
  tongTien: number;
  chiTietList: WarehouseReceiptDetailEntity[];
}

@Component({
  selector: 'app-warehouse-receipt',
  imports: [SharedModule],
  templateUrl: './warehouse-receipt.html',
  styleUrl: './warehouse-receipt.scss',
})
export class WarehouseReceipt
  extends BaseCrudDrawerForm<
    WarehouseReceiptItem,
    WarehouseReceiptEntity,
    CreateWarehouseReceiptDto,
    UpdateWarehouseReceiptDto,
    string
  >
  implements OnInit, AfterViewInit
{
  warehouseReceiptForm!: FormGroup;

  supplierOptions: SupplierEntity[] = [];
  khoBepEmployeeOptions: EmployeeEntity[] = [];
  ingredientOptions: IngredientEntity[] = [];

  private readonly defaultFormValue = {
    maNcc: null,
    maNhanVien: null,
    ngayNhap: null,
  };

  constructor(
    private fb: FormBuilder,
    private notification: NzNotificationService,
    private warehouseReceiptApiService: WarehouseReceiptApiService,
    private supplierApiService: SupplierApiService,
    private employeeApiService: EmployeeApiService,
    private ingredientApiService: IngredientApiService,
  ) {
    super();
  }

  ngOnInit(): void {
    this.initForm();
    this.initServerSideList();
    this.loadSupplierOptions();
    this.loadKhoBepEmployeeOptions();
    this.loadIngredientOptions();
  }

  ngAfterViewInit(): void {
    setTimeout(() => this.loadList(), 0);
  }

  get detailList(): FormArray<FormGroup> {
    return this.warehouseReceiptForm.get('chiTietList') as FormArray<FormGroup>;
  }

  get hasDetailError(): boolean {
    return this.submitted && this.detailList.length === 0;
  }

  initForm(): void {
    this.warehouseReceiptForm = this.fb.group({
      maNcc: [null, [Validators.required]],
      maNhanVien: [null, [Validators.required]],
      ngayNhap: [null, [Validators.required]],
      chiTietList: this.fb.array([this.createDetailGroup()]),
    });
  }

  addDetailRow(): void {
    this.detailList.push(this.createDetailGroup());
  }

  removeDetailRow(index: number): void {
    if (this.detailList.length <= 1) {
      this.notification.warning('Cảnh báo', 'Phiếu nhập cần ít nhất 1 dòng chi tiết');
      return;
    }

    this.detailList.removeAt(index);
  }

  getDetailLineTotal(group: FormGroup): number {
    const soLuong = Number(group.get('soLuong')?.value || 0);
    const donGia = Number(group.get('donGia')?.value || 0);
    return soLuong * donGia;
  }

  protected fetchList(payload: ApiPageRequest): Observable<ApiPageResponse<WarehouseReceiptEntity>> {
    return this.warehouseReceiptApiService.list(payload as WarehouseReceiptListRequest);
  }

  protected mapListItem(item: WarehouseReceiptEntity): WarehouseReceiptItem {
    const details = item.chiTietList ?? [];
    return {
      maPhieuNhap: item.maPhieuNhap,
      maNcc: item.maNcc,
      maNhanVien: item.maNhanVien,
      ngayNhap: item.ngayNhap,
      soMatHang: details.length,
      tongTien: details.reduce((sum, detail) => sum + Number(detail.soLuong || 0) * Number(detail.donGia || 0), 0),
      chiTietList: details,
    };
  }

  protected onLoadListError(): void {
    this.notification.error('Lỗi', 'Không tải được danh sách phiếu nhập');
  }

  deleteSelected(): void {
    const ids = Array.from(this.setOfCheckedId);
    const selectedCount = ids.length;
    if (selectedCount === 0) {
      this.notification.create('warning', 'Cảnh báo', 'Chưa có bản ghi nào được chọn');
      return;
    }

    this.isLoadingSubject.next(true);
    this.warehouseReceiptApiService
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

  protected buildCreatePayload(): CreateWarehouseReceiptDto {
    const raw = this.warehouseReceiptForm.getRawValue();

    return {
      maNcc: String(raw.maNcc || ''),
      maNhanVien: String(raw.maNhanVien || ''),
      ngayNhap: this.formatDateTime(raw.ngayNhap),
      chiTietList: (raw.chiTietList ?? []).map(
        (detail: { maNguyenLieu: string; soLuong: number; donGia: number }) => ({
          maNguyenLieu: String(detail.maNguyenLieu || ''),
          soLuong: Number(detail.soLuong || 0),
          donGia: Number(detail.donGia || 0),
        }),
      ),
    };
  }

  protected buildUpdatePayload(): UpdateWarehouseReceiptDto {
    return this.buildCreatePayload();
  }

  protected getItemId(item: WarehouseReceiptItem): string {
    return item.maPhieuNhap;
  }

  protected getDrawerForm(): FormGroup {
    return this.warehouseReceiptForm;
  }

  protected getDefaultFormValue(): Record<string, unknown> {
    return this.defaultFormValue;
  }

  protected patchFormForEdit(item: WarehouseReceiptItem): void {
    this.warehouseReceiptForm.reset({
      maNcc: item.maNcc,
      maNhanVien: item.maNhanVien,
      ngayNhap: item.ngayNhap ? new Date(item.ngayNhap) : new Date(),
    });

    this.setDetailList(item.chiTietList);
  }

  protected afterOpenCreate(): void {
    this.warehouseReceiptForm.patchValue({
      ngayNhap: new Date(),
    });
    this.resetDetailList();
  }

  protected createRequest(payload: CreateWarehouseReceiptDto): Observable<unknown> {
    return this.warehouseReceiptApiService.create(payload);
  }

  protected updateRequest(id: string, payload: UpdateWarehouseReceiptDto): Observable<unknown> {
    return this.warehouseReceiptApiService.update(id, payload);
  }

  protected onSubmitSucceeded(isCreateMode: boolean): void {
    this.notification.success(
      'Thành công',
      isCreateMode ? 'Đã tạo phiếu nhập mới' : 'Đã cập nhật phiếu nhập',
    );
    this.loadList();
  }

  protected onSubmitFailed(isCreateMode: boolean): void {
    this.notification.error(
      'Lỗi',
      isCreateMode ? 'Không thể tạo phiếu nhập' : 'Không thể cập nhật phiếu nhập',
    );
  }

  protected override getValidationMessages(): ValidationMessageMap {
    return {
      maNcc: {
        required: 'Trường này là bắt buộc',
      },
      maNhanVien: {
        required: 'Trường này là bắt buộc',
      },
      ngayNhap: {
        required: 'Trường này là bắt buộc',
      },
    };
  }

  private createDetailGroup(): FormGroup {
    return this.fb.group({
      maNguyenLieu: [null, [Validators.required]],
      soLuong: [1, [Validators.required, Validators.min(1)]],
      donGia: [0, [Validators.required, Validators.min(0)]],
    });
  }

  private resetDetailList(): void {
    while (this.detailList.length > 0) {
      this.detailList.removeAt(0);
    }
    this.detailList.push(this.createDetailGroup());
  }

  private setDetailList(details: WarehouseReceiptDetailEntity[] | null | undefined): void {
    while (this.detailList.length > 0) {
      this.detailList.removeAt(0);
    }

    if (!details || details.length === 0) {
      this.detailList.push(this.createDetailGroup());
      return;
    }

    details.forEach((detail) => {
      this.detailList.push(
        this.fb.group({
          maNguyenLieu: [detail.maNguyenLieu ?? null, [Validators.required]],
          soLuong: [Number(detail.soLuong ?? 1), [Validators.required, Validators.min(1)]],
          donGia: [Number(detail.donGia ?? 0), [Validators.required, Validators.min(0)]],
        }),
      );
    });
  }

  private loadSupplierOptions(): void {
    const payload: SupplierListRequest = {
      page: 0,
      size: 1000,
    };

    this.supplierApiService
      .list(payload)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          this.supplierOptions = response.data?.content ?? [];
        },
        error: () => {
          this.supplierOptions = [];
          this.notification.warning('Cảnh báo', 'Không tải được danh mục nhà cung cấp');
        },
      });
  }

  private loadKhoBepEmployeeOptions(): void {
    const payload: EmployeeListRequest = {
      page: 0,
      size: 1000,
    };

    this.employeeApiService
      .list(payload)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          const employees = response.data?.content ?? [];
          this.khoBepEmployeeOptions = employees.filter((employee) => this.isKhoBepEmployee(employee));
        },
        error: () => {
          this.khoBepEmployeeOptions = [];
          this.notification.warning('Cảnh báo', 'Không tải được danh mục nhân viên kho bếp');
        },
      });
  }

  private loadIngredientOptions(): void {
    const payload: IngredientListRequest = {
      page: 0,
      size: 1000,
    };

    this.ingredientApiService
      .list(payload)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          this.ingredientOptions = response.data?.content ?? [];
        },
        error: () => {
          this.ingredientOptions = [];
          this.notification.warning('Cảnh báo', 'Không tải được danh mục nguyên liệu');
        },
      });
  }

  private isKhoBepEmployee(employee: EmployeeEntity): boolean {
    if (employee.nvKhoBepInfo) {
      return true;
    }

    const maChucVu = String(employee.maChucVu || '').trim().toUpperCase();
    if (maChucVu.startsWith('KB')) {
      return true;
    }

    const maNhanVien = String(employee.maNhanVien || '').trim().toUpperCase();
    return maNhanVien.startsWith('NVKB');
  }

  private formatDateTime(value: unknown): string {
    const date = value instanceof Date ? value : new Date(String(value || new Date()));

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hour = String(date.getHours()).padStart(2, '0');
    const minute = String(date.getMinutes()).padStart(2, '0');
    const second = String(date.getSeconds()).padStart(2, '0');

    return `${year}-${month}-${day}T${hour}:${minute}:${second}`;
  }
}

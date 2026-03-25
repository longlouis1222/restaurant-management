import { AfterViewInit, Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { SharedModule } from '../../../shared/shared.module';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import {
  CreateSupplierDto,
  SupplierApiService,
  SupplierEntity,
  SupplierListRequest,
  UpdateSupplierDto,
} from '../../../shared/services/supplier-api.service';
import { finalize, Observable, takeUntil } from 'rxjs';
import { BaseCrudDrawerForm } from '../../../core/components/base-crud-drawer-form';
import { ValidationMessageMap } from '../../../core/components/base-form-validation';
import { ApiPageRequest, ApiPageResponse } from '../../../core/models';

interface SupplierItem {
  maNcc: string;
  tenNcc: string;
  thongTin: string;
}

@Component({
  selector: 'app-supplier',
  imports: [SharedModule],
  templateUrl: './supplier.html',
  styleUrl: './supplier.scss',
})
export class Supplier
  extends BaseCrudDrawerForm<
    SupplierItem,
    SupplierEntity,
    CreateSupplierDto,
    UpdateSupplierDto,
    string
  >
  implements OnInit, AfterViewInit
{
  supplierForm!: FormGroup;

  private readonly defaultFormValue = {
    maNcc: '',
    tenNcc: '',
    thongTin: '',
  };

  constructor(
    private fb: FormBuilder,
    private notification: NzNotificationService,
    private supplierApiService: SupplierApiService,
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
    this.supplierForm = this.fb.group({
      maNcc: ['', [Validators.maxLength(20)]],
      tenNcc: ['', [Validators.required, Validators.maxLength(150)]],
      thongTin: ['', [Validators.required, Validators.maxLength(500)]],
    });
  }

  protected fetchList(payload: ApiPageRequest): Observable<ApiPageResponse<SupplierEntity>> {
    return this.supplierApiService.list(payload as SupplierListRequest);
  }

  protected mapListItem(item: SupplierEntity): SupplierItem {
    return {
      maNcc: item.maNcc,
      tenNcc: item.tenNcc,
      thongTin: item.thongTin ?? '',
    };
  }

  protected onLoadListError(): void {
    this.notification.error('Lỗi', 'Không tải được danh sách nhà cung cấp');
  }

  deleteSelected(): void {
    const ids = Array.from(this.setOfCheckedId);
    const selectedCount = ids.length;
    if (selectedCount === 0) {
      this.notification.create('warning', 'Cảnh báo', 'Chưa có bản ghi nào được chọn');
      return;
    }

    this.isLoadingSubject.next(true);
    this.supplierApiService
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

  protected buildCreatePayload(): CreateSupplierDto {
    const raw = this.supplierForm.getRawValue();
    return {
      maNcc: raw.maNcc ? String(raw.maNcc) : undefined,
      tenNcc: String(raw.tenNcc || ''),
      thongTin: String(raw.thongTin || ''),
    };
  }

  protected buildUpdatePayload(): UpdateSupplierDto {
    const raw = this.supplierForm.getRawValue();
    return {
      tenNcc: String(raw.tenNcc || ''),
      thongTin: String(raw.thongTin || ''),
    };
  }

  protected getItemId(item: SupplierItem): string {
    return item.maNcc;
  }

  protected getDrawerForm(): FormGroup {
    return this.supplierForm;
  }

  protected getDefaultFormValue(): Record<string, unknown> {
    return this.defaultFormValue;
  }

  protected patchFormForEdit(item: SupplierItem): void {
    this.supplierForm.reset({
      maNcc: item.maNcc,
      tenNcc: item.tenNcc,
      thongTin: item.thongTin,
    });
    this.supplierForm.get('maNcc')?.disable();
  }

  protected afterOpenCreate(): void {
    this.supplierForm.get('maNcc')?.enable();
  }

  protected createRequest(payload: CreateSupplierDto): Observable<unknown> {
    return this.supplierApiService.create(payload);
  }

  protected updateRequest(id: string, payload: UpdateSupplierDto): Observable<unknown> {
    return this.supplierApiService.update(id, payload);
  }

  protected onSubmitSucceeded(isCreateMode: boolean): void {
    this.notification.success(
      'Thành công',
      isCreateMode ? 'Đã thêm nhà cung cấp mới' : 'Đã cập nhật nhà cung cấp',
    );
    this.loadList();
  }

  protected onSubmitFailed(isCreateMode: boolean): void {
    this.notification.error(
      'Lỗi',
      isCreateMode ? 'Không thể thêm nhà cung cấp' : 'Không thể cập nhật nhà cung cấp',
    );
  }

  protected override getValidationMessages(): ValidationMessageMap {
    return {
      maNcc: {
        maxlength: 'Tối đa 20 ký tự',
      },
      tenNcc: {
        required: 'Trường này là bắt buộc',
        maxlength: 'Tối đa 150 ký tự',
      },
      thongTin: {
        required: 'Trường này là bắt buộc',
        maxlength: 'Tối đa 500 ký tự',
      },
    };
  }
}

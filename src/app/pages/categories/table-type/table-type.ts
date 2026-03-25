import { AfterViewInit, Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { SharedModule } from '../../../shared/shared.module';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import {
  CreateTableTypeDto,
  TableTypeApiService,
  TableTypeEntity,
  TableTypeListRequest,
  TrangThaiBan,
  UpdateTableTypeDto,
} from '../../../shared/services/table-type-api.service';
import { BaseCrudDrawerForm } from '../../../core/components/base-crud-drawer-form';
import { ValidationMessageMap } from '../../../core/components/base-form-validation';
import { ApiPageRequest, ApiPageResponse } from '../../../core/models';
import { finalize, Observable, takeUntil } from 'rxjs';

interface TableTypeItem {
  maBan: string;
  soCho: number;
  khuVuc: string;
  tanSuatSuDung: number;
  trangThai: TrangThaiBan;
}

@Component({
  selector: 'app-table-type',
  imports: [SharedModule],
  templateUrl: './table-type.html',
  styleUrl: './table-type.scss',
})
export class TableType
  extends BaseCrudDrawerForm<
    TableTypeItem,
    TableTypeEntity,
    CreateTableTypeDto,
    UpdateTableTypeDto,
    string
  >
  implements OnInit, AfterViewInit
{
  tableTypeForm!: FormGroup;
  readonly statusOptions = [
    { value: TrangThaiBan.AVAILABLE, label: 'Trống' },
    { value: TrangThaiBan.OCCUPIED, label: 'Đang sử dụng' },
  ];

  private readonly defaultFormValue = {
    maBan: '',
    soCho: null,
    khuVuc: '',
    tanSuatSuDung: 0,
    trangThai: TrangThaiBan.AVAILABLE,
  };

  constructor(
    private fb: FormBuilder,
    private notification: NzNotificationService,
    private tableTypeApiService: TableTypeApiService,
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
    this.tableTypeForm = this.fb.group({
      maBan: ['', [Validators.required, Validators.maxLength(10)]],
      soCho: [null, [Validators.required, Validators.min(1)]],
      khuVuc: ['', [Validators.required, Validators.maxLength(100)]],
      tanSuatSuDung: [0, [Validators.required, Validators.min(0)]],
      trangThai: [TrangThaiBan.AVAILABLE, [Validators.required]],
    });
  }

  protected fetchList(payload: ApiPageRequest): Observable<ApiPageResponse<TableTypeEntity>> {
    return this.tableTypeApiService.list(payload as TableTypeListRequest);
  }

  protected mapListItem(item: TableTypeEntity): TableTypeItem {
    return {
      maBan: item.maBan,
      soCho: item.soCho,
      khuVuc: item.khuVuc,
      tanSuatSuDung: item.tanSuatSuDung,
      trangThai: item.trangThai,
    };
  }

  protected onLoadListError(): void {
    this.notification.error('Lỗi', 'Không tải được danh sách bàn ăn');
  }

  deleteSelected(): void {
    const ids = Array.from(this.setOfCheckedId);
    const selectedCount = ids.length;
    if (selectedCount === 0) {
      this.notification.create('warning', 'Cảnh báo', 'Chưa có bản ghi nào được chọn');
      return;
    }

    this.isLoadingSubject.next(true);
    this.tableTypeApiService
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

  protected buildCreatePayload(): CreateTableTypeDto {
    const raw = this.tableTypeForm.getRawValue();
    return {
      maBan: String(raw.maBan || ''),
      soCho: Number(raw.soCho || 0),
      khuVuc: String(raw.khuVuc || ''),
      tanSuatSuDung: Number(raw.tanSuatSuDung || 0),
      trangThai: raw.trangThai as TrangThaiBan,
    };
  }

  protected buildUpdatePayload(): UpdateTableTypeDto {
    const raw = this.tableTypeForm.getRawValue();
    return {
      soCho: Number(raw.soCho || 0),
      khuVuc: String(raw.khuVuc || ''),
      tanSuatSuDung: Number(raw.tanSuatSuDung || 0),
      trangThai: raw.trangThai as TrangThaiBan,
    };
  }

  protected getItemId(item: TableTypeItem): string {
    return item.maBan;
  }

  protected getDrawerForm(): FormGroup {
    return this.tableTypeForm;
  }

  protected getDefaultFormValue(): Record<string, unknown> {
    return this.defaultFormValue;
  }

  protected patchFormForEdit(item: TableTypeItem): void {
    this.tableTypeForm.reset({
      maBan: item.maBan,
      soCho: item.soCho,
      khuVuc: item.khuVuc,
      tanSuatSuDung: item.tanSuatSuDung,
      trangThai: item.trangThai,
    });
    this.tableTypeForm.get('maBan')?.disable();
  }

  protected afterOpenCreate(): void {
    this.tableTypeForm.get('maBan')?.enable();
  }

  protected createRequest(payload: CreateTableTypeDto): Observable<unknown> {
    return this.tableTypeApiService.create(payload);
  }

  protected updateRequest(id: string, payload: UpdateTableTypeDto): Observable<unknown> {
    return this.tableTypeApiService.update(id, payload);
  }

  protected onSubmitSucceeded(isCreateMode: boolean): void {
    this.notification.success(
      'Thành công',
      isCreateMode ? 'Đã thêm bàn ăn mới' : 'Đã cập nhật bàn ăn',
    );
    this.loadList();
  }

  protected onSubmitFailed(isCreateMode: boolean): void {
    this.notification.error('Lỗi', isCreateMode ? 'Không thể thêm bàn ăn' : 'Không thể cập nhật bàn ăn');
  }

  protected override getValidationMessages(): ValidationMessageMap {
    return {
      maBan: {
        required: 'Trường này là bắt buộc',
        maxlength: 'Tối đa 10 ký tự',
      },
      soCho: {
        required: 'Trường này là bắt buộc',
        min: 'Số chỗ phải lớn hơn 0',
      },
      khuVuc: {
        required: 'Trường này là bắt buộc',
        maxlength: 'Tối đa 100 ký tự',
      },
      tanSuatSuDung: {
        required: 'Trường này là bắt buộc',
        min: 'Giá trị phải lớn hơn hoặc bằng 0',
      },
      trangThai: {
        required: 'Trường này là bắt buộc',
      },
    };
  }

  toStatusLabel(status: TrangThaiBan): string {
    return status === TrangThaiBan.AVAILABLE ? 'Trống' : 'Đang sử dụng';
  }
}

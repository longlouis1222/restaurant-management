import { AfterViewInit, Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ValidatorFn, Validators } from '@angular/forms';
import { SharedModule } from '../../../shared/shared.module';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import { BaseCrudDrawerForm } from '../../../core/components/base-crud-drawer-form';
import { ValidationMessageMap } from '../../../core/components/base-form-validation';
import { ApiPageRequest, ApiPageResponse } from '../../../core/models';
import { finalize, Observable, takeUntil } from 'rxjs';
import {
  CreateEmployeeDto,
  EmployeeApiService,
  EmployeeEntity,
  EmployeeListRequest,
  UpdateEmployeeDto,
} from '../../../shared/services/employee-api.service';
import {
  PositionApiService,
  PositionListRequest,
} from '../../../shared/services/position-api.service';

interface EmployeeItem {
  maNhanVien: string;
  tenNhanVien: string;
  ngaySinh: string;
  soDienThoai: string;
  cccd: string;
  ngayVaoLam: string;
  maChucVu: string;
  roleType: RoleType;
  nvKhoBepInfo?: {
    viTri: string;
    trinhDo: string;
  } | null;
  nvPhucVuInfo?: {
    khuVucPhuTrach: string;
    soLuongBanPhucVu: number;
  } | null;
  nvThuNganInfo?: {
    caThuNgan: string;
    tongTienXuLy: number;
  } | null;
}

interface PositionOption {
  maChucVu: string;
  tenChucVu: string;
  roleType: RoleType;
}

enum RoleType {
  KHO_BEP = 'KHO_BEP',
  PHUC_VU = 'PHUC_VU',
  THU_NGAN = 'THU_NGAN',
  OTHER = 'OTHER',
}

@Component({
  selector: 'app-employee',
  imports: [SharedModule],
  templateUrl: './employee.html',
  styleUrl: './employee.scss',
})
export class Employee
  extends BaseCrudDrawerForm<
    EmployeeItem,
    EmployeeEntity,
    CreateEmployeeDto,
    UpdateEmployeeDto,
    string
  >
  implements OnInit, AfterViewInit
{
  employeeForm!: FormGroup;
  positionOptions: PositionOption[] = [];
  currentRoleType: RoleType = RoleType.OTHER;
  readonly roleTypeLabel: Record<RoleType, string> = {
    [RoleType.KHO_BEP]: 'Kho bếp',
    [RoleType.PHUC_VU]: 'Phục vụ',
    [RoleType.THU_NGAN]: 'Thu ngân',
    [RoleType.OTHER]: 'Khác',
  };

  readonly cashierShiftOptions = ['fulltime', 'parttime', 'ca sáng', 'ca chiều', 'ca tối'];

  private readonly defaultFormValue = {
    maNhanVien: '',
    tenNhanVien: '',
    soDienThoai: '',
    ngaySinh: '',
    ngayVaoLam: '',
    cccd: '',
    maChucVu: null,
    nvKhoBepInfo: {
      viTri: '',
      trinhDo: '',
    },
    nvPhucVuInfo: {
      khuVucPhuTrach: '',
      soLuongBanPhucVu: null,
    },
    nvThuNganInfo: {
      caThuNgan: '',
      tongTienXuLy: 0,
    },
  };

  constructor(
    private fb: FormBuilder,
    private notification: NzNotificationService,
    private employeeApiService: EmployeeApiService,
    private positionApiService: PositionApiService,
  ) {
    super();
  }

  ngOnInit(): void {
    this.initForm();
    this.initServerSideList();
    this.loadPositionOptions();
    this.listenPositionChange();
  }

  ngAfterViewInit(): void {
    setTimeout(() => this.loadList(), 0);
  }

  get drawerWidth(): number {
    return this.currentRoleType === RoleType.OTHER ? 520 : 720;
  }

  get isKhoBepRole(): boolean {
    return this.currentRoleType === RoleType.KHO_BEP;
  }

  get isPhucVuRole(): boolean {
    return this.currentRoleType === RoleType.PHUC_VU;
  }

  get isThuNganRole(): boolean {
    return this.currentRoleType === RoleType.THU_NGAN;
  }

  initForm(): void {
    this.employeeForm = this.fb.group({
      maNhanVien: ['', [Validators.maxLength(20)]],
      tenNhanVien: ['', [Validators.required, Validators.maxLength(100)]],
      soDienThoai: ['', [Validators.required, Validators.pattern(/^[0-9]{10,11}$/)]],
      ngaySinh: ['', [Validators.required]],
      ngayVaoLam: [''],
      cccd: ['', [Validators.required, Validators.pattern(/^[0-9]{12}$/)]],
      maChucVu: [null, [Validators.required]],
      nvKhoBepInfo: this.fb.group({
        viTri: ['', [Validators.maxLength(255)]],
        trinhDo: ['', [Validators.maxLength(255)]],
      }),
      nvPhucVuInfo: this.fb.group({
        khuVucPhuTrach: ['', [Validators.maxLength(255)]],
        soLuongBanPhucVu: [null, [Validators.min(0)]],
      }),
      nvThuNganInfo: this.fb.group({
        caThuNgan: ['', [Validators.maxLength(100)]],
        tongTienXuLy: [0, [Validators.min(0)]],
      }),
    });

    this.applyRoleSpecificControlState(RoleType.OTHER, false);
  }

  protected fetchList(payload: ApiPageRequest): Observable<ApiPageResponse<EmployeeEntity>> {
    return this.employeeApiService.list(payload as EmployeeListRequest);
  }

  protected mapListItem(item: EmployeeEntity): EmployeeItem {
    const roleType = this.determineRoleTypeFromMaNhanVien(item.maNhanVien);
    return {
      maNhanVien: item.maNhanVien,
      tenNhanVien: item.tenNhanVien,
      ngaySinh: item.ngaySinh,
      soDienThoai: item.soDienThoai,
      cccd: item.cccd,
      ngayVaoLam: item.ngayVaoLam ?? '',
      maChucVu: item.maChucVu,
      roleType,
      nvKhoBepInfo: item.nvKhoBepInfo ?? null,
      nvPhucVuInfo: item.nvPhucVuInfo ?? null,
      nvThuNganInfo: item.nvThuNganInfo ?? null,
    };
  }

  protected onLoadListError(): void {
    this.notification.error('Lỗi', 'Không tải được danh sách nhân viên');
  }

  deleteSelected(): void {
    const ids = Array.from(this.setOfCheckedId);
    const selectedCount = ids.length;
    if (selectedCount === 0) {
      this.notification.create('warning', 'Cảnh báo', 'Chưa có bản ghi nào được chọn');
      return;
    }

    this.isLoadingSubject.next(true);
    this.employeeApiService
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

  getPositionOptionLabel(option: PositionOption): string {
    return `${option.maChucVu} - ${option.tenChucVu}`;
  }

  protected buildCreatePayload(): CreateEmployeeDto {
    const raw = this.employeeForm.getRawValue();
    return {
      maNhanVien: raw.maNhanVien ? String(raw.maNhanVien) : undefined,
      tenNhanVien: String(raw.tenNhanVien || ''),
      soDienThoai: String(raw.soDienThoai || ''),
      ngaySinh: String(raw.ngaySinh || ''),
      ngayVaoLam: raw.ngayVaoLam ? String(raw.ngayVaoLam) : undefined,
      cccd: String(raw.cccd || ''),
      maChucVu: String(raw.maChucVu || ''),
      ...this.buildRoleSpecificPayload(),
    };
  }

  protected buildUpdatePayload(): UpdateEmployeeDto {
    const raw = this.employeeForm.getRawValue();
    return {
      tenNhanVien: String(raw.tenNhanVien || ''),
      soDienThoai: String(raw.soDienThoai || ''),
      ngaySinh: String(raw.ngaySinh || ''),
      ngayVaoLam: raw.ngayVaoLam ? String(raw.ngayVaoLam) : undefined,
      cccd: String(raw.cccd || ''),
      maChucVu: String(raw.maChucVu || ''),
      ...this.buildRoleSpecificPayload(),
    };
  }

  protected getItemId(item: EmployeeItem): string {
    return item.maNhanVien;
  }

  protected getDrawerForm(): FormGroup {
    return this.employeeForm;
  }

  protected getDefaultFormValue(): Record<string, unknown> {
    return this.defaultFormValue;
  }

  protected patchFormForEdit(item: EmployeeItem): void {
    this.currentRoleType = item.roleType;
    this.employeeForm.reset({
      maNhanVien: item.maNhanVien,
      tenNhanVien: item.tenNhanVien,
      soDienThoai: item.soDienThoai,
      ngaySinh: item.ngaySinh,
      ngayVaoLam: item.ngayVaoLam,
      cccd: item.cccd,
      maChucVu: item.maChucVu,
      nvKhoBepInfo: {
        viTri: item.nvKhoBepInfo?.viTri ?? '',
        trinhDo: item.nvKhoBepInfo?.trinhDo ?? '',
      },
      nvPhucVuInfo: {
        khuVucPhuTrach: item.nvPhucVuInfo?.khuVucPhuTrach ?? '',
        soLuongBanPhucVu: item.nvPhucVuInfo?.soLuongBanPhucVu ?? null,
      },
      nvThuNganInfo: {
        caThuNgan: item.nvThuNganInfo?.caThuNgan ?? '',
        tongTienXuLy: item.nvThuNganInfo?.tongTienXuLy ?? 0,
      },
    });

    this.employeeForm.get('maNhanVien')?.disable();
    this.applyRoleSpecificControlState(this.currentRoleType, false);
  }

  protected afterOpenCreate(): void {
    this.currentRoleType = RoleType.OTHER;
    this.employeeForm.get('maNhanVien')?.enable();
    this.applyRoleSpecificControlState(this.currentRoleType, true);
  }

  protected createRequest(payload: CreateEmployeeDto): Observable<unknown> {
    return this.employeeApiService.create(payload);
  }

  protected updateRequest(id: string, payload: UpdateEmployeeDto): Observable<unknown> {
    return this.employeeApiService.update(id, payload);
  }

  protected onSubmitSucceeded(isCreateMode: boolean): void {
    this.notification.success(
      'Thành công',
      isCreateMode ? 'Đã thêm nhân viên mới' : 'Đã cập nhật nhân viên',
    );
    this.loadList();
  }

  protected onSubmitFailed(isCreateMode: boolean): void {
    this.notification.error(
      'Lỗi',
      isCreateMode ? 'Không thể thêm nhân viên' : 'Không thể cập nhật nhân viên',
    );
  }

  protected override getValidationMessages(): ValidationMessageMap {
    return {
      maNhanVien: {
        maxlength: 'Tối đa 20 ký tự',
      },
      tenNhanVien: {
        required: 'Trường này là bắt buộc',
        maxlength: 'Tối đa 100 ký tự',
      },
      soDienThoai: {
        required: 'Trường này là bắt buộc',
        pattern: 'Số điện thoại phải có 10-11 chữ số',
      },
      ngaySinh: {
        required: 'Trường này là bắt buộc',
      },
      cccd: {
        required: 'Trường này là bắt buộc',
        pattern: 'CCCD phải gồm 12 chữ số',
      },
      maChucVu: {
        required: 'Trường này là bắt buộc',
      },
      'nvKhoBepInfo.viTri': {
        required: 'Trường này là bắt buộc với nhân viên kho bếp',
        maxlength: 'Tối đa 255 ký tự',
      },
      'nvKhoBepInfo.trinhDo': {
        required: 'Trường này là bắt buộc với nhân viên kho bếp',
        maxlength: 'Tối đa 255 ký tự',
      },
      'nvPhucVuInfo.khuVucPhuTrach': {
        required: 'Trường này là bắt buộc với nhân viên phục vụ',
        maxlength: 'Tối đa 255 ký tự',
      },
      'nvPhucVuInfo.soLuongBanPhucVu': {
        required: 'Trường này là bắt buộc với nhân viên phục vụ',
        min: 'Giá trị phải lớn hơn hoặc bằng 0',
      },
      'nvThuNganInfo.caThuNgan': {
        required: 'Trường này là bắt buộc với nhân viên thu ngân',
        maxlength: 'Tối đa 100 ký tự',
      },
      'nvThuNganInfo.tongTienXuLy': {
        min: 'Giá trị phải lớn hơn hoặc bằng 0',
      },
    };
  }

  private buildRoleSpecificPayload(): Pick<
    CreateEmployeeDto,
    'nvKhoBepInfo' | 'nvPhucVuInfo' | 'nvThuNganInfo'
  > {
    const raw = this.employeeForm.getRawValue();

    return {
      nvKhoBepInfo:
        this.currentRoleType === RoleType.KHO_BEP
          ? {
              viTri: String(raw.nvKhoBepInfo?.viTri || ''),
              trinhDo: String(raw.nvKhoBepInfo?.trinhDo || ''),
            }
          : null,
      nvPhucVuInfo:
        this.currentRoleType === RoleType.PHUC_VU
          ? {
              khuVucPhuTrach: String(raw.nvPhucVuInfo?.khuVucPhuTrach || ''),
              soLuongBanPhucVu: Number(raw.nvPhucVuInfo?.soLuongBanPhucVu || 0),
            }
          : null,
      nvThuNganInfo:
        this.currentRoleType === RoleType.THU_NGAN
          ? {
              caThuNgan: String(raw.nvThuNganInfo?.caThuNgan || ''),
              tongTienXuLy: Number(raw.nvThuNganInfo?.tongTienXuLy || 0),
            }
          : null,
    };
  }

  private loadPositionOptions(): void {
    const payload: PositionListRequest = {
      page: 0,
      size: 1000,
    };

    this.positionApiService
      .list(payload)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          const items = response.data?.content ?? [];
          this.positionOptions = items.map((position) => ({
            maChucVu: position.maChucVu,
            tenChucVu: position.tenChucVu,
            roleType: this.determineRoleTypeFromMaChucVu(position.maChucVu),
          }));
        },
        error: () => {
          this.positionOptions = [];
          this.notification.warning('Cảnh báo', 'Không tải được danh mục chức vụ');
        },
      });
  }

  private listenPositionChange(): void {
    this.employeeForm
      .get('maChucVu')
      ?.valueChanges.pipe(takeUntil(this.destroy$))
      .subscribe((maChucVu: unknown) => {
        const nextRoleType = this.determineRoleTypeFromMaChucVu(String(maChucVu || ''));
        this.applyRoleSpecificControlState(nextRoleType, true);
      });
  }

  private applyRoleSpecificControlState(roleType: RoleType, shouldResetHiddenGroup: boolean): void {
    this.currentRoleType = roleType;

    this.setControlValidators('nvKhoBepInfo.viTri', roleType === RoleType.KHO_BEP, [
      Validators.maxLength(255),
    ]);
    this.setControlValidators('nvKhoBepInfo.trinhDo', roleType === RoleType.KHO_BEP, [
      Validators.maxLength(255),
    ]);

    this.setControlValidators('nvPhucVuInfo.khuVucPhuTrach', roleType === RoleType.PHUC_VU, [
      Validators.maxLength(255),
    ]);
    this.setControlValidators('nvPhucVuInfo.soLuongBanPhucVu', roleType === RoleType.PHUC_VU, [
      Validators.min(0),
    ]);

    this.setControlValidators('nvThuNganInfo.caThuNgan', roleType === RoleType.THU_NGAN, [
      Validators.maxLength(100),
    ]);
    this.setControlValidators('nvThuNganInfo.tongTienXuLy', false, [Validators.min(0)]);

    if (!shouldResetHiddenGroup) {
      return;
    }

    if (roleType !== RoleType.KHO_BEP) {
      this.employeeForm.get('nvKhoBepInfo')?.reset({
        viTri: '',
        trinhDo: '',
      });
    }

    if (roleType !== RoleType.PHUC_VU) {
      this.employeeForm.get('nvPhucVuInfo')?.reset({
        khuVucPhuTrach: '',
        soLuongBanPhucVu: null,
      });
    }

    if (roleType !== RoleType.THU_NGAN) {
      this.employeeForm.get('nvThuNganInfo')?.reset({
        caThuNgan: '',
        tongTienXuLy: 0,
      });
    }
  }

  private setControlValidators(
    controlPath: string,
    isRequired: boolean,
    extraValidators: ValidatorFn[],
  ): void {
    const control = this.employeeForm.get(controlPath);
    if (!control) {
      return;
    }

    control.setValidators(isRequired ? [Validators.required, ...extraValidators] : extraValidators);
    control.updateValueAndValidity({ emitEvent: false });
  }

  private determineRoleTypeFromMaNhanVien(maNhanVien: string | null | undefined): RoleType {
    if (!maNhanVien) {
      return RoleType.OTHER;
    }

    const code = maNhanVien.trim().toUpperCase();
    if (!code.startsWith('NV') || code.length < 4) {
      return RoleType.OTHER;
    }

    const rolePart = code.substring(2, 4);
    if (rolePart === 'KB') {
      return RoleType.KHO_BEP;
    }

    if (rolePart === 'PV') {
      return RoleType.PHUC_VU;
    }

    if (rolePart === 'TN') {
      return RoleType.THU_NGAN;
    }

    return RoleType.OTHER;
  }

  private determineRoleTypeFromMaChucVu(maChucVu: string | null | undefined): RoleType {
    if (!maChucVu) {
      return RoleType.OTHER;
    }

    const code = maChucVu.trim().toUpperCase();
    if (code.length < 2) {
      return RoleType.OTHER;
    }

    const rolePart = code.substring(0, 2);
    if (rolePart === 'KB') {
      return RoleType.KHO_BEP;
    }

    if (rolePart === 'PV') {
      return RoleType.PHUC_VU;
    }

    if (rolePart === 'TN') {
      return RoleType.THU_NGAN;
    }

    return RoleType.OTHER;
  }
}

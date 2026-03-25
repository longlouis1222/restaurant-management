import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiPageRequest, ApiPageResponse, ResponseModel } from '../../core/models';
import { BaseCrudApiService } from '../../core/services';
import { environment } from '../../../environments/environment';

export interface EmployeeKhoBepInfo {
  viTri: string;
  trinhDo: string;
}

export interface EmployeePhucVuInfo {
  khuVucPhuTrach: string;
  soLuongBanPhucVu: number;
}

export interface EmployeeThuNganInfo {
  caThuNgan: string;
  tongTienXuLy: number;
}

export interface EmployeeEntity {
  maNhanVien: string;
  tenNhanVien: string;
  soDienThoai: string;
  ngaySinh: string;
  ngayVaoLam?: string | null;
  cccd: string;
  maChucVu: string;
  nvKhoBepInfo?: EmployeeKhoBepInfo | null;
  nvPhucVuInfo?: EmployeePhucVuInfo | null;
  nvThuNganInfo?: EmployeeThuNganInfo | null;
}

export interface CreateEmployeeDto {
  maNhanVien?: string;
  tenNhanVien: string;
  soDienThoai: string;
  ngaySinh: string;
  ngayVaoLam?: string;
  cccd: string;
  maChucVu: string;
  nvKhoBepInfo?: EmployeeKhoBepInfo | null;
  nvPhucVuInfo?: EmployeePhucVuInfo | null;
  nvThuNganInfo?: EmployeeThuNganInfo | null;
}

export interface UpdateEmployeeDto {
  tenNhanVien?: string;
  soDienThoai?: string;
  ngaySinh?: string;
  ngayVaoLam?: string;
  cccd?: string;
  maChucVu?: string;
  nvKhoBepInfo?: EmployeeKhoBepInfo | null;
  nvPhucVuInfo?: EmployeePhucVuInfo | null;
  nvThuNganInfo?: EmployeeThuNganInfo | null;
}

export interface EmployeeListRequest extends ApiPageRequest {
  maNhanVien?: string;
  tenNhanVien?: string;
  soDienThoai?: string;
  cccd?: string;
  maChucVu?: string;
}

@Injectable({
  providedIn: 'root',
})
export class EmployeeApiService extends BaseCrudApiService<
  EmployeeEntity,
  CreateEmployeeDto,
  UpdateEmployeeDto,
  string
> {
  private static readonly ENDPOINT = `${environment.apiBaseUrl}/api/nhan-vien`;

  constructor() {
    super(EmployeeApiService.ENDPOINT);
  }

  list(payload: EmployeeListRequest): Observable<ApiPageResponse<EmployeeEntity>> {
    return this.getList(payload);
  }

  detail(maNhanVien: string): Observable<ResponseModel<EmployeeEntity>> {
    return this.getById(maNhanVien);
  }

  override create(payload: CreateEmployeeDto): Observable<ResponseModel<EmployeeEntity>> {
    return super.create(payload);
  }

  override update(
    maNhanVien: string,
    payload: UpdateEmployeeDto,
  ): Observable<ResponseModel<EmployeeEntity>> {
    return super.update(maNhanVien, payload);
  }

  remove(maNhanVien: string): Observable<ResponseModel<boolean>> {
    return this.delete(maNhanVien);
  }

  removeMany(maNhanViens: string[]): Observable<ResponseModel<boolean>> {
    return this.deleteMany(maNhanViens);
  }
}

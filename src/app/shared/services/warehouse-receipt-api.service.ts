import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiPageRequest, ApiPageResponse, ResponseModel } from '../../core/models';
import { BaseCrudApiService } from '../../core/services';
import { environment } from '../../../environments/environment';

export interface WarehouseReceiptDetailEntity {
  maNguyenLieu: string;
  soLuong: number;
  donGia: number;
}

export interface WarehouseReceiptEntity {
  maPhieuNhap: string;
  maNcc: string;
  maNhanVien: string;
  ngayNhap: string;
  chiTietList: WarehouseReceiptDetailEntity[];
}

export interface CreateWarehouseReceiptDto {
  maNcc: string;
  maNhanVien: string;
  ngayNhap: string;
  chiTietList: WarehouseReceiptDetailEntity[];
}

export interface UpdateWarehouseReceiptDto {
  maNcc?: string;
  maNhanVien?: string;
  ngayNhap?: string;
  chiTietList?: WarehouseReceiptDetailEntity[];
}

export interface WarehouseReceiptListRequest extends ApiPageRequest {
  maPhieuNhap?: string;
  maNcc?: string;
  maNhanVien?: string;
}

@Injectable({
  providedIn: 'root',
})
export class WarehouseReceiptApiService extends BaseCrudApiService<
  WarehouseReceiptEntity,
  CreateWarehouseReceiptDto,
  UpdateWarehouseReceiptDto,
  string
> {
  private static readonly ENDPOINT = `${environment.apiBaseUrl}/api/phieu-nhap`;

  constructor() {
    super(WarehouseReceiptApiService.ENDPOINT);
  }

  list(payload: WarehouseReceiptListRequest): Observable<ApiPageResponse<WarehouseReceiptEntity>> {
    return this.getList(payload);
  }

  detail(maPhieuNhap: string): Observable<ResponseModel<WarehouseReceiptEntity>> {
    return this.getById(maPhieuNhap);
  }

  override create(payload: CreateWarehouseReceiptDto): Observable<ResponseModel<WarehouseReceiptEntity>> {
    return super.create(payload);
  }

  override update(
    maPhieuNhap: string,
    payload: UpdateWarehouseReceiptDto,
  ): Observable<ResponseModel<WarehouseReceiptEntity>> {
    return super.update(maPhieuNhap, payload);
  }

  remove(maPhieuNhap: string): Observable<ResponseModel<boolean>> {
    return this.delete(maPhieuNhap);
  }

  removeMany(maPhieuNhaps: string[]): Observable<ResponseModel<boolean>> {
    return this.deleteMany(maPhieuNhaps);
  }
}

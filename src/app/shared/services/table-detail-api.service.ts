import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ResponseModel, PageResult } from '../../core/models';
import { environment } from '../../../environments/environment';

export interface CreateInvoiceDetailDto {
  monAnId: string;
  soLuong: number;
}

export interface CreateInvoiceDto {
  banId: string;
  tenKhachHang: string;
  soDienThoai: string;
  chiTietList: CreateInvoiceDetailDto[];
}

export interface DetailInvoiceDto {
  maMon: string;
  tenMon: string;
  soLuong: number;
  donGia: number;
  thanhTien: number;
}

export interface BillDetailResponse {
  maHoaDon: string;
  tongTien: number;
  trangThai: string;
  tenKhachHang: string;
  soDienThoai: string;
  chiTietList: DetailInvoiceDto[];
}



@Injectable({
  providedIn: 'root',
})
export class TableDetailApiService {
  private static readonly ORDER_ENDPOINT = `${environment.apiBaseUrl}/api/hoa-don`;

  constructor(private http: HttpClient) {}

  createOrder(payload: CreateInvoiceDto): Observable<ResponseModel<boolean>> {
    return this.http.post<ResponseModel<boolean>>(TableDetailApiService.ORDER_ENDPOINT, payload);
  }

  updateOrder(billId: string, payload: CreateInvoiceDto): Observable<ResponseModel<boolean>> {
    return this.http.put<ResponseModel<boolean>>(`${TableDetailApiService.ORDER_ENDPOINT}/${billId}`, payload);
  }

  findListBillById(billId: string): Observable<PageResult<BillDetailResponse>> {
    return this.http.post<PageResult<BillDetailResponse>>(
      `${TableDetailApiService.ORDER_ENDPOINT}/search`,
      { id: billId }
    );
  }
}

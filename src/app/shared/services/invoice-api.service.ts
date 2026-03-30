import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiPageRequest, ApiPageResponse, PageResult, ResponseModel } from '../../core/models';
import { BaseCrudApiService } from '../../core/services';
import { environment } from '../../../environments/environment';

export interface InvoiceDetailEntity {
  maMon: string;
  tenMon: string;
  soLuong: number;
  donGia: number;
  thanhTien: number;
}

export interface InvoiceEntity {
  maHoaDon: string;
  tongTien: number;
  trangThai: string;
  ngayLap: string;
  tenKhachHang: string;
  soDienThoai: string;
  chiTietList: InvoiceDetailEntity[];
}

export interface InvoiceListRequest extends ApiPageRequest {
  tuNgay?: string;
  denNgay?: string;
}

@Injectable({
  providedIn: 'root',
})
export class InvoiceApiService extends BaseCrudApiService<InvoiceEntity, never, never, string> {
  private static readonly ENDPOINT = `${environment.apiBaseUrl}/api/hoa-don`;
  private static readonly PAYMENT_ENDPOINT = `${environment.apiBaseUrl}/hoa-don`;

  constructor() {
    super(InvoiceApiService.ENDPOINT);
  }

  list(payload: InvoiceListRequest): Observable<ApiPageResponse<InvoiceEntity>> {
    return this.getList<ApiPageResponse<InvoiceEntity> | PageResult<InvoiceEntity>, InvoiceListRequest>(
      payload,
    ).pipe(
      map((response) => {
        // The backend currently returns PageResult directly for /hoa-don/search,
        // while BaseServerSideList expects ApiPageResponse shape.
        if ('data' in response) {
          return response;
        }

        return {
          success: true,
          message: null,
          data: response,
          timestamp: null,
        };
      }),
    );
  }

  payInvoice(maHoaDon: string): Observable<ResponseModel<boolean>> {
    return this.http.put<ResponseModel<boolean>>(
      `${InvoiceApiService.PAYMENT_ENDPOINT}/${maHoaDon}/thanh-toan`,
      {},
    );
  }
}

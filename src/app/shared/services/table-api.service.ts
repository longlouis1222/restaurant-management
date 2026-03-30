import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ResponseModel } from '../../core/models';
import { environment } from '../../../environments/environment';

export enum TableStatusApi {
  AVAILABLE = 'AVAILABLE',
  OCCUPIED = 'OCCUPIED',
  RESERVED = 'RESERVED',
}

export interface TableWithBillResponse {
  maBan: string;
  soCho: number;
  khuVuc: string;
  tanSuatSuDung: number;
  trangThai: TableStatusApi;
  maHoaDon: string | null;
  tenKhach: string | null;
  tongTienHoaDon: number | null;
}


@Injectable({
  providedIn: 'root',
})
export class TableApiService {
  private static readonly TABLE_ENDPOINT = `${environment.apiBaseUrl}/api/ban-an`;

  constructor(private http: HttpClient) {}

  findTableList(): Observable<ResponseModel<TableWithBillResponse[]> | TableWithBillResponse[]> {
    return this.http.get<ResponseModel<TableWithBillResponse[]> | TableWithBillResponse[]>(
      `${TableApiService.TABLE_ENDPOINT}/with-bill`,
    );
  }
}

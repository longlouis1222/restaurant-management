import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiPageRequest, ApiPageResponse, ResponseModel } from '../../core/models';
import { BaseCrudApiService } from '../../core/services';
import { environment } from '../../../environments/environment';

export enum TrangThaiBan {
  AVAILABLE = 'AVAILABLE',
  OCCUPIED = 'OCCUPIED',
}

export interface TableTypeEntity {
  maBan: string;
  soCho: number;
  khuVuc: string;
  tanSuatSuDung: number;
  trangThai: TrangThaiBan;
}

export interface CreateTableTypeDto {
  maBan: string;
  soCho: number;
  khuVuc: string;
  tanSuatSuDung: number;
  trangThai: TrangThaiBan;
}

export interface UpdateTableTypeDto {
  soCho?: number;
  khuVuc?: string;
  tanSuatSuDung?: number;
  trangThai?: TrangThaiBan;
}

export interface TableTypeListRequest extends ApiPageRequest {
  maBan?: string;
  soCho?: number;
  khuVuc?: string;
  tanSuatSuDung?: number;
  trangThai?: TrangThaiBan;
}

@Injectable({
  providedIn: 'root',
})
export class TableTypeApiService extends BaseCrudApiService<
  TableTypeEntity,
  CreateTableTypeDto,
  UpdateTableTypeDto,
  string
> {
  private static readonly ENDPOINT = `${environment.apiBaseUrl}/api/ban-an`;

  constructor() {
    super(TableTypeApiService.ENDPOINT);
  }

  list(payload: TableTypeListRequest): Observable<ApiPageResponse<TableTypeEntity>> {
    return this.getList(payload);
  }

  detail(maBan: string): Observable<ResponseModel<TableTypeEntity>> {
    return this.getById(maBan);
  }

  override create(payload: CreateTableTypeDto): Observable<ResponseModel<TableTypeEntity>> {
    return super.create(payload);
  }

  override update(maBan: string, payload: UpdateTableTypeDto): Observable<ResponseModel<TableTypeEntity>> {
    return super.update(maBan, payload);
  }

  remove(maBan: string): Observable<ResponseModel<boolean>> {
    return this.delete(maBan);
  }

  removeMany(maBans: string[]): Observable<ResponseModel<boolean>> {
    return this.deleteMany(maBans);
  }
}

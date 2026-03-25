import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiPageRequest, ApiPageResponse, ResponseModel } from '../../core/models';
import { BaseCrudApiService } from '../../core/services';
import { environment } from '../../../environments/environment';

export interface SupplierEntity {
  maNcc: string;
  tenNcc: string;
  thongTin?: string | null;
}

export interface CreateSupplierDto {
  maNcc?: string;
  tenNcc: string;
  thongTin?: string;
}

export interface UpdateSupplierDto {
  tenNcc?: string;
  thongTin?: string;
}

export interface SupplierListRequest extends ApiPageRequest {
  maNcc?: string;
  tenNcc?: string;
  thongTin?: string;
}

@Injectable({
  providedIn: 'root',
})
export class SupplierApiService extends BaseCrudApiService<
  SupplierEntity,
  CreateSupplierDto,
  UpdateSupplierDto,
  string
> {
  private static readonly ENDPOINT = `${environment.apiBaseUrl}/api/nha-cung-cap`;

  constructor() {
    super(SupplierApiService.ENDPOINT);
  }

  list(payload: SupplierListRequest): Observable<ApiPageResponse<SupplierEntity>> {
    return this.getList(payload);
  }

  detail(maNcc: string): Observable<ResponseModel<SupplierEntity>> {
    return this.getById(maNcc);
  }

  override create(payload: CreateSupplierDto): Observable<ResponseModel<SupplierEntity>> {
    return super.create(payload);
  }

  override update(maNcc: string, payload: UpdateSupplierDto): Observable<ResponseModel<SupplierEntity>> {
    return super.update(maNcc, payload);
  }

  remove(maNcc: string): Observable<ResponseModel<boolean>> {
    return this.delete(maNcc);
  }

  removeMany(maNccs: string[]): Observable<ResponseModel<boolean>> {
    return this.deleteMany(maNccs);
  }
}

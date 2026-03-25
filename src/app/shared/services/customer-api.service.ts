import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiPageRequest, ApiPageResponse, ResponseModel } from '../../core/models';
import { BaseCrudApiService } from '../../core/services';
import { environment } from '../../../environments/environment';

export interface CustomerEntity {
  maKhachHang?: string;
  tenKhachHang: string;
  sdt: string;
  diaChi?: string | null;
  ngaySinh?: string | null;
  diemTichLuy?: number | null;
}

export interface CreateCustomerDto {
  tenKhachHang: string;
  sdt: string;
  diaChi?: string;
  ngaySinh?: string;
  diemTichLuy?: number;
}

export interface UpdateCustomerDto {
  tenKhachHang?: string;
  sdt?: string;
  diaChi?: string;
  ngaySinh?: string;
  diemTichLuy?: number;
}

export interface CustomerListRequest extends ApiPageRequest {
  tenKhachHang?: string;
  sdt?: string;
  diaChi?: string;
}

@Injectable({
  providedIn: 'root',
})
export class CustomerApiService extends BaseCrudApiService<
  CustomerEntity,
  CreateCustomerDto,
  UpdateCustomerDto,
  string
> {
  private static readonly ENDPOINT = `${environment.apiBaseUrl}/api/khach-hang`;

  constructor() {
    super(CustomerApiService.ENDPOINT);
  }

  list(payload: CustomerListRequest): Observable<ApiPageResponse<CustomerEntity>> {
    return this.getList(payload);
  }

  detail(id: string): Observable<ResponseModel<CustomerEntity>> {
    return this.getById(id);
  }

  override create(payload: CreateCustomerDto): Observable<ResponseModel<CustomerEntity>> {
    return super.create(payload);
  }

  override update(id: string, payload: UpdateCustomerDto): Observable<ResponseModel<CustomerEntity>> {
    return super.update(id, payload);
  }

  remove(id: string): Observable<ResponseModel<boolean>> {
    return this.delete(id);
  }

  removeMany(ids: string[]): Observable<ResponseModel<boolean>> {
    return this.deleteMany(ids);
  }
}

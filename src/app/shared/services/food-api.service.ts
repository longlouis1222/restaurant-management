import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiPageRequest, ApiPageResponse, ResponseModel } from '../../core/models';
import { BaseCrudApiService } from '../../core/services';
import { environment } from '../../../environments/environment';

export interface FoodEntity {
  maMon: string;
  tenMon: string;
  donGia: number;
  thoiGianCheBien: number;
  maNhomMon: string;
}

export interface CreateFoodDto {
  maMon: string;
  tenMon: string;
  donGia: number;
  thoiGianCheBien: number;
  maNhomMon: string;
}

export interface UpdateFoodDto {
  tenMon?: string;
  donGia?: number;
  thoiGianCheBien?: number;
  maNhomMon?: string;
}

export interface FoodListRequest extends ApiPageRequest {
  maMon?: string;
  tenMon?: string;
  maNhomMon?: string;
}

@Injectable({
  providedIn: 'root',
})
export class FoodApiService extends BaseCrudApiService<
  FoodEntity,
  CreateFoodDto,
  UpdateFoodDto,
  string
> {
  private static readonly ENDPOINT = `${environment.apiBaseUrl}/api/mon-an`;

  constructor() {
    super(FoodApiService.ENDPOINT);
  }

  list(payload: FoodListRequest): Observable<ApiPageResponse<FoodEntity>> {
    return this.getList(payload);
  }

  detail(maMon: string): Observable<ResponseModel<FoodEntity>> {
    return this.getById(maMon);
  }

  override create(payload: CreateFoodDto): Observable<ResponseModel<FoodEntity>> {
    return super.create(payload);
  }

  override update(maMon: string, payload: UpdateFoodDto): Observable<ResponseModel<FoodEntity>> {
    return super.update(maMon, payload);
  }

  remove(maMon: string): Observable<ResponseModel<boolean>> {
    return this.delete(maMon);
  }

  removeMany(maMons: string[]): Observable<ResponseModel<boolean>> {
    return this.deleteMany(maMons);
  }
}

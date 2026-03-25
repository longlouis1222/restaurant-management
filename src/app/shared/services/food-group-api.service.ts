import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiPageRequest, ApiPageResponse, ResponseModel } from '../../core/models';
import { BaseCrudApiService } from '../../core/services';
import { environment } from '../../../environments/environment';

export interface FoodGroupEntity {
  maNhomMon: string;
  tenNhomMon: string;
  moTa?: string | null;
}

export interface CreateFoodGroupDto {
  maNhomMon: string;
  tenNhomMon: string;
  moTa?: string;
}

export interface UpdateFoodGroupDto {
  tenNhomMon?: string;
  moTa?: string;
}

export interface FoodGroupListRequest extends ApiPageRequest {
  maNhomMon?: string;
  tenNhomMon?: string;
  moTa?: string;
}

@Injectable({
  providedIn: 'root',
})
export class FoodGroupApiService extends BaseCrudApiService<
  FoodGroupEntity,
  CreateFoodGroupDto,
  UpdateFoodGroupDto,
  string
> {
  private static readonly ENDPOINT = `${environment.apiBaseUrl}/api/nhom-mon-an`;

  constructor() {
    super(FoodGroupApiService.ENDPOINT);
  }

  list(payload: FoodGroupListRequest): Observable<ApiPageResponse<FoodGroupEntity>> {
    return this.getList(payload);
  }

  detail(maNhomMon: string): Observable<ResponseModel<FoodGroupEntity>> {
    return this.getById(maNhomMon);
  }

  override create(payload: CreateFoodGroupDto): Observable<ResponseModel<FoodGroupEntity>> {
    return super.create(payload);
  }

  override update(
    maNhomMon: string,
    payload: UpdateFoodGroupDto,
  ): Observable<ResponseModel<FoodGroupEntity>> {
    return super.update(maNhomMon, payload);
  }

  remove(maNhomMon: string): Observable<ResponseModel<boolean>> {
    return this.delete(maNhomMon);
  }

  removeMany(maNhomMons: string[]): Observable<ResponseModel<boolean>> {
    return this.deleteMany(maNhomMons);
  }
}

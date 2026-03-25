import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiPageRequest, ApiPageResponse, ResponseModel } from '../../core/models';
import { BaseCrudApiService } from '../../core/services';
import { environment } from '../../../environments/environment';

export interface IngredientEntity {
  maNguyenLieu: string;
  tenNguyenLieu: string;
  donViTinh: string;
  giaNhap: number;
}

export interface CreateIngredientDto {
  maNguyenLieu: string;
  tenNguyenLieu: string;
  donViTinh: string;
  giaNhap: number;
}

export interface UpdateIngredientDto {
  tenNguyenLieu?: string;
  donViTinh?: string;
  giaNhap?: number;
}

export interface IngredientListRequest extends ApiPageRequest {
  maNguyenLieu?: string;
  tenNguyenLieu?: string;
  donViTinh?: string;
}

@Injectable({
  providedIn: 'root',
})
export class IngredientApiService extends BaseCrudApiService<
  IngredientEntity,
  CreateIngredientDto,
  UpdateIngredientDto,
  string
> {
  private static readonly ENDPOINT = `${environment.apiBaseUrl}/api/nguyen-lieu`;

  constructor() {
    super(IngredientApiService.ENDPOINT);
  }

  list(payload: IngredientListRequest): Observable<ApiPageResponse<IngredientEntity>> {
    return this.getList(payload);
  }

  detail(maNguyenLieu: string): Observable<ResponseModel<IngredientEntity>> {
    return this.getById(maNguyenLieu);
  }

  override create(payload: CreateIngredientDto): Observable<ResponseModel<IngredientEntity>> {
    return super.create(payload);
  }

  override update(
    maNguyenLieu: string,
    payload: UpdateIngredientDto,
  ): Observable<ResponseModel<IngredientEntity>> {
    return super.update(maNguyenLieu, payload);
  }

  remove(maNguyenLieu: string): Observable<ResponseModel<boolean>> {
    return this.delete(maNguyenLieu);
  }

  removeMany(maNguyenLieus: string[]): Observable<ResponseModel<boolean>> {
    return this.deleteMany(maNguyenLieus);
  }
}

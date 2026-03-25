import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiPageRequest, ApiPageResponse, ResponseModel } from '../../core/models';
import { BaseCrudApiService } from '../../core/services';
import { environment } from '../../../environments/environment';

export interface PositionEntity {
	maChucVu: string;
	tenChucVu: string;
	maLuong: string;
}

export interface CreatePositionDto {
	maChucVu: string;
	tenChucVu: string;
	maLuong: string;
}

export interface UpdatePositionDto {
	tenChucVu?: string;
	maLuong?: string;
}

export interface PositionListRequest extends ApiPageRequest {
	maChucVu?: string;
	tenChucVu?: string;
	maLuong?: string;
}

@Injectable({
	providedIn: 'root',
})
export class PositionApiService extends BaseCrudApiService<
	PositionEntity,
	CreatePositionDto,
	UpdatePositionDto,
	string
> {
	private static readonly ENDPOINT = `${environment.apiBaseUrl}/api/chuc-vu`;

	constructor() {
		super(PositionApiService.ENDPOINT);
	}

	list(payload: PositionListRequest): Observable<ApiPageResponse<PositionEntity>> {
		return this.getList(payload);
	}

	detail(maChucVu: string): Observable<ResponseModel<PositionEntity>> {
		return this.getById(maChucVu);
	}

	override create(payload: CreatePositionDto): Observable<ResponseModel<PositionEntity>> {
		return super.create(payload);
	}

	override update(
		maChucVu: string,
		payload: UpdatePositionDto,
	): Observable<ResponseModel<PositionEntity>> {
		return super.update(maChucVu, payload);
	}

	remove(maChucVu: string): Observable<ResponseModel<boolean>> {
		return this.delete(maChucVu);
	}

	removeMany(maChucVus: string[]): Observable<ResponseModel<boolean>> {
		return this.deleteMany(maChucVus);
	}
}

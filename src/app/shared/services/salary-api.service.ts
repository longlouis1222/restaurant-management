import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiPageRequest, ApiPageResponse, ResponseModel } from '../../core/models';
import { BaseCrudApiService } from '../../core/services';
import { environment } from '../../../environments/environment';

export interface SalaryEntity {
	maLuong: string;
	mucLuong: number;
	ngayCongTheoThang: number;
	ngayCongThucTe: number;
	thuong: number;
	phat: number;
	ghiChu?: string | null;
}

export interface CreateSalaryDto {
	maLuong: string;
	mucLuong: number;
	ngayCongTheoThang: number;
	ngayCongThucTe: number;
	thuong?: number;
	phat?: number;
	ghiChu?: string;
}

export interface UpdateSalaryDto {
	mucLuong?: number;
	ngayCongTheoThang?: number;
	ngayCongThucTe?: number;
	thuong?: number;
	phat?: number;
	ghiChu?: string;
}

export interface SalaryListRequest extends ApiPageRequest {
	maLuong?: string;
	mucLuong?: number;
	thuong?: number;
	phat?: number;
	ngayCongTheoThang?: number;
	ngayCongThucTe?: number;
	ghiChu?: string;
}

@Injectable({
	providedIn: 'root',
})
export class SalaryApiService extends BaseCrudApiService<
	SalaryEntity,
	CreateSalaryDto,
	UpdateSalaryDto,
	string
> {
	private static readonly ENDPOINT = `${environment.apiBaseUrl}/api/luong`;

	constructor() {
		super(SalaryApiService.ENDPOINT);
	}

	list(payload: SalaryListRequest): Observable<ApiPageResponse<SalaryEntity>> {
		return this.getList(payload);
	}

	detail(maLuong: string): Observable<ResponseModel<SalaryEntity>> {
		return this.getById(maLuong);
	}

	override create(payload: CreateSalaryDto): Observable<ResponseModel<SalaryEntity>> {
		return super.create(payload);
	}

	override update(maLuong: string, payload: UpdateSalaryDto): Observable<ResponseModel<SalaryEntity>> {
		return super.update(maLuong, payload);
	}

	remove(maLuong: string): Observable<ResponseModel<boolean>> {
		return this.delete(maLuong);
	}

	removeMany(maLuongs: string[]): Observable<ResponseModel<boolean>> {
		return this.deleteMany(maLuongs);
	}
}

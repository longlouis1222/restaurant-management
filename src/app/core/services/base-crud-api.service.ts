import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ResponseModel } from '../models';

@Injectable({
	providedIn: 'root',
})
export abstract class BaseCrudApiService<
	TEntity,
	TCreate = Partial<TEntity>,
	TUpdate = Partial<TEntity>,
	TId extends string | number = string,
> {
	protected readonly http = inject(HttpClient);

	protected constructor(protected readonly endpoint: string) {}

	getList<TResponse = TEntity[], TBody = Record<string, unknown>>(body?: TBody): Observable<TResponse> {
		return this.http.post<TResponse>(this.endpoint + '/search', body ?? ({} as TBody));
	}

	getById(id: TId): Observable<ResponseModel<TEntity>> {
		return this.http.get<ResponseModel<TEntity>>(`${this.endpoint}/${id}`);
	}

	create(payload: TCreate): Observable<ResponseModel<TEntity>> {
		return this.http.post<ResponseModel<TEntity>>(this.endpoint, payload);
	}

	update(id: TId, payload: TUpdate): Observable<ResponseModel<TEntity>> {
		return this.http.put<ResponseModel<TEntity>>(`${this.endpoint}/${id}`, payload);
	}

	delete(id: TId): Observable<ResponseModel<boolean>> {
		return this.http.delete<ResponseModel<boolean>>(`${this.endpoint}/${id}`);
	}

	deleteMany(ids: TId[]): Observable<ResponseModel<boolean>> {
		return this.http.delete<ResponseModel<boolean>>(`${this.endpoint}`, { body: ids });
	}
}

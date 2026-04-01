import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface NumberOfTableAverageByDayItem {
  soCho: number;
  soBanDuocSuDungTrungBinhMoiNgay: number;
}

export interface FrequencyOfOrderItem {
  maMon: string;
  tenMon: string;
  tongSoLuong: number;
  tongDoanhThu: number;
}

export interface TopOrderItem {
  maMon: string;
  tenMon: string;
  tongSoLuong: number;
  tongDoanhThu: number;
}

export interface TopOrderResponse {
  content: TopOrderItem[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface IngredientEachDayItem {
  ngay: string;
  maNguyenLieu: string;
  tenNguyenLieu: string;
  tongSoLuong: number;
  tongChiPhi: number;
}

@Injectable({
  providedIn: 'root',
})
export class ReportApiService {
  private static readonly REPORT_ENDPOINT = `${environment.apiBaseUrl}/api`;

  constructor(private http: HttpClient) {}

  getAverageByDay(nam: number, thang: number): Observable<NumberOfTableAverageByDayItem[]> {
    return this.http.get<NumberOfTableAverageByDayItem[]>(
      `${ReportApiService.REPORT_ENDPOINT}/bao-cao/ban-an/trung-binh-theo-ngay`,
      {
        params: {
          nam,
          thang,
        },
      },
    );
  }

  getFrequencyOfOrder(nam: number, thang: number): Observable<FrequencyOfOrderItem[]> {
    return this.http.get<FrequencyOfOrderItem[]>(
      `${ReportApiService.REPORT_ENDPOINT}/bao-cao/mon-an/thong-ke-theo-thang`,
      {
        params: {
          nam,
          thang,
        },
      },
    );
  }

  getTopOrder(
    fromDate: string,
    toDate: string,
    page = 0,
    size = 99,
  ): Observable<TopOrderResponse> {
    return this.http.get<TopOrderResponse>(
      `${ReportApiService.REPORT_ENDPOINT}/bao-cao/mon-an/top`,
      {
        params: {
          fromDate,
          toDate,
          page,
          size,
        },
      },
    );
  }

  getIngredientEachDay(fromDate: string, toDate: string): Observable<IngredientEachDayItem[]> {
    return this.http.get<IngredientEachDayItem[]>(
      `${ReportApiService.REPORT_ENDPOINT}/bao-cao/nguyen-lieu/theo-ngay`,
      {
        params: {
          fromDate,
          toDate,
        },
      },
    );
  }
}

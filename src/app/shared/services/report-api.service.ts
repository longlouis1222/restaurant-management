import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface NumberOfTableAverageByDayItem {
  soCho: number;
  soBanDuocSuDungTrungBinhMoiNgay: number;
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
}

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

export interface SupplierOfMonthItem {
  maNhaCungCap: string;
  tenNhaCungCap: string;
  tongSoLuongNguyenLieu: number;
  tongChiPhi: number;
}

export interface EmployeeSalaryOfMonthItem {
  maNhanVien: string;
  tenNhanVien: string;
  maChucVu: string;
  tenChucVu: string;
  luongCoBan: number;
  tongKhachTrongThang: number;
  thuong: number;
  luongThucNhan: number;
}

export interface IncomeByDayItem {
  ngay: string;
  doanhThu: number;
}

export interface IngredientCostByDayItem {
  ngay: string;
  tongChiPhi: number;
}

export interface ProfitByDayItem {
  ngay: string;
  doanhThu: number;
  chiPhi: number;
  loiNhuan: number;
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

  getSupplierOfMonth(nam: number, thang: number): Observable<SupplierOfMonthItem[]> {
    return this.http.get<SupplierOfMonthItem[]>(
      `${ReportApiService.REPORT_ENDPOINT}/bao-cao/nha-cung-cap/theo-thang`,
      {
        params: {
          nam,
          thang,
        },
      },
    );
  }

  getEmployeeSalaryOfMonth(nam: number, thang: number): Observable<EmployeeSalaryOfMonthItem[]> {
    return this.http.get<EmployeeSalaryOfMonthItem[]>(
      `${ReportApiService.REPORT_ENDPOINT}/bao-cao/nhan-vien/luong-theo-thang`,
      {
        params: {
          nam,
          thang,
        },
      },
    );
  }

  getIncomeByDay(fromDate: string, toDate: string): Observable<IncomeByDayItem[]> {
    return this.http.get<IncomeByDayItem[]>(
      `${ReportApiService.REPORT_ENDPOINT}/bao-cao/doanh-thu/theo-ngay`,
      {
        params: {
          fromDate,
          toDate,
        },
      },
    );
  }

  getIngredientCostByDay(fromDate: string, toDate: string): Observable<IngredientCostByDayItem[]> {
    return this.http.get<IngredientCostByDayItem[]>(
      `${ReportApiService.REPORT_ENDPOINT}/bao-cao/chi-phi/theo-ngay`,
      {
        params: {
          fromDate,
          toDate,
        },
      },
    );
  }

  getProfitByDay(fromDate: string, toDate: string): Observable<ProfitByDayItem[]> {
    return this.http.get<ProfitByDayItem[]>(
      `${ReportApiService.REPORT_ENDPOINT}/bao-cao/loi-nhuan/theo-ngay`,
      {
        params: {
          fromDate,
          toDate,
        },
      },
    );
  }
}

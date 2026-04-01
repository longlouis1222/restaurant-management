import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormControl } from '@angular/forms';
import { BehaviorSubject, Subject, finalize, takeUntil } from 'rxjs';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import { SharedModule } from '../../../shared/shared.module';
import { ReportApiService, TopOrderResponse } from '../../../shared/services/report-api.service';
import { BarChartComponent, BarChartConfig } from '../../../shared/components/bar-chart/bar-chart.component';

@Component({
  selector: 'app-top-order',
  standalone: true,
  imports: [SharedModule, BarChartComponent],
  templateUrl: './top-order.html',
})
export class TopOrder implements OnInit, OnDestroy {
  isLoading$ = new BehaviorSubject<boolean>(false);
  dateRangeControl = new FormControl<[Date, Date] | null>(this.getDefaultDateRange());
  chartConfig: BarChartConfig = {
    labels: [],
    data: [],
    seriesName: 'Doanh thu (VND)',
    rotateAngle: 30,
  };
  private destroy$ = new Subject<void>();

  constructor(
    private reportApiService: ReportApiService,
    private notification: NzNotificationService,
  ) {}

  ngOnInit(): void {
    const initialRange = this.dateRangeControl.value;
    if (initialRange) {
      this.fetchTopOrderData(initialRange[0], initialRange[1]);
    }

    this.dateRangeControl.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe((range) => {
        if (range) {
          this.fetchTopOrderData(range[0], range[1]);
        }
      });
  }

  fetchTopOrderData(fromDate: Date, toDate: Date): void {
    this.isLoading$.next(true);
    this.reportApiService
      .getTopOrder(this.toDateParam(fromDate), this.toDateParam(toDate))
      .pipe(
        finalize(() => this.isLoading$.next(false)),
        takeUntil(this.destroy$),
      )
      .subscribe({
        next: (response: TopOrderResponse) => {
          const items = response.content ?? [];
          this.chartConfig = {
            labels: items.map((item) => item.tenMon),
            data: items.map((item) => Number(item.tongDoanhThu)),
            seriesName: 'Doanh thu (VND)',
            rotateAngle: 30,
          };
        },
        error: () => {
          this.notification.error(
            'Lỗi',
            'Không thể tải dữ liệu top món bán chạy.',
          );
          this.chartConfig = {
            labels: [],
            data: [],
            seriesName: 'Doanh thu (VND)',
            rotateAngle: 30,
          };
        },
      });
  }

  private getDefaultDateRange(): [Date, Date] {
    const now = new Date();
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    return [firstDayOfMonth, now];
  }

  private toDateParam(date: Date): string {
    const year = date.getFullYear();
    const month = `${date.getMonth() + 1}`.padStart(2, '0');
    const day = `${date.getDate()}`.padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.isLoading$.complete();
  }
}

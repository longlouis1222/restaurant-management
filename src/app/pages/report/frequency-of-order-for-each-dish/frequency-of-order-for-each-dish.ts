import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormControl } from '@angular/forms';
import { BehaviorSubject, Subject, finalize, takeUntil } from 'rxjs';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import { SharedModule } from '../../../shared/shared.module';
import { FrequencyOfOrderItem, ReportApiService } from '../../../shared/services/report-api.service';
import { BarChartComponent, BarChartConfig } from '../../../shared/components/bar-chart/bar-chart.component';

@Component({
  selector: 'app-frequency-of-order-for-each-dish',
  standalone: true,
  imports: [SharedModule, BarChartComponent],
  templateUrl: './frequency-of-order-for-each-dish.html',
  styleUrl: './frequency-of-order-for-each-dish.scss',
})
export class FrequencyOfOrderForEachDish implements OnInit, OnDestroy {
  isLoading$ = new BehaviorSubject<boolean>(false);
  dateControl = new FormControl<Date | null>(new Date());
  chartConfig: BarChartConfig = {
    labels: [],
    data: [],
    seriesName: 'Số lượng',
  };
  private destroy$ = new Subject<void>();

  constructor(
    private reportApiService: ReportApiService,
    private notification: NzNotificationService,
  ) {}

  ngOnInit(): void {
    this.fetchFrequencyData(new Date());
    this.dateControl.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe((date) => {
        if (date) {
          this.fetchFrequencyData(date);
        }
      });
  }

  fetchFrequencyData(date: Date): void {
    this.isLoading$.next(true);
    const nam = date.getFullYear();
    const thang = date.getMonth() + 1;
    this.reportApiService
      .getFrequencyOfOrder(nam, thang)
      .pipe(
        finalize(() => this.isLoading$.next(false)),
        takeUntil(this.destroy$),
      )
      .subscribe({
        next: (response: FrequencyOfOrderItem[]) => {
          this.chartConfig = {
            labels: response.map((item) => item.tenMon),
            data: response.map((item) => item.tongSoLuong),
            seriesName: 'Số lượng',
          };
        },
        error: () => {
          this.notification.error(
            'Lỗi',
            'Không thể tải dữ liệu báo cáo tần suất gọi món.',
          );
          this.chartConfig = {
            labels: [],
            data: [],
            seriesName: 'Số lượng',
          };
        },
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.isLoading$.complete();
  }
}

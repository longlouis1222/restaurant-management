import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormControl } from '@angular/forms';
import { BehaviorSubject, Subject, finalize, takeUntil } from 'rxjs';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import { BarChartComponent, BarChartConfig } from '../../../shared/components/bar-chart/bar-chart.component';
import {
  IngredientEachDayItem,
  ReportApiService,
} from '../../../shared/services/report-api.service';
import { SharedModule } from '../../../shared/shared.module';

@Component({
  selector: 'app-ingredient-each-day',
  standalone: true,
  imports: [SharedModule, BarChartComponent],
  templateUrl: './ingredient-each-day.html',
})
export class IngredientEachDay implements OnInit, OnDestroy {
  isLoading$ = new BehaviorSubject<boolean>(false);
  dateRangeControl = new FormControl<[Date, Date] | null>(this.getDefaultDateRange());
  chartConfig: BarChartConfig = {
    labels: [],
    data: [],
    seriesName: 'Tổng số lượng',
    rotateAngle: 30,
    tooltipExtraLabel: 'Tổng chi phí',
    tooltipExtraData: [],
  };

  private destroy$ = new Subject<void>();

  constructor(
    private reportApiService: ReportApiService,
    private notification: NzNotificationService,
  ) {}

  ngOnInit(): void {
    const initialRange = this.dateRangeControl.value;
    if (initialRange) {
      this.fetchIngredientEachDay(initialRange[0], initialRange[1]);
    }

    this.dateRangeControl.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe((range) => {
        if (range) {
          this.fetchIngredientEachDay(range[0], range[1]);
        }
      });
  }

  private fetchIngredientEachDay(fromDate: Date, toDate: Date): void {
    this.isLoading$.next(true);

    this.reportApiService
      .getIngredientEachDay(this.toDateParam(fromDate), this.toDateParam(toDate))
      .pipe(
        finalize(() => this.isLoading$.next(false)),
        takeUntil(this.destroy$),
      )
      .subscribe({
        next: (items: IngredientEachDayItem[]) => {
          this.chartConfig = this.mapToChartConfig(fromDate, toDate, items ?? []);
        },
        error: () => {
          this.notification.error('Lỗi', 'Không thể tải dữ liệu thống kê nguyên liệu.');
          this.chartConfig = this.mapToChartConfig(fromDate, toDate, []);
        },
      });
  }

  private mapToChartConfig(fromDate: Date, toDate: Date, items: IngredientEachDayItem[]): BarChartConfig {
    const days = this.getDaysInRange(fromDate, toDate);
    const quantityByDate = new Map<string, number>();
    const costByDate = new Map<string, number>();

    for (const item of items) {
      const key = item.ngay;
      quantityByDate.set(key, (quantityByDate.get(key) ?? 0) + Number(item.tongSoLuong));
      costByDate.set(key, (costByDate.get(key) ?? 0) + Number(item.tongChiPhi));
    }

    return {
      labels: days,
      data: days.map((day) => quantityByDate.get(day) ?? 0),
      tooltipExtraLabel: 'Tổng chi phí',
      tooltipExtraData: days.map((day) => costByDate.get(day) ?? 0),
      seriesName: 'Tổng số lượng',
      rotateAngle: 30,
    };
  }

  private getDaysInRange(fromDate: Date, toDate: Date): string[] {
    const start = this.startOfDay(fromDate);
    const end = this.startOfDay(toDate);
    const days: string[] = [];

    for (let cursor = new Date(start); cursor <= end; cursor.setDate(cursor.getDate() + 1)) {
      days.push(this.toDateParam(cursor));
    }

    return days;
  }

  private startOfDay(value: Date): Date {
    return new Date(value.getFullYear(), value.getMonth(), value.getDate());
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

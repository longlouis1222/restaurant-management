import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormControl } from '@angular/forms';
import { BehaviorSubject, Subject, finalize, takeUntil } from 'rxjs';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import { BarChartComponent, BarChartConfig } from '../../../shared/components/bar-chart/bar-chart.component';
import { IngredientCostByDayItem, ReportApiService } from '../../../shared/services/report-api.service';
import { SharedModule } from '../../../shared/shared.module';

@Component({
	selector: 'app-ingredient-cost-by-day',
	standalone: true,
	imports: [SharedModule, BarChartComponent],
	templateUrl: './ingredient-cost-by-day.html',
})
export class IngredientCostByDay implements OnInit, OnDestroy {
	isLoading$ = new BehaviorSubject<boolean>(false);
	dateRangeControl = new FormControl<[Date, Date] | null>(this.getDefaultDateRange());
	chartConfig: BarChartConfig = {
		labels: [],
		data: [],
		seriesName: 'Tổng chi phí',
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
			this.fetchIngredientCostByDay(initialRange[0], initialRange[1]);
		}

		this.dateRangeControl.valueChanges
			.pipe(takeUntil(this.destroy$))
			.subscribe((range) => {
				if (range) {
					this.fetchIngredientCostByDay(range[0], range[1]);
				}
			});
	}

	private fetchIngredientCostByDay(fromDate: Date, toDate: Date): void {
		this.isLoading$.next(true);

		this.reportApiService
			.getIngredientCostByDay(this.toDateParam(fromDate), this.toDateParam(toDate))
			.pipe(
				finalize(() => this.isLoading$.next(false)),
				takeUntil(this.destroy$),
			)
			.subscribe({
				next: (items: IngredientCostByDayItem[]) => {
					const safeItems = items ?? [];
					this.chartConfig = {
						labels: safeItems.map((item) => item.ngay),
						data: safeItems.map((item) => Number(item.tongChiPhi)),
						seriesName: 'Tổng chi phí',
						rotateAngle: 30,
					};
				},
				error: () => {
					this.notification.error('Lỗi', 'Không thể tải dữ liệu chi phí nguyên liệu theo ngày.');
					this.chartConfig = {
						labels: [],
						data: [],
						seriesName: 'Tổng chi phí',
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

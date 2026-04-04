import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormControl } from '@angular/forms';
import { BehaviorSubject, Subject, finalize, takeUntil } from 'rxjs';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import { BarChartComponent, BarChartConfig } from '../../../shared/components/bar-chart/bar-chart.component';
import { ProfitByDayItem, ReportApiService } from '../../../shared/services/report-api.service';
import { SharedModule } from '../../../shared/shared.module';

@Component({
	selector: 'app-profit-per-day',
	standalone: true,
	imports: [SharedModule, BarChartComponent],
	templateUrl: './profit-per-day.html',
})
export class ProfitPerDay implements OnInit, OnDestroy {
	isLoading$ = new BehaviorSubject<boolean>(false);
	dateRangeControl = new FormControl<[Date, Date] | null>(this.getDefaultDateRange());
	chartConfig: BarChartConfig = {
		labels: [],
		data: [],
		seriesName: 'Lợi nhuận',
		tooltipExtraItems: [
			{ label: 'Doanh thu', data: [] },
			{ label: 'Chi phí', data: [] },
		],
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
			this.fetchProfitByDay(initialRange[0], initialRange[1]);
		}

		this.dateRangeControl.valueChanges
			.pipe(takeUntil(this.destroy$))
			.subscribe((range) => {
				if (range) {
					this.fetchProfitByDay(range[0], range[1]);
				}
			});
	}

	private fetchProfitByDay(fromDate: Date, toDate: Date): void {
		this.isLoading$.next(true);

		this.reportApiService
			.getProfitByDay(this.toDateParam(fromDate), this.toDateParam(toDate))
			.pipe(
				finalize(() => this.isLoading$.next(false)),
				takeUntil(this.destroy$),
			)
			.subscribe({
				next: (items: ProfitByDayItem[]) => {
					const safeItems = items ?? [];
					this.chartConfig = {
						labels: safeItems.map((item) => item.ngay),
						data: safeItems.map((item) => Number(item.loiNhuan)),
						seriesName: 'Lợi nhuận',
						tooltipExtraItems: [
							{
								label: 'Doanh thu',
								data: safeItems.map((item) => Number(item.doanhThu)),
							},
							{
								label: 'Chi phí',
								data: safeItems.map((item) => Number(item.chiPhi)),
							},
						],
						rotateAngle: 30,
					};
				},
				error: () => {
					this.notification.error('Lỗi', 'Không thể tải dữ liệu lợi nhuận theo ngày.');
					this.chartConfig = {
						labels: [],
						data: [],
						seriesName: 'Lợi nhuận',
						tooltipExtraItems: [
							{ label: 'Doanh thu', data: [] },
							{ label: 'Chi phí', data: [] },
						],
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

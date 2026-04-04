import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormControl } from '@angular/forms';
import { BehaviorSubject, Subject, finalize, takeUntil } from 'rxjs';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import { BarChartComponent, BarChartConfig } from '../../../shared/components/bar-chart/bar-chart.component';
import { ReportApiService, SupplierOfMonthItem } from '../../../shared/services/report-api.service';
import { SharedModule } from '../../../shared/shared.module';

@Component({
	selector: 'app-supplier-of-month',
	standalone: true,
	imports: [SharedModule, BarChartComponent],
	templateUrl: './supplier-of-month.html',
})
export class SupplierOfMonth implements OnInit, OnDestroy {
	isLoading$ = new BehaviorSubject<boolean>(false);
	dateControl = new FormControl<Date | null>(new Date());
	chartConfig: BarChartConfig = {
		labels: [],
		data: [],
		seriesName: 'Tổng số lượng nguyên liệu',
		tooltipExtraLabel: 'Tổng chi phí',
		tooltipExtraData: [],
		rotateAngle: 30,
	};

	private destroy$ = new Subject<void>();

	constructor(
		private reportApiService: ReportApiService,
		private notification: NzNotificationService,
	) {}

	ngOnInit(): void {
		this.fetchSupplierOfMonth(new Date());

		this.dateControl.valueChanges
			.pipe(takeUntil(this.destroy$))
			.subscribe((date) => {
				if (date) {
					this.fetchSupplierOfMonth(date);
				}
			});
	}

	private fetchSupplierOfMonth(date: Date): void {
		const nam = date.getFullYear();
		const thang = date.getMonth() + 1;

		this.isLoading$.next(true);
		this.reportApiService
			.getSupplierOfMonth(nam, thang)
			.pipe(
				finalize(() => this.isLoading$.next(false)),
				takeUntil(this.destroy$),
			)
			.subscribe({
				next: (items: SupplierOfMonthItem[]) => {
					this.chartConfig = {
						labels: items.map((item) => item.tenNhaCungCap),
						data: items.map((item) => Number(item.tongSoLuongNguyenLieu)),
						seriesName: 'Tổng số lượng nguyên liệu',
						tooltipExtraLabel: 'Tổng chi phí',
						tooltipExtraData: items.map((item) => Number(item.tongChiPhi)),
						rotateAngle: 30,
					};
				},
				error: () => {
					this.notification.error('Lỗi', 'Không thể tải dữ liệu thống kê nhà cung cấp.');
					this.chartConfig = {
						labels: [],
						data: [],
						seriesName: 'Tổng số lượng nguyên liệu',
						tooltipExtraLabel: 'Tổng chi phí',
						tooltipExtraData: [],
						rotateAngle: 30,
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

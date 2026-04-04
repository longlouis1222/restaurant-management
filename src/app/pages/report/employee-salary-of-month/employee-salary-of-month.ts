import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormControl } from '@angular/forms';
import { BehaviorSubject, Subject, finalize, takeUntil } from 'rxjs';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import { BarChartComponent, BarChartConfig } from '../../../shared/components/bar-chart/bar-chart.component';
import {
	EmployeeSalaryOfMonthItem,
	ReportApiService,
} from '../../../shared/services/report-api.service';
import { SharedModule } from '../../../shared/shared.module';

@Component({
	selector: 'app-employee-salary-of-month',
	standalone: true,
	imports: [SharedModule, BarChartComponent],
	templateUrl: './employee-salary-of-month.html',
})
export class EmployeeSalaryOfMonth implements OnInit, OnDestroy {
	isLoading$ = new BehaviorSubject<boolean>(false);
	dateControl = new FormControl<Date | null>(new Date());
	chartConfig: BarChartConfig = {
		labels: [],
		data: [],
		seriesName: 'Lương thực nhận',
		tooltipExtraItems: [
			{ label: 'Tổng khách trong tháng', data: [] },
			{ label: 'Thưởng', data: [] },
		],
		rotateAngle: 30,
	};

	private destroy$ = new Subject<void>();

	constructor(
		private reportApiService: ReportApiService,
		private notification: NzNotificationService,
	) {}

	ngOnInit(): void {
		this.fetchEmployeeSalary(new Date());

		this.dateControl.valueChanges
			.pipe(takeUntil(this.destroy$))
			.subscribe((date) => {
				if (date) {
					this.fetchEmployeeSalary(date);
				}
			});
	}

	private fetchEmployeeSalary(date: Date): void {
		const nam = date.getFullYear();
		const thang = date.getMonth() + 1;

		this.isLoading$.next(true);
		this.reportApiService
			.getEmployeeSalaryOfMonth(nam, thang)
			.pipe(
				finalize(() => this.isLoading$.next(false)),
				takeUntil(this.destroy$),
			)
			.subscribe({
				next: (items: EmployeeSalaryOfMonthItem[]) => {
					this.chartConfig = {
						labels: items.map((item) => item.tenNhanVien),
						data: items.map((item) => Number(item.luongThucNhan)),
						seriesName: 'Lương thực nhận',
						tooltipExtraItems: [
							{
								label: 'Tổng khách trong tháng',
								data: items.map((item) => Number(item.tongKhachTrongThang)),
							},
							{
								label: 'Thưởng',
								data: items.map((item) => Number(item.thuong)),
							},
						],
						rotateAngle: 30,
					};
				},
				error: () => {
					this.notification.error('Lỗi', 'Không thể tải dữ liệu lương theo tháng của nhân viên.');
					this.chartConfig = {
						labels: [],
						data: [],
						seriesName: 'Lương thực nhận',
						tooltipExtraItems: [
							{ label: 'Tổng khách trong tháng', data: [] },
							{ label: 'Thưởng', data: [] },
						],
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

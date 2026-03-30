import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormControl } from '@angular/forms';
import { BehaviorSubject, Observable, Subject, finalize, startWith, takeUntil, tap } from 'rxjs';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import { SharedModule } from '../../../shared/shared.module';
import {
  NumberOfTableAverageByDayItem,
  ReportApiService,
} from '../../../shared/services/report-api.service';

@Component({
  selector: 'app-number-of-table',
  standalone: true,
  imports: [SharedModule],
  templateUrl: './number-of-table.html',
})
export class NumberOfTable implements OnInit, OnDestroy {
  isLoading$ = new BehaviorSubject<boolean>(false);
  dateControl = new FormControl<Date | null>(new Date());
  reportItem: NumberOfTableAverageByDayItem[] = [];
  private destroy$ = new Subject<void>();

  constructor(
    private reportApiService: ReportApiService,
    private notification: NzNotificationService,
  ) {}

  ngOnInit(): void {
    this.fetchAverageByDay(new Date());
    this.dateControl.valueChanges.subscribe((date) => {
      if (date) {
        this.fetchAverageByDay(date);
      }
    });
  }

  fetchAverageByDay(date: Date): void {
    this.isLoading$.next(true);
    const nam = date.getFullYear();
    const thang = date.getMonth() + 1;
    this.reportApiService
      .getAverageByDay(nam, thang)
      .pipe(
        finalize(() => this.isLoading$.next(false)),
        takeUntil(this.destroy$),
      )
      .subscribe({
        next: (response: any) => {
          console.log(response);

          this.reportItem = response.length > 0 ? response : [];
        },
        error: () => {
          this.notification.error(
            'Loi',
            'Khong the tai du lieu bao cao so ban trung binh theo ngay.',
          );
        },
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.isLoading$.complete();
  }
}

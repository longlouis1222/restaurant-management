import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { SharedModule } from '../../../shared/shared.module';
import { Router } from '@angular/router';
import {
  TableApiService,
  TableStatusApi,
  TableWithBillResponse,
} from '../../../shared/services/table-api.service';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import { ResponseModel } from '../../../core/models';
import { finalize } from 'rxjs';

type TableStatus = 'empty' | 'occupied' | 'reserved';

interface TableItem {
  maBan: string;
  status: TableStatus;
  soCho: number;
  khuVuc: string;
  maHoaDon?: string;
  customer?: string;
  total?: number;
}

@Component({
  selector: 'app-table',
  imports: [SharedModule],
  templateUrl: './table.html',
  styleUrl: './table.scss',
})
export class TablePage implements OnInit {
  listOfTables: TableItem[] = [];
  filteredTables: TableItem[] = [];
  isLoading = false;

  filter: 'all' | TableStatus = 'all';

  constructor(
    private router: Router,
    private tableApiService: TableApiService,
    private notification: NzNotificationService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.loadTables();
  }

  applyFilter(): void {
    if (this.filter === 'all') {
      this.filteredTables = [...this.listOfTables];
    } else {
      this.filteredTables = this.listOfTables.filter((t) => t.status === this.filter);
    }
  }

  onFilterChange(value: 'all' | TableStatus): void {
    this.filter = value;
    this.applyFilter();
  }

  viewTableDetail(maBan: string, maHoaDon?: string): void {
    this.router.navigate([`/restaurant/table/list/${maBan}/${maHoaDon}`]);
  }

  private loadTables(): void {
    this.isLoading = true;
    this.tableApiService
      .findTableList()
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe({
        next: (response) => {
          const items = this.extractTableList(response).map((item) => this.mapToTableItem(item));
          this.listOfTables = [...items];
          this.applyFilter();
          this.cdr.detectChanges();
        },
        error: () => {
          this.listOfTables = [];
          this.filteredTables = [];
          this.notification.error('Lỗi', 'Không tải được danh sách bàn ăn');
        },
      });
  }

  private extractTableList(
    response: ResponseModel<TableWithBillResponse[]> | TableWithBillResponse[],
  ): TableWithBillResponse[] {
    if (Array.isArray(response)) {
      return response;
    }

    return response.data ?? [];
  }

  private mapToTableItem(item: TableWithBillResponse): TableItem {
    return {
      maBan: item.maBan,
      status: this.toUiStatus(item.trangThai),
      soCho: item.soCho,
      khuVuc: item.khuVuc,
      maHoaDon: item.maHoaDon ?? undefined,
      customer: item.tenKhach ?? undefined,
      total: item.tongTienHoaDon ?? undefined,
    };
  }

  private toUiStatus(status: TableStatusApi): TableStatus {
    if (status === TableStatusApi.OCCUPIED) {
      return 'occupied';
    }

    if (status === TableStatusApi.RESERVED) {
      return 'reserved';
    }

    return 'empty';
  }
}

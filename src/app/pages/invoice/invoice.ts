import { AfterViewInit, ChangeDetectorRef, Component, OnInit, ViewChild, inject } from '@angular/core';
import { SharedModule } from '../../shared/shared.module';
import { BaseServerSideList } from '../../core/components/base-server-side-list';
import { ApiPageRequest, ApiPageResponse } from '../../core/models';
import {
  InvoiceApiService,
  InvoiceEntity,
  InvoiceListRequest,
} from '../../shared/services/invoice-api.service';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import { finalize, Observable } from 'rxjs';

interface InvoiceItem {
  id: string;
  maHoaDon: string;
  ngayLap: string;
  trangThai: string;
  tenKhachHang: string;
  soDienThoai: string;
  tongTien: number;
  soMon: number;
}

@Component({
  selector: 'app-invoice',
  imports: [SharedModule],
  templateUrl: './invoice.html',
  styleUrl: './invoice.scss',
})
export class Invoice
  extends BaseServerSideList<InvoiceItem, InvoiceEntity, string>
  implements OnInit, AfterViewInit
{
  private readonly invoiceApiService = inject(InvoiceApiService);
  selectedDateRange: Date[] | null = null;
  payingInvoiceId: string | null = null;
  isPayConfirmVisible: boolean = false;
  pendingPayInvoiceId: string | null = null;

  constructor(private notification: NzNotificationService) {
    super();
  }

  ngOnInit(): void {
    this.initServerSideList();
  }

  ngAfterViewInit(): void {
    setTimeout(() => this.loadList(), 0);
  }

  protected fetchList(payload: ApiPageRequest): Observable<ApiPageResponse<InvoiceEntity>> {
    return this.invoiceApiService.list(payload as InvoiceListRequest);
  }

  protected override buildListRequest(): InvoiceListRequest {
    const basePayload = super.buildListRequest();

    return {
      ...basePayload,
      tuNgay: this.formatDateTime(this.selectedDateRange?.[0], false),
      denNgay: this.formatDateTime(this.selectedDateRange?.[1], true),
    };
  }

  onDateRangeChange(value: Date[] | null): void {
    this.selectedDateRange = value;
    this.pageIndex = 1;
    this.loadList();
  }

  protected mapListItem(item: InvoiceEntity): InvoiceItem {
    return {
      id: item.maHoaDon,
      maHoaDon: item.maHoaDon,
      ngayLap: item.ngayLap,
      trangThai: item.trangThai,
      tenKhachHang: item.tenKhachHang,
      soDienThoai: item.soDienThoai,
      tongTien: item.tongTien,
      soMon: item.chiTietList?.length ?? 0,
    };
  }

  protected onLoadListError(): void {
    this.notification.error('Lỗi', 'Không tải được danh sách hóa đơn');
  }

  getStatusColor(status: string): string {
    switch ((status || '').toUpperCase()) {
      case 'NEW':
        return 'processing';
      case 'PAID':
        return 'success';
      case 'CANCELED':
        return 'error';
      default:
        return 'default';
    }
  }

  getStatusLabel(status: string): string {
    switch ((status || '').toUpperCase()) {
      case 'NEW':
        return 'Mới';
      case 'PAID':
        return 'Đã thanh toán';
      case 'CANCELED':
        return 'Đã hủy';
      default:
        return status || 'Không xác định';
    }
  }

  onConfirmPay(maHoaDon: string): void {
    this.payingInvoiceId = maHoaDon;
    this.isLoadingSubject.next(true);

    this.invoiceApiService
      .payInvoice(maHoaDon)
      .pipe(
        finalize(() => {
          this.payingInvoiceId = null;
          this.isLoadingSubject.next(false);
        }),
      )
      .subscribe({
        next: () => {
          this.notification.success('Thành công', 'Thanh toán hóa đơn thành công');
          this.loadList();
        },
        error: () => {
          this.notification.error('Lỗi', 'Không thể thanh toán hóa đơn');
        },
      });
  }

  onPayClick(maHoaDon: string, status: string, event?: MouseEvent): void {
    event?.stopPropagation();

    if (!this.canPay(status) || this.isPayConfirmVisible || !!this.payingInvoiceId) {
      return;
    }

    this.pendingPayInvoiceId = maHoaDon;
    this.isPayConfirmVisible = true;
  }

  onPayConfirmVisibleChange(visible: boolean): void {
    this.isPayConfirmVisible = visible;
    if (!visible && !this.payingInvoiceId) {
      this.pendingPayInvoiceId = null;
    }
  }

  onConfirmPayFromModal(): void {
    if (!this.pendingPayInvoiceId) {
      return;
    }

    const invoiceId = this.pendingPayInvoiceId;
    this.isPayConfirmVisible = false;
    this.pendingPayInvoiceId = null;
    this.onConfirmPay(invoiceId);
  }

  canPay(status: string): boolean {
    return (status || '').toUpperCase() === 'NEW';
  }

  private formatDateTime(value?: Date, isEndOfDay: boolean = false): string | undefined {
    if (!value) {
      return undefined;
    }

    const date = new Date(value);
    if (isEndOfDay) {
      date.setHours(23, 59, 59, 0);
    } else {
      date.setHours(0, 0, 0, 0);
    }

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hour = String(date.getHours()).padStart(2, '0');
    const minute = String(date.getMinutes()).padStart(2, '0');
    const second = String(date.getSeconds()).padStart(2, '0');

    return `${year}-${month}-${day}T${hour}:${minute}:${second}`;
  }

  protected getItemId(item: InvoiceItem): string {
    return item.id;
  }
}

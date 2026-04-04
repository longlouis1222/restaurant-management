import { Component, computed, OnInit, signal } from '@angular/core';
import { SharedModule } from '../../../shared/shared.module';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { FoodApiService, FoodEntity } from '../../../shared/services/food-api.service';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import {
  BillDetailResponse,
  CreateInvoiceDetailDto,
  TableDetailApiService,
} from '../../../shared/services/table-detail-api.service';
import { BehaviorSubject, finalize } from 'rxjs';

interface Food {
  id: string;
  maMon: string;
  name: string;
  description: string;
  price: number;
  image: string;
}

interface OrderItem {
  food: Food;
  quantity: number;
}

@Component({
  selector: 'app-table-detail',
  imports: [SharedModule],
  templateUrl: './table-detail.html',
  styleUrl: './table-detail.scss',
})
export class TableDetailPage implements OnInit {
  foods = signal<Food[]>([]);

  orderItems = signal<OrderItem[]>([]);

  isDirty = false;
  isSubmitting$ = new BehaviorSubject<boolean>(false);
  isLoadingFoods$ = new BehaviorSubject<boolean>(false);
  isLoadingBill$ = new BehaviorSubject<boolean>(false);

  totalPrice = computed(() =>
    this.orderItems().reduce((sum, item) => sum + item.food.price * item.quantity, 0),
  );
  customerForm: FormGroup<any>;
  tableId: string = '';
  billId: string | null = null;
  constructor(
    private fb: FormBuilder,
    private activeRoute: ActivatedRoute,
    private router: Router,
    private foodApiService: FoodApiService,
    private tableDetailApiService: TableDetailApiService,
    private notification: NzNotificationService,
  ) {
    this.customerForm = this.fb.group({
      customerName: ['', Validators.required],
      phone: ['', Validators.required],
    });
  }

  ngOnInit(): void {
    this.loadFoods();

    this.customerForm.valueChanges.subscribe(() => {
      this.isDirty = true;
    });

    // Subscribe to route params to handle both initial load and navigation
    this.activeRoute.params.subscribe((params) => {
      this.tableId = params['maBan'] || params['maban'];
      const newBillId = params['maHoaDon'] ?? null;

      // Only reload bill detail if billId changed
      if (newBillId && newBillId !== 'undefined' && newBillId !== this.billId) {
        this.billId = newBillId;
        this.loadBillDetail(this.billId!);
      } else if (!newBillId) {
        this.billId = null;
      }
    });
  }

  private loadFoods(): void {
    this.isLoadingFoods$.next(true);
    this.foodApiService.list({ page: 0, size: 1000 }).subscribe({
      next: (response) => {
        const items: FoodEntity[] = response.data?.content ?? [];
        this.foods.set(
          items.map((item, index) => ({
            id: item.maMon,
            maMon: item.maMon,
            name: item.tenMon,
            description: `Thời gian chế biến: ${item.thoiGianCheBien} phút`,
            price: item.donGia,
            image: 'https://picsum.photos/100?random=' + (index + 1),
          })),
        );
        this.isLoadingFoods$.next(false);
      },
      error: () => {
        this.foods.set([]);
        this.isLoadingFoods$.next(false);
        this.notification.error('Lỗi', 'Không tải được danh sách món ăn');
      },
    });
  }

  private loadBillDetail(maHoaDon: string): void {
    this.isLoadingBill$.next(true);
    this.tableDetailApiService
      .findListBillById(maHoaDon)
      .pipe(finalize(() => this.isLoadingBill$.next(false)))
      .subscribe({
        next: (response) => {
          const billDetail = response.content?.[0];

          if (!billDetail) {
            this.notification.warning('Cảnh báo', 'Không tìm thấy thông tin hóa đơn');
            return;
          }

          this.mapBillDetailToScreen(billDetail);
        },
        error: () => {
          this.notification.error('Lỗi', 'Không tải được chi tiết hóa đơn');
        },
      });
  }

  private mapBillDetailToScreen(detail: BillDetailResponse): void {
    this.customerForm.patchValue(
      {
        customerName: detail.tenKhachHang ?? '',
        phone: detail.soDienThoai ?? '',
      },
      { emitEvent: false },
    );

    const mappedOrderItems: OrderItem[] = (detail.chiTietList ?? []).map((item, index) => ({
      food: {
        id: item.maMon ?? `${detail.maHoaDon}-${index}`,
        maMon: item.maMon ?? '',
        name: item.tenMon,
        description: 'Mon da goi',
        price: item.donGia,
        image: `https://picsum.photos/100?random=${index + 1001}`,
      },
      quantity: item.soLuong,
    }));

    this.orderItems.set(mappedOrderItems);
    this.isDirty = false;
  }

  getQuantity(food: Food): number {
    const item = this.orderItems().find((i) => i.food.id === food.id);
    return item ? item.quantity : 0;
  }

  increase(food: Food) {
    this.orderItems.update((items) => {
      const index = items.findIndex((i) => i.food.id === food.id);

      if (index > -1) {
        return items.map((item, i) =>
          i === index ? { ...item, quantity: item.quantity + 1 } : item,
        );
      }

      return [...items, { food, quantity: 1 }];
    });

    this.isDirty = true;
  }

  decrease(food: Food) {
    this.orderItems.update((items) =>
      items
        .map((item) => (item.food.id === food.id ? { ...item, quantity: item.quantity - 1 } : item))
        .filter((item) => item.quantity > 0),
    );

    this.isDirty = true;
  }

  submitOrder(): void {
    if (this.customerForm.invalid || !this.isDirty) return;

    const chiTietList: CreateInvoiceDetailDto[] = this.orderItems().map((item) => ({
      monAnId: item.food.maMon,
      soLuong: item.quantity,
    }));

    if (chiTietList.length === 0) {
      this.notification.warning('Cảnh báo', 'Vui lòng chọn ít nhất 1 món');
      return;
    }

    const body = {
      banId: this.tableId,
      tenKhachHang: this.customerForm.value.customerName,
      soDienThoai: this.customerForm.value.phone,
      chiTietList,
    };

    const request$ =
      this.billId != 'undefined' && this.billId != null
        ? this.tableDetailApiService.updateOrder(this.billId, body)
        : this.tableDetailApiService.createOrder(body);

    this.isSubmitting$.next(true);
    request$.pipe(finalize(() => this.isSubmitting$.next(false))).subscribe({
      next: (response: any) => {
        const isUpdate = !!(this.billId != 'undefined' && this.billId != null);
        this.notification.success(
          'Thành công',
          isUpdate ? 'Cập nhật order thành công' : 'Xác nhận order thành công',
        );

        if (!isUpdate) {
          // this.orderItems.set([]);
          // Navigate to table list with the newly created invoice
          const maHoaDon = response.data?.maHoaDon;
          if (maHoaDon) {
            this.router.navigate([`/restaurant/table/list/${this.tableId}/${maHoaDon}`]);
          }
        }

        this.isDirty = false;
      },
      error: () => {
        this.notification.error(
          'Lỗi',
          this.billId != 'undefined' && this.billId != null
            ? 'Không thể cập nhật order'
            : 'Không thể xác nhận order',
        );
      },
    });
  }

  onModify(): void {
    // Logic to modify table details based on form values
    console.log('Modifying table with details:', this.customerForm.value);
  }
}

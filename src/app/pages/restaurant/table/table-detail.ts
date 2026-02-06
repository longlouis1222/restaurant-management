import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { SharedModule } from '../../../shared/shared.module';
import { FormBuilder, FormGroup, NonNullableFormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';

interface Food {
  id: number;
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
  foods: Food[] = [
    {
      id: 1,
      name: 'Cơm gà xối mỡ',
      description: 'Gà chiên giòn ăn kèm cơm nóng, nước mắm đặc trưng...',
      price: 45000,
      image: 'assets/images/com-ga.jpg',
    },
  ];

  orderItems = signal<OrderItem[]>([]);

  isDirty = false;

  totalPrice = computed(() =>
    this.orderItems().reduce((sum, item) => sum + item.food.price * item.quantity, 0),
  );
  customerForm: FormGroup<any>;
  tableId: string = '';
  constructor(
    private fb: FormBuilder,
    private activeRoute: ActivatedRoute,
  ) {
    this.customerForm = this.fb.group({
      customerName: ['', Validators.required],
      phone: ['', Validators.required],
    });
  }

  ngOnInit(): void {
    // throw new Error('Method not implemented.');
    this.tableId = this.activeRoute.snapshot.params['id'];
    this.foods = this.generateFakeFoods(20);
  }

  private foodNames = [
    'Cơm gà xối mỡ',
    'Bún bò Huế',
    'Phở bò tái',
    'Mì xào hải sản',
    'Cơm sườn nướng',
    'Lẩu thái',
    'Gà nướng mật ong',
    'Bánh canh cua',
    'Hủ tiếu nam vang',
    'Bún chả Hà Nội',
  ];

  private descriptions = [
    'Món ăn đậm đà hương vị truyền thống',
    'Chế biến theo công thức đặc biệt của quán',
    'Nguyên liệu tươi ngon mỗi ngày',
    'Phù hợp cho mọi lứa tuổi',
    'Ăn kèm nước chấm đặc trưng',
  ];

  generateFakeFoods(count = 20): Food[] {
    return Array.from({ length: count }).map((_, index) => {
      const name = this.foodNames[Math.floor(Math.random() * this.foodNames.length)];

      const desc = this.descriptions[Math.floor(Math.random() * this.descriptions.length)];

      return {
        id: index + 1,
        name,
        description: desc,
        price: this.randomInt(25000, 120000),
        image: 'https://picsum.photos/100?random=' + (index + 1),
        // image: 'https://loremflickr.com/100/100/food?random=' + (index + 1),
      };
    });
  }

  private randomInt(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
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

  submitOrder() {
    if (this.customerForm.invalid || !this.isDirty) return;

    console.log({
      customer: this.customerForm.value,
      orderItems: this.orderItems,
      total: this.totalPrice(),
    });
  }

  onModify(): void {
    // Logic to modify table details based on form values
    console.log('Modifying table with details:', this.customerForm.value);
  }
}

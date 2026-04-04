import { Component, OnInit } from '@angular/core';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import { NumberOfTable } from '../report/number-of-table/number-of-table';
import { FrequencyOfOrderForEachDish } from '../report/frequency-of-order-for-each-dish/frequency-of-order-for-each-dish';
import { TopOrder } from '../report/top-order/top-order';
import { IngredientEachDay } from '../report/ingredient-each-day/ingredient-each-day';
import { SupplierOfMonth } from '../report/supplier-of-month/supplier-of-month';
import { EmployeeSalaryOfMonth } from '../report/employee-salary-of-month/employee-salary-of-month';
import { IncomeByDay } from '../report/income-by-day/income-by-day';
import { IngredientCostByDay } from '../report/ingredient-cost-by-day/ingredient-cost-by-day';
import { ProfitPerDay } from '../report/profit-per-day/profit-per-day';

@Component({
  selector: 'app-welcome',
  standalone: true,
  imports: [
    NumberOfTable,
    FrequencyOfOrderForEachDish,
    TopOrder,
    IngredientEachDay,
    SupplierOfMonth,
    EmployeeSalaryOfMonth,
    IncomeByDay,
    IngredientCostByDay,
    ProfitPerDay,
  ],
  templateUrl: './welcome.html',
  styleUrl: './welcome.scss',
})
export class Welcome implements OnInit {
  constructor(private notification: NzNotificationService) {}

  ngOnInit(): void {
    this.createNotification('success')
  }
  createNotification(type: string): void {
    this.notification.create(
      type,
      'Xin chào!',
      'Chào mừng bạn đến với hệ thống quản lý nhà hàng thông minh!'
    );
  }
}

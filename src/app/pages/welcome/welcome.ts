import { Component, OnInit } from '@angular/core';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import { NumberOfTable } from '../report/number-of-table/number-of-table';
import { FrequencyOfOrderForEachDish } from '../report/frequency-of-order-for-each-dish/frequency-of-order-for-each-dish';
import { TopOrder } from '../report/top-order/top-order';
import { IngredientEachDay } from '../report/ingredient-each-day/ingredient-each-day';

@Component({
  selector: 'app-welcome',
  standalone: true,
  imports: [NumberOfTable, FrequencyOfOrderForEachDish, TopOrder, IngredientEachDay],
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
      'Notification Title',
      'This is the content of the notification. This is the content of the notification. This is the content of the notification.'
    );
  }
}

import { Component, OnInit } from '@angular/core';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import { NumberOfTable } from '../report/number-of-table/number-of-table';

@Component({
  selector: 'app-welcome',
  standalone: true,
  imports: [NumberOfTable],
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

import { Component, TemplateRef, ViewChild } from '@angular/core';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import { NotificationService } from '../../../core/services/notification.service';
import { CommonModule } from '@angular/common';
import { ZorroModule } from '../../zorro/zorro-module';
export type NotificationType = 'success' | 'error' | 'warning' | 'info';

export interface NotificationIconConfig {
  icon: string;
  class: string;
}
@Component({
  selector: 'app-notification',
  templateUrl: './notification.component.html',
  imports: [CommonModule, ZorroModule],
})
export class NotificationComponent {
  @ViewChild('template', { read: TemplateRef }) template!: TemplateRef<any>;
  type: NotificationType = 'info';
  title: string = 'title';
  clickableContent?: string;
  onClick?: () => void;
  content: string = '';
  duration?: number;
  messageId?: string;

  readonly iconMap: Record<NotificationType, NotificationIconConfig> = {
    success: {
      icon: 'check-circle',
      class: 'text-green-500',
    },
    error: {
      icon: 'error',
      class: 'text-red-600',
    },
    warning: {
      icon: 'warning',
      class: 'text-yellow-400',
    },
    info: {
      icon: 'info',
      class: 'text-blue-500',
    },
  };

  get iconConfig(): NotificationIconConfig {
    return this.iconMap[this.type] ?? this.iconMap.info;
  }

  constructor(
    private notify: NzNotificationService,
    private notificationService: NotificationService
  ) {
    this.notificationService.component = this;
  }

  show() {
    this.notify.remove(this.messageId);
    this.messageId = this.notify.template(this.template, {
      nzClass: this.type,
      nzDuration: this.duration,
    }).messageId;
  }

  notRepeat() {
    this.notify.remove(this.messageId);
  }

  handleClick(): void {
    this.onClick?.();
  }
}

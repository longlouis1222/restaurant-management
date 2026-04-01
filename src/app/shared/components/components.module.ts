import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { NotificationComponent } from './notification/notification.component';
import { ZorroModule } from '../zorro/zorro-module';
import { ConfirmModalComponent } from './modal/confirm-modal.component';
import { BarChartComponent } from './bar-chart/bar-chart.component';

const components = [];

@NgModule({
  imports: [
    NotificationComponent,
    ConfirmModalComponent,
    BarChartComponent,
    CommonModule,
    RouterModule,
    ZorroModule,
    FormsModule,
    ReactiveFormsModule,
  ],
  declarations: [],
  exports: [NotificationComponent, ConfirmModalComponent, BarChartComponent],
})
export class ComponentsModule {}

import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { NotificationComponent } from './notification/notification.component';
import { ZorroModule } from '../zorro/zorro-module';
import { ConfirmModalComponent } from './modal/confirm-modal.component';

const components = [];

@NgModule({
  imports: [
    NotificationComponent,
    ConfirmModalComponent,
    CommonModule,
    RouterModule,
    ZorroModule,
    FormsModule,
    ReactiveFormsModule,
  ],
  declarations: [],
  exports: [NotificationComponent, ConfirmModalComponent],
})
export class ComponentsModule {}

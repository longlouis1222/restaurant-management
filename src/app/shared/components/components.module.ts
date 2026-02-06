import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
// import { ControlsModule } from '@shared/controls/controls.module';
// import { DirectivesModule } from '@shared/directives/directives.module';
// import { PipesModule } from '@shared/pipes/pipes.module';
import { NotificationComponent } from './notification/notification.component';
import { ZorroModule } from '../zorro/zorro-module';

const components = [];

@NgModule({
  imports: [
    NotificationComponent,
    CommonModule,
    RouterModule,
    ZorroModule,
    FormsModule,
    ReactiveFormsModule,
    // PipesModule,
    // DirectivesModule,
  ],
  declarations: [],
  exports: [NotificationComponent],
})
export class ComponentsModule {}

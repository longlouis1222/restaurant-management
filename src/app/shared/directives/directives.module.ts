import { NgModule } from '@angular/core';
import { MaFieldUppercaseDirective } from './ma-field-uppercase.directive';

@NgModule({
  imports: [MaFieldUppercaseDirective],
  exports: [MaFieldUppercaseDirective],
})
export class DirectivesModule {}

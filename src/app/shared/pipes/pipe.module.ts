import { NgModule } from '@angular/core';
import { DashPipe } from './dash.pipe';

const pipeCommonents = [DashPipe];

@NgModule({
  imports: [...pipeCommonents],
  exports: [...pipeCommonents],
})
export class PipeModule {}

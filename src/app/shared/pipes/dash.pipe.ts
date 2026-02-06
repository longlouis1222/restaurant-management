import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'dash',
  standalone: true,
})
export class DashPipe implements PipeTransform {
  transform(value: any): string {
    return value === null || value === undefined || value === '' ? '-' : value;
  }
}

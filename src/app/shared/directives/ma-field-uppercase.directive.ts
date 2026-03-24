import { Directive, HostListener, ElementRef } from '@angular/core';
import { NgControl } from '@angular/forms';

/**
 * Directive tự động convert giá trị input thành UPPERCASE cho các field mã (mã lương, mã nhân viên, v.v.)
 *
 * Sử dụng:
 * <input appMaFieldUppercase formControlName="maLuong" />
 * <input appMaFieldUppercase [(ngModel)]="searchValue" />
 */
@Directive({
  selector: 'input[appMaFieldUppercase]',
  standalone: true
})
export class MaFieldUppercaseDirective {
  constructor(
    private el: ElementRef<HTMLInputElement>,
    private ngControl: NgControl
  ) {}

  @HostListener('input', ['$event'])
  @HostListener('ngModelChange', ['$event'])
  onValueChange(event: any): void {
    const input = this.el.nativeElement;
    const currentValue = input.value || '';
    const upperValue = currentValue.toUpperCase();

    if (currentValue !== upperValue) {
      input.value = upperValue;
      // Update form control nếu có
      if (this.ngControl && this.ngControl.control) {
        this.ngControl.control.setValue(upperValue, { emitEvent: false });
      }
    }
  }
}

import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ZorroModule } from '../../zorro/zorro-module';

@Component({
  selector: 'app-confirm-modal',
  imports: [ZorroModule],
  templateUrl: './confirm-modal.component.html',
})
export class ConfirmModalComponent {
  private _visible: boolean = false;

  @Input()
  set visible(value: boolean) {
    this._visible = value;
  }

  get visible(): boolean {
    return this._visible;
  }
  @Input() title: string = 'Xác nhận';
  @Input() content: string = '';
  @Input() okText: string = 'Đồng ý';
  @Input() cancelText: string = 'Hủy';
  @Input() okLoading: boolean = false;
  @Input() okDanger: boolean = false;

  @Output() visibleChange = new EventEmitter<boolean>();
  @Output() confirm = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();

  onCancel(): void {
    this._visible = false;
    this.cancel.emit();
    this.visibleChange.emit(false);
  }

  onConfirm(): void {
    this.confirm.emit();
  }

  onVisibleChange(value: boolean): void {
    this._visible = value;
    this.visibleChange.emit(value);
  }
}

import { Observable } from 'rxjs/internal/Observable';
import {
  Component,
  EventEmitter,
  HostListener,
  Input,
  Output,
  TemplateRef,
  ViewChild
} from '@angular/core';
import { NzModalRef, NzModalService } from 'ng-zorro-antd/modal';
import { CommonModule } from '@angular/common';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzButtonModule } from 'ng-zorro-antd/button';


@Component({
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: '[confirmation], app-confirmation',
  templateUrl: './confirmation.component.html',
  imports: [CommonModule, NzIconModule, NzButtonModule],
})
export class ConfirmationComponent {
  @ViewChild('template', { read: TemplateRef }) template!: TemplateRef<void>;
  @Input() confirmation!: TemplateRef<HTMLDivElement>;
  @Input() labelButton?: string;
  @Input() labelHeader?: string;
  @Input() labelButtonCancel?: string;
  @Input() iconButton?: string;
  @Input() dateConfirm: boolean = false;
  @Input() showConfirmButton: boolean = true;
  @Input() showCancelButton: boolean = true;
  @Input() title?: string;
  @Input() selectLoading?: Observable<any>;
  data: any;
  @Output() dismiss = new EventEmitter();
  @Output() confirmed = new EventEmitter();
  modalRef!: NzModalRef;
  isYesNo: boolean = false;
  dateValue: Date | null = null;
  constructor(private modalService: NzModalService) {}

  @HostListener('click')
  show(data?: any) {
    if (!this.confirmation) {
      this.confirmed.emit();
      return;
    }
    this.data = data;
    this.modalRef = this.modalService.create({
      nzTitle: this.title || undefined,
      nzClosable: false,
      nzContent: this.template,
      nzFooter: null,
    });
  }

  hide() {
    this.dismiss.emit();
    this.modalRef.destroy();
  }

  confirm() {
    if (this.dateConfirm) {
      if (!this.dateValue) {
        // this.notification.open({
        //   content: 'Vui lòng chọn ngày!',
        //   type: 'error',
        // });
        // return;
      }
      // this.data = DateUtil.formatTimeSQL(new Date(this.dateValue))
    }
    this.confirmed.emit(this.data);
    this.modalRef.destroy();
  }

  showYesNo(event: boolean = false) {
    this.isYesNo = event;
  }
}

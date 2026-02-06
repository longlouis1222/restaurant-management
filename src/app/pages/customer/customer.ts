import { Component, OnInit } from '@angular/core';
import { SharedModule } from '../../shared/shared.module';
import { NzNotificationService } from 'ng-zorro-antd/notification';

interface CustomerItem {
  id: number;
  maKhachHang: string;
  tenKhachHang: string;
  maBan: string;
  soDienThoai: string;
  diaChi: string;
  diemTichLuy: number;
  thoiGianDatBan: string;
}

@Component({
  selector: 'app-customer',
  imports: [SharedModule],
  templateUrl: './customer.html',
  styleUrl: './customer.scss',
})
export class Customer implements OnInit {
  listOfData: CustomerItem[] = [];
  displayData: CustomerItem[] = [];

  pageIndex = 1;
  pageSize = 10;
  pageSizeOptions = [5, 10, 20, 50];
  total = 0;

  searchValue = '';

  listOfSelection = [
    { text: 'Chọn tất cả trang', onSelect: () => this.onAllChecked(true) },
    {
      text: 'Chọn hàng lẻ',
      onSelect: () => {
        this.listOfCurrentPageData.forEach((data, index) => this.updateCheckedSet(data.id, index % 2 !== 0));
        this.refreshCheckedStatus();
      },
    },
    {
      text: 'Chọn hàng chẵn',
      onSelect: () => {
        this.listOfCurrentPageData.forEach((data, index) => this.updateCheckedSet(data.id, index % 2 === 0));
        this.refreshCheckedStatus();
      },
    },
  ];

  checked = false;
  indeterminate = false;
  listOfCurrentPageData: readonly CustomerItem[] = [];
  setOfCheckedId = new Set<number>();

  constructor(private notification: NzNotificationService) {}

  ngOnInit(): void {
    this.initData();
    this.refreshDisplayData();
  }

  initData(): void {
    const items: CustomerItem[] = [];
    for (let i = 1; i <= 123; i++) {
      items.push({
        id: i,
        maKhachHang: `KH${1000 + i}`,
        tenKhachHang: `Khách ${i}`,
        maBan: `B${(i % 20) + 1}`,
        soDienThoai: `09${Math.floor(10000000 + Math.random() * 90000000)}`,
        diaChi: `Địa chỉ ${i}`,
        diemTichLuy: Math.floor(Math.random() * 1000),
        thoiGianDatBan: new Date(2026, (i % 12), (i % 28) + 1, (i % 24), (i % 60)).toLocaleString(),
      });
    }
    this.listOfData = items;
    this.total = items.length;
  }

  onSearch(value: string): void {
    this.searchValue = value;
    this.pageIndex = 1;
    this.refreshDisplayData();
  }

  refreshDisplayData(): void {
    const query = (this.searchValue || '').trim().toLowerCase();
    const filtered = query
      ? this.listOfData.filter((i) =>
          [
            i.maKhachHang,
            i.tenKhachHang,
            i.maBan,
            i.soDienThoai,
            i.diaChi,
            String(i.diemTichLuy),
            i.thoiGianDatBan,
          ]
            .join(' ')
            .toLowerCase()
            .includes(query),
        )
      : this.listOfData;

    this.total = filtered.length;

    const start = (this.pageIndex - 1) * this.pageSize;
    const end = this.pageIndex * this.pageSize;
    this.displayData = filtered.slice(start, end);

    this.onCurrentPageDataChange(this.displayData);
  }

  onPageIndexChange(page: number): void {
    this.pageIndex = page;
    this.refreshDisplayData();
  }

  onPageSizeChange(size: number): void {
    this.pageSize = size;
    this.pageIndex = 1;
    this.refreshDisplayData();
  }

  updateCheckedSet(id: number, checked: boolean): void {
    if (checked) this.setOfCheckedId.add(id);
    else this.setOfCheckedId.delete(id);
  }

  onItemChecked(id: number, checked: boolean): void {
    this.updateCheckedSet(id, checked);
    this.refreshCheckedStatus();
  }

  onAllChecked(checked: boolean): void {
    this.listOfCurrentPageData.forEach((item) => this.updateCheckedSet(item.id, checked));
    this.refreshCheckedStatus();
  }

  onCurrentPageDataChange(list: readonly CustomerItem[]): void {
    this.listOfCurrentPageData = list;
    this.refreshCheckedStatus();
  }

  refreshCheckedStatus(): void {
    this.checked = this.listOfCurrentPageData.every((item) => this.setOfCheckedId.has(item.id));
    this.indeterminate = this.listOfCurrentPageData.some((item) => this.setOfCheckedId.has(item.id)) && !this.checked;
  }

  deleteSelected(): void {
    const selectedCount = this.setOfCheckedId.size;
    if (selectedCount === 0) {
      this.notification.create('warning', 'Cảnh báo', 'Chưa có bản ghi nào được chọn');
      return;
    }
    this.listOfData = this.listOfData.filter((i) => !this.setOfCheckedId.has(i.id));
    this.setOfCheckedId.clear();
    this.total = this.listOfData.length;
    const maxPage = Math.max(1, Math.ceil(this.total / this.pageSize));
    if (this.pageIndex > maxPage) this.pageIndex = maxPage;
    this.refreshDisplayData();
    this.notification.success('Thành công', `${selectedCount} bản ghi đã được xóa`);
  }

  addNew(): void {
    const newId = this.listOfData.length > 0 ? Math.max(...this.listOfData.map((i) => i.id)) + 1 : 1;
    const item: CustomerItem = {
      id: newId,
      maKhachHang: `KH${1000 + newId}`,
      tenKhachHang: `Khách ${newId}`,
      maBan: `B${(newId % 20) + 1}`,
      soDienThoai: `09${Math.floor(10000000 + Math.random() * 90000000)}`,
      diaChi: `Địa chỉ ${newId}`,
      diemTichLuy: 0,
      thoiGianDatBan: new Date().toLocaleString(),
    };
    this.listOfData.unshift(item);
    this.total = this.listOfData.length;
    this.pageIndex = 1;
    this.refreshDisplayData();
    this.notification.success('Thành công', 'Đã thêm khách hàng mới');
  }
}

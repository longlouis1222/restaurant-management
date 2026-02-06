import { Component, OnInit } from '@angular/core';
import { SharedModule } from '../../../shared/shared.module';
import { NzNotificationService } from 'ng-zorro-antd/notification';

interface WarehouseReceiptItem {
  id: number;
  maHoaDonPhieuNhap: string;
  maNhaCungCap: string;
  maNhanVien: string;
  maNguyenLieu: string;
  tenNguyenLieu: string;
  donViTinh: string;
  donGia: number;
  tongTien: number;
  thoiGianNhap: string;
  ghiChu: string;
}

@Component({
  selector: 'app-warehouse-receipt',
  imports: [SharedModule],
  templateUrl: './warehouse-receipt.html',
  styleUrl: './warehouse-receipt.scss',
})
export class WarehouseReceipt implements OnInit {
  // data
  listOfData: WarehouseReceiptItem[] = [];
  displayData: WarehouseReceiptItem[] = [];

  // pagination
  pageIndex = 1;
  pageSize = 10;
  pageSizeOptions = [5, 10, 20, 50];
  total = 0;

  // search
  searchValue = '';

  // selection
  listOfSelection = [
    { text: 'Chọn tất cả trang', onSelect: () => this.onAllChecked(true) },
    {
      text: 'Chọn hàng lẻ',
      onSelect: () => {
        this.listOfCurrentPageData.forEach((data, index) =>
          this.updateCheckedSet(data.id, index % 2 !== 0),
        );
        this.refreshCheckedStatus();
      },
    },
    {
      text: 'Chọn hàng chẵn',
      onSelect: () => {
        this.listOfCurrentPageData.forEach((data, index) =>
          this.updateCheckedSet(data.id, index % 2 === 0),
        );
        this.refreshCheckedStatus();
      },
    },
  ];

  checked = false;
  indeterminate = false;
  listOfCurrentPageData: readonly WarehouseReceiptItem[] = [];
  setOfCheckedId = new Set<number>();

  constructor(private notification: NzNotificationService) {}

  ngOnInit(): void {
    this.initData();
    this.refreshDisplayData();
  }

  initData(): void {
    const items: WarehouseReceiptItem[] = [];
    for (let i = 1; i <= 57; i++) {
      items.push({
        id: i,
        maHoaDonPhieuNhap: `HD${i}`,
        maNhaCungCap: `NCC${i}`,
        maNhanVien: `NV${i}`,
        maNguyenLieu: `NL${i}`,
        tenNguyenLieu: `Nguyên liệu ${i}`,
        donViTinh: `NM${Math.ceil(i / 5)}`,
        donGia: 10000 + i * 100,
        tongTien: (10000 + i * 100) * 10,
        thoiGianNhap: `Nhóm ${Math.ceil(i / 5)}`,
        ghiChu: `Ghi chú ${i}`,
      });
    }
    this.listOfData = items;
    this.total = items.length;
  }

  // search and pagination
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
            i.maHoaDonPhieuNhap,
            i.maNhaCungCap,
            i.maNhanVien,
            i.tenNguyenLieu,
            i.donViTinh,
            i.donGia,
            i.tongTien,
            i.thoiGianNhap,
            i.ghiChu,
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

    // notify table current page data change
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

  // selection helpers
  updateCheckedSet(id: number, checked: boolean): void {
    if (checked) {
      this.setOfCheckedId.add(id);
    } else {
      this.setOfCheckedId.delete(id);
    }
  }

  onItemChecked(id: number, checked: boolean): void {
    this.updateCheckedSet(id, checked);
    this.refreshCheckedStatus();
  }

  onAllChecked(checked: boolean): void {
    this.listOfCurrentPageData.forEach((item) => this.updateCheckedSet(item.id, checked));
    this.refreshCheckedStatus();
  }

  onCurrentPageDataChange(list: readonly WarehouseReceiptItem[]): void {
    this.listOfCurrentPageData = list;
    this.refreshCheckedStatus();
  }

  refreshCheckedStatus(): void {
    this.checked = this.listOfCurrentPageData.every((item) => this.setOfCheckedId.has(item.id));
    this.indeterminate =
      this.listOfCurrentPageData.some((item) => this.setOfCheckedId.has(item.id)) && !this.checked;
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
    if (this.pageIndex > maxPage) {
      this.pageIndex = maxPage;
    }

    this.refreshDisplayData();
    this.notification.success('Thành công', `${selectedCount} bản ghi đã được xóa`);
  }

  addNew(): void {
    const newId =
      this.listOfData.length > 0 ? Math.max(...this.listOfData.map((i) => i.id)) + 1 : 1;
    const item: WarehouseReceiptItem = {
      id: newId,
      maHoaDonPhieuNhap: `HD${newId}`,
      maNhaCungCap: `NCC${newId}`,
      maNhanVien: `NV${newId}`,
      maNguyenLieu: `NL${newId}`,
      tenNguyenLieu: `Nguyên liệu ${newId}`,
      donViTinh: `NM${Math.ceil(newId / 5)}`,
      donGia: 10000 + newId * 100,
      tongTien: (10000 + newId * 100) * 10,
      thoiGianNhap: `NL${newId}`,
      ghiChu: `Ghi chú ${newId}`,
    };

    this.listOfData.unshift(item);
    this.total = this.listOfData.length;
    this.pageIndex = 1;
    this.refreshDisplayData();
    this.notification.success('Thành công', 'Đã thêm nguyên liệu mới');
  }

  generateFakeCccd(): string {
    let cccd = '';
    for (let i = 0; i < 11; i++) {
      cccd += Math.floor(Math.random() * 10); // 0–9
    }
    return cccd;
  }
}

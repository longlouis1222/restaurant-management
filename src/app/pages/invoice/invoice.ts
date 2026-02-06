import { Component, OnInit } from '@angular/core';
import { SharedModule } from '../../shared/shared.module';

interface InvoiceItem {
  id: number;
  maHoaDon: string;
  ngayHoaDon: string;
  maKhachHang: string;
  tenKhachHang: string;
  maBan: string;
  maNhanVien: string;
  thanhTien: number;
}

@Component({
  selector: 'app-invoice',
  imports: [SharedModule],
  templateUrl: './invoice.html',
  styleUrl: './invoice.scss',
})
export class Invoice implements OnInit {
  // data
  listOfData: InvoiceItem[] = [];
  displayData: InvoiceItem[] = [];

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
  listOfCurrentPageData: readonly InvoiceItem[] = [];
  setOfCheckedId = new Set<number>();

  constructor() {}

  ngOnInit(): void {
    this.initData();
    this.refreshDisplayData();
  }

  initData(): void {
    const items: InvoiceItem[] = [];
    for (let i = 1; i <= 123; i++) {
      items.push({
        id: i,
        maHoaDon: `HD${1000 + i}`,
        ngayHoaDon: new Date(2026, i % 12, (i % 28) + 1).toLocaleDateString(),
        maKhachHang: `KH${Math.ceil(i / 3)}`,
        tenKhachHang: `Khách ${Math.ceil(i / 3)}`,
        maBan: `B${(i % 20) + 1}`,
        maNhanVien: `NV${(i % 8) + 1}`,
        thanhTien: Math.round(Math.random() * 1000000) / 100,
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
            i.maHoaDon,
            i.ngayHoaDon,
            i.maKhachHang,
            i.tenKhachHang,
            i.maBan,
            i.maNhanVien,
            String(i.thanhTien),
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

    // notify table current page has changed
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

  onCurrentPageDataChange(list: readonly InvoiceItem[]): void {
    this.listOfCurrentPageData = list;
    this.refreshCheckedStatus();
  }

  refreshCheckedStatus(): void {
    this.checked = this.listOfCurrentPageData.every((item) => this.setOfCheckedId.has(item.id));
    this.indeterminate =
      this.listOfCurrentPageData.some((item) => this.setOfCheckedId.has(item.id)) && !this.checked;
  }
}

import { Component, OnInit } from '@angular/core';
import { SharedModule } from '../../../shared/shared.module';
import { NzNotificationService } from 'ng-zorro-antd/notification';

interface TableTypeItem {
  id: number;
  maBan: string;
  soCho: number;
  trangThai: string;
  khuVuc: string;
  tanXuatSuDungNgay: number;
}

@Component({
  selector: 'app-table-type',
  imports: [SharedModule],
  templateUrl: './table-type.html',
  styleUrl: './table-type.scss',
})
export class TableType implements OnInit {
  // data
  listOfData: TableTypeItem[] = [];
  displayData: TableTypeItem[] = [];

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
  listOfCurrentPageData: readonly TableTypeItem[] = [];
  setOfCheckedId = new Set<number>();

  constructor(private notification: NzNotificationService) {}

  ngOnInit(): void {
    this.initData();
    this.refreshDisplayData();
  }

  initData(): void {
    const items: TableTypeItem[] = [];
    for (let i = 1; i <= 8; i++) {
      items.push({
        id: i,
        maBan: `BAN${i}`,
        soCho: 4 + (i % 4) * 2,
        trangThai: i % 2 === 0 ? 'Đang sử dụng' : 'Trống',
        khuVuc: `Khu vực ${((i - 1) % 3) + 1}`,
        tanXuatSuDungNgay: Math.floor(Math.random() * 10) + 1,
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
          [i.maBan, i.soCho, i.trangThai, i.khuVuc, i.tanXuatSuDungNgay]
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

  onCurrentPageDataChange(list: readonly TableTypeItem[]): void {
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
    const item: TableTypeItem = {
      id: newId,
      maBan: `LUONG${newId}`,
      soCho: 4,
      trangThai: 'Trống',
      khuVuc: 'Khu vực 1',
      tanXuatSuDungNgay: 0,
    };

    this.listOfData.unshift(item);
    this.total = this.listOfData.length;
    this.pageIndex = 1;
    this.refreshDisplayData();
    this.notification.success('Thành công', 'Đã thêm bàn ăn mới');
  }
}

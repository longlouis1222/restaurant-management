import { BaseDestroy } from './base-destroy';

export abstract class BaseTableSelection<
  TItem,
  TId extends string | number = string,
> extends BaseDestroy {
  checked = false;
  indeterminate = false;
  listOfCurrentPageData: readonly TItem[] = [];
  setOfCheckedId = new Set<TId>();

  readonly listOfSelection = [
    { text: 'Chọn tất cả trang', onSelect: () => this.onAllChecked(true) },
    {
      text: 'Chọn hàng lẻ',
      onSelect: () => {
        this.listOfCurrentPageData.forEach((data, index) =>
          this.updateCheckedSet(this.getItemId(data), index % 2 !== 0),
        );
        this.refreshCheckedStatus();
      },
    },
    {
      text: 'Chọn hàng chẵn',
      onSelect: () => {
        this.listOfCurrentPageData.forEach((data, index) =>
          this.updateCheckedSet(this.getItemId(data), index % 2 === 0),
        );
        this.refreshCheckedStatus();
      },
    },
  ];

  protected abstract getItemId(item: TItem): TId;

  updateCheckedSet(id: TId, checked: boolean): void {
    if (checked) {
      this.setOfCheckedId.add(id);
      return;
    }

    this.setOfCheckedId.delete(id);
  }

  onItemChecked(id: TId, checked: boolean): void {
    this.updateCheckedSet(id, checked);
    this.refreshCheckedStatus();
  }

  onAllChecked(checked: boolean): void {
    this.listOfCurrentPageData.forEach((item) => this.updateCheckedSet(this.getItemId(item), checked));
    this.refreshCheckedStatus();
  }

  onCurrentPageDataChange(list: readonly TItem[]): void {
    this.listOfCurrentPageData = list;
    this.refreshCheckedStatus();
  }

  refreshCheckedStatus(): void {
    this.checked = this.listOfCurrentPageData.every((item) => this.setOfCheckedId.has(this.getItemId(item)));
    this.indeterminate =
      this.listOfCurrentPageData.some((item) => this.setOfCheckedId.has(this.getItemId(item))) &&
      !this.checked;
  }

  clearSelection(): void {
    this.setOfCheckedId.clear();
    this.refreshCheckedStatus();
  }
}

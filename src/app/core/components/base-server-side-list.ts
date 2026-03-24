import { BehaviorSubject, Observable, Subject, debounceTime, distinctUntilChanged, finalize, takeUntil } from 'rxjs';
import { ApiPageRequest, ApiPageResponse } from '../models';
import { BaseTableSelection } from './base-table-selection';

export abstract class BaseServerSideList<
  TItem,
  TResponseItem,
  TId extends string | number = string,
> extends BaseTableSelection<TItem, TId> {
  displayData: TItem[] = [];

  pageIndex = 1;
  pageSize = 10;
  pageSizeOptions = [5, 10, 20, 50];
  total = 0;

  searchValue = '';
  private readonly searchSubject = new Subject<string>();

  protected readonly isLoadingSubject = new BehaviorSubject<boolean>(false);
  readonly isLoading$ = this.isLoadingSubject.asObservable();

  protected initServerSideList(): void {
    this.searchSubject
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntil(this.destroy$))
      .subscribe((value) => {
        this.searchValue = value;
        this.pageIndex = 1;
        this.loadList();
      });
  }

  onSearch(value: string): void {
    this.searchSubject.next(value);
  }

  onPageIndexChange(page: number): void {
    this.pageIndex = page;
    this.loadList();
  }

  onPageSizeChange(size: number): void {
    this.pageSize = size;
    this.pageIndex = 1;
    this.loadList();
  }

  loadList(): void {
    const payload = this.buildListRequest();

    this.isLoadingSubject.next(true);
    this.fetchList(payload)
      .pipe(
        finalize(() => this.isLoadingSubject.next(false)),
        takeUntil(this.destroy$),
      )
      .subscribe({
        next: (response) => {
          const data = response.data?.content ?? [];
          this.displayData = data.map((item) => this.mapListItem(item));
          this.total = response.data?.totalElements ?? 0;
          this.clearSelection();
        },
        error: () => {
          this.displayData = [];
          this.total = 0;
          this.clearSelection();
          this.onLoadListError();
        },
      });
  }

  protected buildListRequest(): ApiPageRequest {
    return {
      q: (this.searchValue || '').trim() || undefined,
      page: this.pageIndex - 1,
      size: this.pageSize,
    };
  }

  protected abstract fetchList(payload: ApiPageRequest): Observable<ApiPageResponse<TResponseItem>>;
  protected abstract mapListItem(item: TResponseItem): TItem;
  protected abstract onLoadListError(): void;
}

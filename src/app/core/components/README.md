# Base Classes Architecture Guide

## Giới thiệu

Hệ thống base classes được thiết kế để tái sử dụng logic phổ biến trong các modules CRUD (Create, Read, Update, Delete). Thay vì copy-paste code, các component mới có thể extend base classes và chỉ cần implement logic riêng của module đó.

## Kiến trúc Inheritance 5 Cấp

```
BaseDestroy (hủy subscriptions tự động)
    ↓
BaseTableSelection (quản lý checkbox selection)
    ↓
BaseServerSideList (phân trang & search server-side)
    ↓
BaseFormValidation (validate form & hiển thị error)
    ↓
BaseCrudDrawerForm (drawer form & submit CRUD)
```

## Chi Tiết Từng Base Class

### 1. BaseDestroy
- **Vị trí**: `src/app/core/components/base-destroy.directive.ts`
- **Trách nhiệm**: Angular lifecycle management
- **Tự động**:
  - Tạo `destroy$` Subject
  - Emit khi component destroy
  - Dùng `takeUntil(this.destroy$)` trong any observable
- **Không cần code gì thêm** - tự động hoạt động

**Ví dụ**:
```typescript
// Tất cả observable sẽ tự động cancel khi component destroy
this.salaryService.list(payload)
  .pipe(takeUntil(this.destroy$))
  .subscribe(...)
```

### 2. BaseTableSelection
- **Vị trí**: `src/app/core/components/base-table-selection.ts`
- **Trách nhiệm**: Quản lý checkbox selection (tick/untick rows)
- **Cung cấp**:
  - `checked`: boolean - tất cả checkbox checked?
  - `indeterminate`: boolean - một số checkbox checked?
  - `setOfCheckedId`: Set<TId> - tập hợp ID đã chọn
  - `listOfSelection[]`: config cho checkboxes
  - Methods: `onItemChecked()`, `onAllChecked()`, `clearSelection()`

- **Bắt buộc implement**:
  ```typescript
  protected abstract getItemId(item: TItem): TId {
    return item.maLuong; // trả về ID từ item
  }
  ```

**Ví dụ HTML**:
```html
<!-- Header checkbox -->
<th [(nzChecked)]="checked" [nzIndeterminate]="indeterminate" 
    (nzCheckedChange)="onAllChecked($event)"></th>

<!-- Row checkboxes -->
<tr *ngFor="let item of displayData">
  <td [nzChecked]="setOfCheckedId.has(item.maLuong)" 
      (nzCheckedChange)="onItemChecked(item.maLuong, $event)"></td>
</tr>
```

### 3. BaseServerSideList
- **Vị trí**: `src/app/core/components/base-server-side-list.ts`
- **Trách nhiệm**: Pagination, search debounce, list loading
- **Cung cấp**:
  - `displayData[]`: danh sách items hiển thị
  - `pageIndex`, `pageSize`, `total`: paging state
  - `searchValue`: search input
  - `isLoading$`: Observable<boolean> - loading spinner
  - Methods: `onSearch()`, `onPageIndexChange()`, `onPageSizeChange()`, `loadList()`
  - Search debounce tự động (300ms)
  - Selection tự động clear khi load list mới

- **Bắt buộc implement**:
  ```typescript
  protected abstract fetchList(payload: TRequest): Observable<TResponse> {
    return this.salaryService.list(payload);
  }

  protected abstract mapListItem(item: TResponseItem): TItem {
    return item as TItem; // convert if needed
  }

  protected abstract onLoadListError(error: any): void {
    this.notificationService.error('Lỗi tải danh sách');
  }
  ```

**Ví dụ HTML**:
```html
<!-- Search -->
<input [(ngModel)]="searchValue" (ngModelChange)="onSearch($event)" />

<!-- Table với loading -->
<nz-table [nzData]="displayData" [nzLoading]="(isLoading$ | async) ?? false">
  ...
</nz-table>

<!-- Pagination -->
<nz-pagination [nzPageIndex]="pageIndex" [nzTotal]="total" [nzPageSize]="pageSize"
  (nzPageIndexChange)="onPageIndexChange($event)"
  (nzPageSizeChange)="onPageSizeChange($event)"></nz-pagination>
```

### 4. BaseFormValidation
- **Vị trí**: `src/app/core/components/base-form-validation.ts`
- **Trách nhiệm**: Form validation & error messages
- **Cung cấp**:
  - `isControlInvalid(controlName)`: kiểm tra control có invalid?
  - `getControlError(controlName)`: lấy error message
  - Support Vietnamese error messages

- **Bắt buộc implement**:
  ```typescript
  protected abstract getValidationForm(): FormGroup {
    return this.fb.group({
      maLuong: ['', [Validators.required, Validators.maxLength(10)]],
      mucLuong: ['', [Validators.required, Validators.min(0)]],
    });
  }

  protected abstract getValidationMessages(): ValidationMessageMap {
    return {
      maLuong: {
        required: 'Mã lương không được để trống',
        maxlength: 'Mã lương tối đa 10 ký tự',
      },
      mucLuong: {
        required: 'Mức lương không được để trống',
        min: 'Mức lương phải >= 0',
      },
    };
  }

  protected abstract getSubmittedStatus(): boolean {
    return this.submitted;
  }
  ```

**Ví dụ HTML**:
```html
<nz-form-control [nzValidateStatus]="isControlInvalid('maLuong') ? 'error' : ''">
  <input formControlName="maLuong" />
  <div *ngIf="isControlInvalid('maLuong')">
    {{ getControlError('maLuong') }}
  </div>
</nz-form-control>
```

### 5. BaseCrudDrawerForm
- **Vị trí**: `src/app/core/components/base-crud-drawer-form.ts`
- **Trách nhiệm**: Drawer form UI + CRUD submit flow
- **Cung cấp**:
  - `isVisibleDrawer`, `isCreateMode`, `isSaving`: state vars
  - Methods: `openCreateDrawer()`, `openEditDrawer(item)`, `close()`, `submitForm()`
  - Tự động handle create vs update
  - Tự động gọi `loadList()` sau khi save thành công

- **Bắt buộc implement** (14 methods):
  ```typescript
  // Form setup
  protected abstract getDrawerForm(): FormGroup
  protected abstract getDefaultFormValue(): any
  protected abstract patchFormForEdit(item: TItem): void
  protected abstract afterOpenCreate(): void
  
  // Build payloads
  protected abstract buildCreatePayload(): TCreate
  protected abstract buildUpdatePayload(): TUpdate
  
  // API calls
  protected abstract createRequest(payload: TCreate): Observable<TResponseItem>
  protected abstract updateRequest(id: TId, payload: TUpdate): Observable<TResponseItem>
  
  // Callbacks
  protected abstract onSubmitSucceeded(isCreateMode: boolean): void
  protected abstract onSubmitFailed(isCreateMode: boolean): void
  
  // Form validation (from BaseFormValidation)
  protected abstract getValidationMessages(): ValidationMessageMap
  ```

**Ví dụ HTML**:
```html
<nz-drawer [(nzVisible)]="isVisibleDrawer" [nzTitle]="isCreateMode ? 'Thêm mới' : 'Chỉnh sửa'">
  <form [formGroup]="salaryForm" *nzDrawerContent>
    <!-- fields -->
  </form>
  <div *nzDrawerFooter>
    <button (click)="close()">Hủy</button>
    <button [nzLoading]="isSaving" (click)="submitForm()">Lưu</button>
  </div>
</nz-drawer>

<!-- ngoài drawer: buttons mở form -->
<button (click)="openCreateDrawer()">Thêm mới</button>
<button (click)="openEditDrawer(item)">Sửa</button>
```

## Hướng dẫn: Tạo Module CRUD Mới

### Bước 1: Tạo Service
```typescript
// src/app/shared/services/employee-api.service.ts
@Injectable()
export class EmployeeApiService extends BaseCrudApiService<
  EmployeeEntity, CreateEmployeeDto, UpdateEmployeeDto, string
> {
  constructor(http: HttpClient) {
    super(http, `${environment.apiBaseUrl}/api/nhanvien`);
  }
}
```

### Bước 2: Tạo Component & Extend Base
```typescript
// src/app/pages/categories/employee/employee.ts
@Component({
  selector: 'app-employee',
  templateUrl: './employee.html',
  styleUrls: ['./employee.scss'],
  imports: [SharedModule],
})
export class EmployeeComponent extends BaseCrudDrawerForm<
  EmployeeItem, EmployeeEntity, CreateEmployeeDto, UpdateEmployeeDto, string
> implements OnInit {
  
  constructor(private employeeService: EmployeeApiService, ...) {
    super();
  }

  // Implement 14 abstract methods tương tự salary.ts
  // Code lượng: ~150-180 lines (logic riêng chỉ)
}
```

### Bước 3: Tạo Template
```html
<!-- Dùng list state từ BaseServerSideList -->
<input [(ngModel)]="searchValue" (ngModelChange)="onSearch($event)" />
<nz-table [nzData]="displayData" [nzLoading]="(isLoading$ | async) ?? false">
  <!-- selection + columns -->
</nz-table>
<nz-pagination [nzPageIndex]="pageIndex" [nzTotal]="total" 
  (nzPageIndexChange)="onPageIndexChange($event)"></nz-pagination>

<!-- Dùng drawer state từ BaseCrudDrawerForm -->
<nz-drawer [(nzVisible)]="isVisibleDrawer" [nzTitle]="isCreateMode ? 'Thêm mới' : 'Chỉnh sửa'">
  <form [formGroup]="employeeForm" *nzDrawerContent>
    <!-- Dùng isControlInvalid/getControlError từ BaseFormValidation -->
  </form>
</nz-drawer>
```

## Best Practices

1. **Constructor**: Gọi `super()` trước, sau đó inject dependencies
2. **ngOnInit**: Gọi `this.initForm()` để khởi tạo form
3. **Lifecycle**: Abstract methods tự động được call theo sequence
4. **Error handling**: Override `onLoadListError()` và `onSubmitFailed()` để custom error
5. **Validation**: Map error messages theo field + error type cho UX tốt

## Ví dụ: Thêm Field Mã -> Dùng Directive

```html
<!-- Mã nhân viên sẽ auto uppercase -->
<input appMaFieldUppercase formControlName="maNhanVien" />
```

## Checklist Tạo Module CRUD Mới

- [ ] Tạo API service extend `BaseCrudApiService`
- [ ] Tạo component extend `BaseCrudDrawerForm`
- [ ] Implement tất cả 14 abstract methods
- [ ] Tạo template với search + table + pagination + drawer
- [ ] Xác nhận validation messages đúng tiếng Việt
- [ ] Test: create, edit, delete, search, pagination
- [ ] Import `SharedModule` trong component
- [ ] Remove duplicate code - dùng base helpers

## Cấu trúc File Mới

```
src/app/pages/categories/
├── employee/
│   ├── employee.ts (~ 180 LOC)
│   ├── employee.html
│   ├── employee.scss
│   └── employee.routes.ts
├── position/
├── food/
└── ...

src/app/shared/
├── services/
│   └── employee-api.service.ts
└── directives/
    └── ma-field-uppercase.directive.ts (reuse cho tất cả mã fields)
```

## Troubleshoot

**Q**: `CompilationError: Cannot find name 'xyz'`
- A: Kiểm tra method có implement đúng signature không (tham số, return type)

**Q**: Form không update value khi dùng directive
- A: Directive cần `NgControl` injection, check input có `formControlName` hay `ngModel`

**Q**: Loading spinner chậm/không hiển thị
- A: Kiểm tra `isLoading$` subscribe đúng: `(isLoading$ | async)`

**Q**: Selection không clear sau khi reload
- A: `BaseServerSideList` tự động `clearSelection()` - nếu không clear, check `loadList()` có được gọi không

## Contact & Support

Nếu có issue, hãy check:
1. Tất cả abstract methods implement đúng signature?
2. Dependency injection đúng (services injected)?
3. Template binding match component properties?
4. Directive import trong SharedModule?

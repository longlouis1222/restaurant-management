import { Routes } from '@angular/router';

export const SUPPLY_ROUTES: Routes = [
  {
    path: 'supplier',
    loadChildren: () => import('./supplier/supplier.routes').then((m) => m.SUPPLIER_ROUTES),
  },
  {
    path: 'warehouse-receipt',
    loadChildren: () =>
      import('./warehouse-receipt/warehouse-receipt.routes').then(
        (m) => m.WAREHOUSE_RECEIPT_ROUTES,
      ),
  },
];

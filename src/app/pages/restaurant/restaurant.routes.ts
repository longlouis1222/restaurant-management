import { Routes } from '@angular/router';

export const RESTAURANT_ROUTES: Routes = [
  {
    path: 'table',
    loadChildren: () => import('./table/table.routes').then((m) => m.RESTAURANT_TABLE_ROUTES),
  },
];

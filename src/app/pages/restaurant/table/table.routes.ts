import { Routes } from '@angular/router';
import { TablePage } from './table';
import { TableDetailPage } from './table-detail';

export const RESTAURANT_TABLE_ROUTES: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'list' },
  { path: 'list', component: TablePage },
  { path: 'list/:maBan/:maHoaDon', component: TableDetailPage },
];

import { Routes } from '@angular/router';
import { Customer } from './customer';

export const CUSTOMER_ROUTES: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'list' },
  { path: 'list', component: Customer },
];

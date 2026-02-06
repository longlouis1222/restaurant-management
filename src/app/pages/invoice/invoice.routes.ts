import { Routes } from '@angular/router';
import { Invoice } from './invoice';

export const INVOICE_ROUTES: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'list' },
  { path: 'list', component: Invoice },
];

import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: '/welcome' },
  {
    path: 'welcome',
    loadChildren: () => import('./pages/welcome/welcome.routes').then((m) => m.WELCOME_ROUTES),
  },
  {
    path: 'category',
    loadChildren: () =>
      import('./pages/categories/categories.routes').then((m) => m.CATEGORIES_ROUTES),
  },
  {
    path: 'supply',
    loadChildren: () =>
      import('./pages/supply/supply.routes').then((m) => m.SUPPLY_ROUTES),
  },
  {
    path: 'invoice',
    loadChildren: () => import('./pages/invoice/invoice.routes').then((m) => m.INVOICE_ROUTES),
  },
  {
    path: 'customer',
    loadChildren: () => import('./pages/customer/customer.routes').then((m) => m.CUSTOMER_ROUTES),
  },
  {
    path: 'restaurant',
    loadChildren: () =>
      import('./pages/restaurant/restaurant.routes').then((m) => m.RESTAURANT_ROUTES),
  },
];

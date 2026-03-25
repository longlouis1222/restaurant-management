import { Routes } from '@angular/router';

export const CATEGORIES_ROUTES: Routes = [
  {
    path: 'food',
    loadChildren: () => import('./food/food.routes').then((m) => m.FOOD_ROUTES),
  },
  {
    path: 'ingredient',
    loadChildren: () => import('./ingredient/ingredient.routes').then((m) => m.INGREDIENT_ROUTES),
  },
  {
    path: 'employee',
    loadChildren: () => import('./employee/employee.routes').then((m) => m.EMPLOYEE_ROUTES),
  },
  {
    path: 'position',
    loadChildren: () => import('./position/position.routes').then((m) => m.POSITION_ROUTES),
  },
  {
    path: 'salary',
    loadChildren: () => import('./salary/salary.routes').then((m) => m.SALARY_ROUTES),
  },
  {
    path: 'table-type',
    loadChildren: () => import('./table-type/table-type.routes').then((m) => m.TABLE_TYPE_ROUTES),
  },
  {
    path: 'food-group',
    loadChildren: () => import('./food-group/food-group.routes').then((m) => m.FOOD_GROUP_ROUTES),
  },
  {
    path: 'warehouse',
    loadChildren: () => import('./warehouse/warehouse.routes').then((m) => m.WAREHOUSE_ROUTES),
  },
];

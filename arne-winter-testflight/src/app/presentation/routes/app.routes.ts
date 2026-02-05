import type {Routes} from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('../pages/home/home-page.component').then((module) => module.HomePageComponent),
  },
  {
    path: 'compare',
    loadComponent: () => import('../pages/compare/compare-page.component').then((module) => module.ComparePageComponent),
  },
  {
    path: 'checkout/:id',
    loadComponent: () => import('../pages/checkout/checkout-page.component').then((module) => module.CheckoutPageComponent),
  },
];


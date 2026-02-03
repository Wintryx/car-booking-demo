import type {Routes} from '@angular/router';

import {CheckoutPageComponent, ComparePageComponent, HomePageComponent} from '../pages';

export const routes: Routes = [
  {
    path: '',
    component: HomePageComponent,
  },
  {
    path: 'compare',
    component: ComparePageComponent,
  },
  {
    path: 'checkout/:id',
    component: CheckoutPageComponent,
  },
];


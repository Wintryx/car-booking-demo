import {ChangeDetectionStrategy, Component, inject} from '@angular/core';
import {Router, RouterLink} from '@angular/router';

import {VehicleSliderComponent} from '../../components';
import type {VehicleCard} from '../../components/vehicle-slider/vehicle-slider.component';

@Component({
  selector: 'app-home-page',
  imports: [RouterLink, VehicleSliderComponent],
  templateUrl: './home-page.component.html',
  styleUrl: './home-page.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomePageComponent {
  private readonly router = inject(Router);

  /**
   * Static placeholder cards used before API integration.
   */
  readonly vehicleCards: VehicleCard[] = [
    {
      id: 1,
      title: 'Rocks Electric Kargo',
      description: 'Nachhaltige Mobilität in der City, gemacht fürs Business.',
      imageUrl: '/api-images/img_01.avif',
      imageAlt: 'Rocks Electric Kargo',
      priceLabel: 'Jetzt vorbestellen für CHF 8990.-',
    },
    {
      id: 2,
      title: 'Rocks Electric',
      description: 'Die Basisausstattung für nachhaltige Mobilität – 100% elektrisch.',
      imageUrl: '/api-images/img_02.avif',
      imageAlt: 'Rocks Electric',
      priceLabel: 'Jetzt vorbestellen für CHF 8990.-',
    },
    {
      id: 3,
      title: 'Rocks Electric Tekno',
      description: 'Farbige Akzente in Elektro-Gelb setzen klare Zeichen.',
      imageUrl: '/api-images/img_03.avif',
      imageAlt: 'Rocks Electric Tekno',
      priceLabel: 'Jetzt vorbestellen für CHF 8990.-',
    },
    {
      id: 4,
      title: 'Rocks Electric Klub',
      description: 'Stylish und cool unterwegs? Akzente in Aktiv Grau.',
      imageUrl: '/api-images/img_04.avif',
      imageAlt: 'Rocks Electric Klub',
      priceLabel: 'Jetzt vorbestellen für CHF 8990.-',
    },
  ];

  /**
   * Navigate to the checkout page for the selected vehicle.
   *
   * @param vehicleId Selected vehicle id.
   */
  onSelectVehicle(vehicleId: number): void {
    void this.router.navigate(['/checkout', vehicleId]);
  }
}


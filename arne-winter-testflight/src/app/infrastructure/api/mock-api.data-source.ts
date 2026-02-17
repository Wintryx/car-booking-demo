import { HttpBackend, HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import type { Observable } from 'rxjs';

import type { ApiResponse, ApiVehicle } from './vehicle-api.models';

/**
 * Loads the mock API JSON via HttpClient.
 *
 * Uses HttpBackend to bypass interceptors and avoid recursion.
 * This data source does not cache the response.
 */
@Injectable({ providedIn: 'root' })
export class MockApiDataSource {
  private readonly http = new HttpClient(inject(HttpBackend));

  /**
   * Fetch the mock response payload.
   *
   * @returns Observable stream of the raw API response.
   */
  getResponse(): Observable<ApiResponse<ApiVehicle[]>> {
    return this.http.get<ApiResponse<ApiVehicle[]>>('/api-data/response.json');
  }
}

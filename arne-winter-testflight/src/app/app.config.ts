import {provideHttpClient, withFetch, withInterceptors} from "@angular/common/http";
import type {ApplicationConfig} from "@angular/core";
import {provideBrowserGlobalErrorListeners} from "@angular/core";
import {provideClientHydration, withEventReplay} from "@angular/platform-browser";
import {provideRouter} from "@angular/router";

import {VEHICLE_REPOSITORY} from "@domain";
import {mockApiInterceptor} from "./infrastructure/api/mock-api.interceptor";
import {HttpVehicleRepository} from "./infrastructure/repositories/http-vehicle.repository";
import {routes} from "./app.routes";

/**
 * Root application configuration for routing, HTTP, and DI bindings.
 *
 * Enables fetch-based HttpClient, registers the mock API interceptor,
 * and binds the vehicle repository implementation.
 */
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideClientHydration(withEventReplay()),
    provideRouter(routes),
    provideHttpClient(withFetch(), withInterceptors([mockApiInterceptor])),
    {provide: VEHICLE_REPOSITORY, useClass: HttpVehicleRepository},
  ],
};

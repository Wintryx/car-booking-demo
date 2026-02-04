import type { HttpInterceptorFn } from '@angular/common/http';
import { HttpErrorResponse, HttpResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import type { MonoTypeOperatorFunction, Observable } from 'rxjs';
import { delay, dematerialize, materialize, of, switchMap, throwError } from 'rxjs';

import { MockApiDataSource } from './mock-api.data-source';
import type { ApiResponse, ApiVehicle } from './vehicle-api.models';

const MOCK_API_DELAY_MS = 300;
const FORCE_ERROR_PARAM = 'forceError';

/**
 * Apply a fixed delay while preserving error handling.
 *
 * @typeParam T Stream value type.
 * @returns Operator that delays all emissions and errors.
 */
const delayAll = <T>(): MonoTypeOperatorFunction<T> => {
  return (source: Observable<T>): Observable<T> =>
    source.pipe(materialize(), delay(MOCK_API_DELAY_MS), dematerialize());
};

/**
 * Create a structured HTTP error response for the mock API.
 *
 * @param status HTTP status code to return.
 * @param message Human-readable error message.
 * @returns HttpErrorResponse with status and payload.
 */
const buildError = (status: number, message: string): HttpErrorResponse => {
  return new HttpErrorResponse({
    status,
    statusText: message,
    error: { message },
  });
};

/**
 * Intercepts /api/* requests and serves mock responses from local JSON.
 *
 * Supported endpoints:
 * - GET /api/vehicles
 * - GET /api/vehicles/:id
 *
 * Supports forced error testing via `?forceError=1`.
 */
export const mockApiInterceptor: HttpInterceptorFn = (req, next) => {
  const url = new URL(req.urlWithParams, 'http://localhost');
  if (!url.pathname.startsWith('/api/')) {
    return next(req);
  }

  if (req.method !== 'GET') {
    return throwError((): HttpErrorResponse => buildError(405, 'Method Not Allowed')).pipe(delayAll());
  }

  if (url.searchParams.get(FORCE_ERROR_PARAM) === '1') {
    return throwError((): HttpErrorResponse => buildError(500, 'Forced mock error')).pipe(delayAll());
  }

  const dataSource = inject(MockApiDataSource);

  if (url.pathname === '/api/vehicles') {
    return dataSource.getResponse().pipe(
      switchMap((response: ApiResponse<ApiVehicle[]>): Observable<HttpResponse<ApiResponse<ApiVehicle[]>>> => {
        return of(
          new HttpResponse<ApiResponse<ApiVehicle[]>>({
            status: 200,
            body: response,
          }),
        );
      }),
      delayAll(),
    );
  }

  if (url.pathname.startsWith('/api/vehicles/')) {
    const idSegment = url.pathname.split('/')[3] ?? '';
    const id = Number.parseInt(idSegment, 10);
    if (Number.isNaN(id)) {
      return throwError((): HttpErrorResponse => buildError(400, 'Invalid vehicle id')).pipe(delayAll());
    }

    return dataSource.getResponse().pipe(
      switchMap((response: ApiResponse<ApiVehicle[]>): Observable<HttpResponse<ApiResponse<ApiVehicle>>> => {
        const match = response.data.find((vehicle): boolean => vehicle.id === id);
        if (!match) {
          return throwError((): HttpErrorResponse => buildError(404, 'Vehicle not found'));
        }

        return of(
          new HttpResponse<ApiResponse<ApiVehicle>>({
            status: 200,
            body: { success: true, data: match },
          }),
        );
      }),
      delayAll(),
    );
  }

  return throwError((): HttpErrorResponse => buildError(404, 'Endpoint not mocked')).pipe(delayAll());
};

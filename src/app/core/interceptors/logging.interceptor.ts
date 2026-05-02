import { HttpInterceptorFn } from '@angular/common/http';
import { tap, catchError } from 'rxjs/operators';
import { throwError } from 'rxjs';

export const loggingInterceptor: HttpInterceptorFn = (req, next) => {
  const start = Date.now();
  console.log(`[HTTP] ${req.method} ${req.url}`);

  return next(req).pipe(
    tap(() => {
      const duration = Date.now() - start;
      console.log(`[HTTP] ${req.url} / ${duration}ms`);
    }),
    catchError(error => {
      const duration = Date.now() - start;
      console.error(`[HTTP] ERROR ${req.url} / ${duration}ms / status: ${error.status}`);
      return throwError(() => error);
    })
  );
};
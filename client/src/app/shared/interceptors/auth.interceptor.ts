import { HttpInterceptorFn } from '@angular/common/http';

/**
 * HTTP Interceptor that automatically adds the Bearer token to all outgoing requests
 * The token is retrieved from localStorage where it's stored after successful login
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  // Get the auth token from localStorage
  const token = localStorage.getItem('token');

  // Clone the request and add the authorization header if token exists
  if (token) {
    const authReq = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
    return next(authReq);
  }

  // If no token, proceed with the original request
  return next(req);
};

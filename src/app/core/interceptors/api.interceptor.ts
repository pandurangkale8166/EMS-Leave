import { HttpInterceptorFn, HttpHeaders } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';

export const apiInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const token = localStorage.getItem('lms_auth_token');

  let modifiedReq = req;

  // Append authorization token if present in localStorage
  if (token) {
    modifiedReq = req.clone({
      headers: req.headers.set('Authorization', `Bearer ${token}`)
    });
  }

  // Set default Content-Type to JSON if not specified
  if (!modifiedReq.headers.has('Content-Type') && !(req.body instanceof FormData)) {
    modifiedReq = modifiedReq.clone({
      headers: modifiedReq.headers.set('Content-Type', 'application/json')
    });
  }

  return next(modifiedReq);
};

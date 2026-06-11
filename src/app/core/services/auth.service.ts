import { Injectable, signal, effect } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, of, throwError } from 'rxjs';
import { delay, tap } from 'rxjs/operators';
import { User } from '../models/lms.models';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  // Signals for reactivity
  currentUser = signal<User | null>(null);
  darkTheme = signal<boolean>(false);

  private readonly TOKEN_KEY = 'lms_auth_token';
  private readonly THEME_KEY = 'lms_dark_theme';

  // Mock Database of users
  private mockUsers: User[] = [
    {
      id: 'EMP001',
      email: 'employee@lms.com',
      name: 'John Doe',
      role: 'employee',
      designation: 'Senior Frontend Developer',
      department: 'Technology',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
      joinDate: '12 Jan 2022'
    },
    {
      id: 'ADM001',
      email: 'admin@lms.com',
      name: 'Admin User',
      role: 'admin',
      designation: 'HR Director',
      department: 'Human Resources',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
      joinDate: '01 Jun 2020'
    }
  ];

  constructor(private router: Router) {
    this.loadSession();

    // Apply dark mode settings reactively when darkTheme signal changes
    effect(() => {
      const isDark = this.darkTheme();
      if (isDark) {
        document.body.classList.add('dark-theme');
        localStorage.setItem(this.THEME_KEY, 'true');
      } else {
        document.body.classList.remove('dark-theme');
        localStorage.setItem(this.THEME_KEY, 'false');
      }
    });
  }

  private loadSession() {
    // Load Token & Active User
    const token = localStorage.getItem(this.TOKEN_KEY);
    if (token) {
      const decodedUser = this.mockUsers.find(u => u.email === token);
      if (decodedUser) {
        this.currentUser.set(decodedUser);
      }
    }

    // Load Dark Theme Pref
    const darkThemePref = localStorage.getItem(this.THEME_KEY);
    if (darkThemePref === 'true') {
      this.darkTheme.set(true);
    }
  }

  // Simulated JWT Login - fully structured like standard REST API
  login(email: string, password: string): Observable<User> {
    const user = this.mockUsers.find(u => u.email.toLowerCase() === email.toLowerCase());

    if (user && password === 'password') {
      return of(user).pipe(
        delay(800), // Simulating network lag
        tap(u => {
          localStorage.setItem(this.TOKEN_KEY, u.email); // Store simulated token
          this.currentUser.set(u);
        })
      );
    } else {
      return throwError(() => new Error('Invalid email or password (use password as password)')).pipe(
        delay(800)
      );
    }
  }

  logout() {
    localStorage.removeItem(this.TOKEN_KEY);
    this.currentUser.set(null);
    this.router.navigate(['/auth/login']);
  }

  toggleDarkTheme() {
    this.darkTheme.update(val => !val);
  }

  forgotPassword(email: string): Observable<string> {
    const userExists = this.mockUsers.some(u => u.email.toLowerCase() === email.toLowerCase());
    if (userExists) {
      return of('Password reset link sent to your email.').pipe(delay(1000));
    } else {
      return throwError(() => new Error('Email address not found.')).pipe(delay(1000));
    }
  }

  resetPassword(email: string): Observable<string> {
    return of('Password has been reset successfully. Please login.').pipe(delay(1000));
  }

  isAuthenticated(): boolean {
    return this.currentUser() !== null;
  }

  isAdmin(): boolean {
    return this.currentUser()?.role === 'admin';
  }
}

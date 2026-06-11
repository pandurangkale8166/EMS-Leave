import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, MatSnackBarModule],
  template: `
    <div class="card lms-card p-4 shadow animate-fade-in border-0">
      <div class="text-center mb-4">
        <div class="logo-circle mx-auto mb-3">
          <span class="material-symbols-outlined text-white fs-2">domain</span>
        </div>
        <h3 class="fw-bold mb-1">Welcome Back</h3>
        <p class="text-muted fs-7">Enter details to access your Leave Dashboard</p>
      </div>

      <!-- Quick Test Login Buttons -->
      <div class="quick-logins mb-4">
        <span class="d-block text-muted fs-8 fw-semibold text-center mb-2">QUICK DEMO LOGINS</span>
        <div class="row g-2">
          <div class="col-6">
            <button type="button" class="btn btn-outline-primary btn-sm w-100 fs-8 py-2 d-flex align-items-center justify-content-center gap-1" (click)="quickLogin('employee')">
              <span class="material-symbols-outlined fs-6">badge</span> Employee
            </button>
          </div>
          <div class="col-6">
            <button type="button" class="btn btn-outline-secondary btn-sm w-100 fs-8 py-2 d-flex align-items-center justify-content-center gap-1" (click)="quickLogin('admin')">
              <span class="material-symbols-outlined fs-6">admin_panel_settings</span> Admin
            </button>
          </div>
        </div>
      </div>

      <!-- Main Login Form -->
      <form [formGroup]="loginForm" (ngSubmit)="onSubmit()">
        <div class="mb-3">
          <label class="form-label fs-8 fw-bold text-muted text-uppercase">Email Address</label>
          <div class="input-group">
            <span class="input-group-text bg-transparent border-end-0 border-light-subtle">
              <span class="material-symbols-outlined text-muted fs-5">mail</span>
            </span>
            <input type="email" 
                   formControlName="email" 
                   class="form-control border-start-0 border-light-subtle py-2 fs-7" 
                   [class.is-invalid]="submitted() && f['email'].errors"
                   placeholder="name@company.com" />
            <div class="invalid-feedback" *ngIf="submitted() && f['email'].errors?.['required']">Email is required</div>
            <div class="invalid-feedback" *ngIf="submitted() && f['email'].errors?.['email']">Enter a valid email address</div>
          </div>
        </div>

        <div class="mb-3">
          <div class="d-flex justify-content-between align-items-center">
            <label class="form-label fs-8 fw-bold text-muted text-uppercase mb-1">Password</label>
            <a routerLink="/auth/forgot-password" class="text-decoration-none text-primary fs-8 fw-semibold">Forgot?</a>
          </div>
          <div class="input-group">
            <span class="input-group-text bg-transparent border-end-0 border-light-subtle">
              <span class="material-symbols-outlined text-muted fs-5">lock</span>
            </span>
            <input [type]="hidePassword() ? 'password' : 'text'" 
                   formControlName="password" 
                   class="form-control border-start-0 border-light-subtle py-2 fs-7" 
                   [class.is-invalid]="submitted() && f['password'].errors"
                   placeholder="••••••••" />
            <button type="button" 
                    class="btn border border-start-0 border-light-subtle px-3" 
                    (click)="hidePassword.set(!hidePassword())">
              <span class="material-symbols-outlined text-muted fs-5 d-flex align-items-center justify-content-center">
                {{ hidePassword() ? 'visibility' : 'visibility_off' }}
              </span>
            </button>
            <div class="invalid-feedback" *ngIf="submitted() && f['password'].errors?.['required']">Password is required</div>
          </div>
        </div>

        <div class="mb-4 form-check d-flex align-items-center gap-2">
          <input type="checkbox" class="form-check-input" id="remember" />
          <label class="form-check-label fs-8 text-muted mt-1" for="remember">Keep me logged in</label>
        </div>

        <button type="submit" 
                class="lms-btn lms-btn-primary w-100 py-2 fs-7 text-uppercase letter-spacing-1 fw-bold" 
                [disabled]="isLoading()">
          <span class="spinner-border spinner-border-sm me-2" role="status" *ngIf="isLoading()"></span>
          <span>{{ isLoading() ? 'Signing in...' : 'Sign In' }}</span>
        </button>
      </form>
    </div>
  `,
  styles: [`
    .logo-circle {
      width: 48px;
      height: 48px;
      background: var(--primary-color);
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 8px 16px rgba(79, 70, 229, 0.25);
    }
    
    .quick-logins {
      background: rgba(79, 70, 229, 0.03);
      padding: 12px;
      border-radius: 10px;
      border: 1px dashed rgba(79, 70, 229, 0.2);
    }

    .form-control:focus {
      border-color: var(--primary-color) !important;
      box-shadow: none !important;
    }
  `]
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private snackBar = inject(MatSnackBar);

  loginForm: FormGroup;
  submitted = signal<boolean>(false);
  isLoading = signal<boolean>(false);
  hidePassword = signal<boolean>(true);

  constructor() {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required]]
    });
  }

  get f() {
    return this.loginForm.controls;
  }

  quickLogin(role: 'admin' | 'employee') {
    const email = role === 'admin' ? 'admin@lms.com' : 'employee@lms.com';
    this.loginForm.setValue({
      email: email,
      password: 'password'
    });
    this.onSubmit();
  }

  onSubmit() {
    this.submitted.set(true);

    if (this.loginForm.invalid) {
      return;
    }

    this.isLoading.set(true);
    const { email, password } = this.loginForm.value;

    this.authService.login(email, password).subscribe({
      next: (user) => {
        this.isLoading.set(false);
        this.snackBar.open(`Welcome back, ${user.name}!`, 'Dismiss', {
          duration: 3000,
          horizontalPosition: 'right',
          verticalPosition: 'top',
          panelClass: ['snackbar-success']
        });
        
        // Redirect based on role
        const returnUrl = this.route.snapshot.queryParams['returnUrl'] || 
          (user.role === 'admin' ? '/admin/dashboard' : '/employee/dashboard');
        
        this.router.navigateByUrl(returnUrl);
      },
      error: (err) => {
        this.isLoading.set(false);
        this.snackBar.open(err.message || 'Login failed', 'Close', {
          duration: 4000,
          horizontalPosition: 'right',
          verticalPosition: 'top',
          panelClass: ['snackbar-error']
        });
      }
    });
  }
}

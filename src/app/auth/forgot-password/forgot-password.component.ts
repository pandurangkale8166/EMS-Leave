import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, MatSnackBarModule],
  template: `
    <div class="card lms-card p-4 shadow animate-fade-in border-0">
      <div class="mb-4">
        <a routerLink="/auth/login" class="d-inline-flex align-items-center gap-1 text-decoration-none text-muted fs-8 fw-semibold mb-3">
          <span class="material-symbols-outlined fs-6">arrow_back</span> Back to Login
        </a>
        <h3 class="fw-bold mb-1">Forgot Password?</h3>
        <p class="text-muted fs-7">Enter your work email address and we'll send you a link to reset your password.</p>
      </div>

      <form [formGroup]="forgotForm" (ngSubmit)="onSubmit()" *ngIf="!emailSent()">
        <div class="mb-4">
          <label class="form-label fs-8 fw-bold text-muted text-uppercase">Work Email</label>
          <div class="input-group">
            <span class="input-group-text bg-transparent border-end-0 border-light-subtle">
              <span class="material-symbols-outlined text-muted fs-5">mail</span>
            </span>
            <input type="email" 
                   formControlName="email" 
                   class="form-control border-start-0 border-light-subtle py-2 fs-7" 
                   [class.is-invalid]="submitted() && f['email'].errors"
                   placeholder="employee@company.com" />
            <div class="invalid-feedback" *ngIf="submitted() && f['email'].errors?.['required']">Email is required</div>
            <div class="invalid-feedback" *ngIf="submitted() && f['email'].errors?.['email']">Enter a valid email address</div>
          </div>
        </div>

        <button type="submit" 
                class="lms-btn lms-btn-primary w-100 py-2 fs-7 text-uppercase" 
                [disabled]="isLoading()">
          <span class="spinner-border spinner-border-sm me-2" role="status" *ngIf="isLoading()"></span>
          <span>Send Recovery Link</span>
        </button>
      </form>

      <!-- Recovery Success State -->
      <div class="text-center py-4" *ngIf="emailSent()">
        <div class="success-icon mx-auto mb-3">
          <span class="material-symbols-outlined text-success fs-1">check_circle</span>
        </div>
        <h5 class="fw-bold mb-2">Check Your Email</h5>
        <p class="text-muted fs-7 mb-4">We've sent password recovery instructions to <strong class="text-dark">{{ forgotForm.value.email }}</strong></p>
        <button class="lms-btn lms-btn-secondary w-100 fs-7" (click)="emailSent.set(false)">Resend Email</button>
      </div>
    </div>
  `,
  styles: [`
    .success-icon {
      width: 60px;
      height: 60px;
      background: rgba(34, 197, 94, 0.1);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
    }
  `]
})
export class ForgotPasswordComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private snackBar = inject(MatSnackBar);

  forgotForm: FormGroup;
  submitted = signal<boolean>(false);
  isLoading = signal<boolean>(false);
  emailSent = signal<boolean>(false);

  constructor() {
    this.forgotForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]]
    });
  }

  get f() {
    return this.forgotForm.controls;
  }

  onSubmit() {
    this.submitted.set(true);

    if (this.forgotForm.invalid) {
      return;
    }

    this.isLoading.set(true);
    const { email } = this.forgotForm.value;

    this.authService.forgotPassword(email).subscribe({
      next: (msg) => {
        this.isLoading.set(false);
        this.emailSent.set(true);
        this.snackBar.open(msg, 'Dismiss', {
          duration: 3000,
          horizontalPosition: 'right',
          verticalPosition: 'top',
          panelClass: ['snackbar-success']
        });
      },
      error: (err) => {
        this.isLoading.set(false);
        this.snackBar.open(err.message || 'Recovery failed', 'Close', {
          duration: 4000,
          horizontalPosition: 'right',
          verticalPosition: 'top',
          panelClass: ['snackbar-error']
        });
      }
    });
  }
}

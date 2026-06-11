import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, MatSnackBarModule],
  template: `
    <div class="card lms-card p-4 shadow animate-fade-in border-0">
      <div class="mb-4">
        <h3 class="fw-bold mb-1">Reset Password</h3>
        <p class="text-muted fs-7">Choose a secure, strong password for your work profile.</p>
      </div>

      <form [formGroup]="resetForm" (ngSubmit)="onSubmit()">
        <div class="mb-3">
          <label class="form-label fs-8 fw-bold text-muted text-uppercase">New Password</label>
          <div class="input-group">
            <span class="input-group-text bg-transparent border-end-0 border-light-subtle">
              <span class="material-symbols-outlined text-muted fs-5">lock</span>
            </span>
            <input [type]="hidePass() ? 'password' : 'text'" 
                   formControlName="password" 
                   class="form-control border-start-0 border-light-subtle py-2 fs-7" 
                   [class.is-invalid]="submitted() && f['password'].errors"
                   placeholder="Min 8 characters" />
            <button type="button" class="btn border border-start-0 border-light-subtle px-3" (click)="hidePass.set(!hidePass())">
              <span class="material-symbols-outlined text-muted fs-5">
                {{ hidePass() ? 'visibility' : 'visibility_off' }}
              </span>
            </button>
            <div class="invalid-feedback" *ngIf="submitted() && f['password'].errors?.['required']">Password is required</div>
            <div class="invalid-feedback" *ngIf="submitted() && f['password'].errors?.['minlength']">Password must be at least 8 characters</div>
          </div>
        </div>

        <div class="mb-4">
          <label class="form-label fs-8 fw-bold text-muted text-uppercase">Confirm Password</label>
          <div class="input-group">
            <span class="input-group-text bg-transparent border-end-0 border-light-subtle">
              <span class="material-symbols-outlined text-muted fs-5">lock</span>
            </span>
            <input [type]="hideConfirm() ? 'password' : 'text'" 
                   formControlName="confirmPassword" 
                   class="form-control border-start-0 border-light-subtle py-2 fs-7" 
                   [class.is-invalid]="submitted() && (f['confirmPassword'].errors || resetForm.errors?.['mismatch'])"
                   placeholder="Confirm new password" />
            <button type="button" class="btn border border-start-0 border-light-subtle px-3" (click)="hideConfirm.set(!hideConfirm())">
              <span class="material-symbols-outlined text-muted fs-5">
                {{ hideConfirm() ? 'visibility' : 'visibility_off' }}
              </span>
            </button>
            <div class="invalid-feedback" *ngIf="submitted() && f['confirmPassword'].errors?.['required']">Confirm password is required</div>
            <div class="invalid-feedback" *ngIf="submitted() && resetForm.errors?.['mismatch']">Passwords do not match</div>
          </div>
        </div>

        <button type="submit" 
                class="lms-btn lms-btn-primary w-100 py-2 fs-7 text-uppercase" 
                [disabled]="isLoading()">
          <span class="spinner-border spinner-border-sm me-2" role="status" *ngIf="isLoading()"></span>
          <span>Save Password</span>
        </button>
      </form>
    </div>
  `,
  styles: [`
    .form-control:focus {
      border-color: var(--primary-color) !important;
      box-shadow: none !important;
    }
  `]
})
export class ResetPasswordComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private snackBar = inject(MatSnackBar);
  private router = inject(Router);

  resetForm: FormGroup;
  submitted = signal<boolean>(false);
  isLoading = signal<boolean>(false);
  hidePass = signal<boolean>(true);
  hideConfirm = signal<boolean>(true);

  constructor() {
    this.resetForm = this.fb.group({
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', [Validators.required]]
    }, { validators: this.passwordMatchValidator });
  }

  passwordMatchValidator(g: FormGroup) {
    return g.get('password')?.value === g.get('confirmPassword')?.value
      ? null : { mismatch: true };
  }

  get f() {
    return this.resetForm.controls;
  }

  onSubmit() {
    this.submitted.set(true);

    if (this.resetForm.invalid) {
      return;
    }

    this.isLoading.set(true);
    
    this.authService.resetPassword('employee@lms.com').subscribe({
      next: (msg) => {
        this.isLoading.set(false);
        this.snackBar.open(msg, 'Dismiss', {
          duration: 3500,
          horizontalPosition: 'right',
          verticalPosition: 'top',
          panelClass: ['snackbar-success']
        });
        this.router.navigate(['/auth/login']);
      },
      error: (err) => {
        this.isLoading.set(false);
        this.snackBar.open(err.message || 'Password reset failed', 'Close', {
          duration: 4000,
          horizontalPosition: 'right',
          verticalPosition: 'top',
          panelClass: ['snackbar-error']
        });
      }
    });
  }
}

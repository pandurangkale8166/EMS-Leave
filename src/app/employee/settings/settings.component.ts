import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatSnackBarModule],
  template: `
    <div class="settings-view animate-fade-in">
      
      <!-- Page Header -->
      <div class="mb-4">
        <h1 class="m-0 fs-4 fw-bold text-dark">Settings</h1>
        <p class="text-muted fs-8 m-0">Customize your notification preferences, theme options, and profile security</p>
      </div>

      <div class="row g-4">
        <!-- Settings Nav tabs -->
        <div class="col-12 col-md-4">
          <div class="lms-card p-3 d-flex flex-column gap-2 shadow border-0">
            <button class="settings-tab-btn" 
                    [class.active]="activeTab() === 'general'" 
                    (click)="activeTab.set('general')">
              <span class="material-symbols-outlined fs-5">settings</span>
              <span>General Settings</span>
            </button>
            <button class="settings-tab-btn" 
                    [class.active]="activeTab() === 'notifications'" 
                    (click)="activeTab.set('notifications')">
              <span class="material-symbols-outlined fs-5">notifications</span>
              <span>Notifications</span>
            </button>
            <button class="settings-tab-btn" 
                    [class.active]="activeTab() === 'security'" 
                    (click)="activeTab.set('security')">
              <span class="material-symbols-outlined fs-5">security</span>
              <span>Account Security</span>
            </button>
          </div>
        </div>

        <!-- Settings Content Column -->
        <div class="col-12 col-md-8">
          
          <!-- General Settings -->
          <div class="lms-card p-4 shadow border-0" *ngIf="activeTab() === 'general'">
            <h4 class="fs-6 fw-bold mb-4 border-bottom pb-2">General Settings</h4>
            
            <div class="d-flex align-items-center justify-content-between py-3 border-bottom border-light-subtle">
              <div>
                <h6 class="m-0 fw-bold text-dark fs-7">Dark Mode Theme</h6>
                <p class="text-muted fs-8 m-0 mt-1">Switch between light and dark themes</p>
              </div>
              <div class="form-check form-switch m-0">
                <input class="form-switch-input" 
                       type="checkbox" 
                       [checked]="isDark()" 
                       (change)="toggleTheme()" />
              </div>
            </div>

            <div class="d-flex align-items-center justify-content-between py-3 border-bottom border-light-subtle">
              <div>
                <h6 class="m-0 fw-bold text-dark fs-7">Language Preferred</h6>
                <p class="text-muted fs-8 m-0 mt-1">Set your default system dashboard language</p>
              </div>
              <select class="form-select fs-8 py-1.5 border-light-subtle" style="width: 130px;">
                <option value="en">English (US)</option>
                <option value="es">Español</option>
                <option value="fr">Français</option>
              </select>
            </div>

            <div class="d-flex align-items-center justify-content-between py-3">
              <div>
                <h6 class="m-0 fw-bold text-dark fs-7">System Sound Effects</h6>
                <p class="text-muted fs-8 m-0 mt-1">Play sound notification when request updates occur</p>
              </div>
              <div class="form-check form-switch m-0">
                <input class="form-switch-input" type="checkbox" checked />
              </div>
            </div>
          </div>

          <!-- Notifications Settings -->
          <div class="lms-card p-4 shadow border-0" *ngIf="activeTab() === 'notifications'">
            <h4 class="fs-6 fw-bold mb-4 border-bottom pb-2">Email Notifications</h4>
            
            <div class="d-flex align-items-center justify-content-between py-3 border-bottom border-light-subtle">
              <div>
                <h6 class="m-0 fw-bold text-dark fs-7">Leave Request Approval Alerts</h6>
                <p class="text-muted fs-8 m-0 mt-1">Receive an email whenever an admin approves/rejects your leave</p>
              </div>
              <div class="form-check form-switch m-0">
                <input class="form-switch-input" type="checkbox" checked />
              </div>
            </div>

            <div class="d-flex align-items-center justify-content-between py-3 border-bottom border-light-subtle">
              <div>
                <h6 class="m-0 fw-bold text-dark fs-7">Upcoming Corporate Holidays</h6>
                <p class="text-muted fs-8 m-0 mt-1">Receive reminders 24h prior to any corporate holiday</p>
              </div>
              <div class="form-check form-switch m-0">
                <input class="form-switch-input" type="checkbox" checked />
              </div>
            </div>

            <div class="d-flex align-items-center justify-content-between py-3">
              <div>
                <h6 class="m-0 fw-bold text-dark fs-7">Weekly Attendance Summary</h6>
                <p class="text-muted fs-8 m-0 mt-1">Get weekly department attendance report email alerts</p>
              </div>
              <div class="form-check form-switch m-0">
                <input class="form-switch-input" type="checkbox" />
              </div>
            </div>
          </div>

          <!-- Account Security -->
          <div class="lms-card p-4 shadow border-0" *ngIf="activeTab() === 'security'">
            <h4 class="fs-6 fw-bold mb-4 border-bottom pb-2">Change Password</h4>
            
            <form [formGroup]="securityForm" (ngSubmit)="onSecuritySubmit()">
              <div class="mb-3">
                <label class="form-label fs-8 fw-bold text-muted text-uppercase mb-2">Current Password</label>
                <input type="password" formControlName="currentPassword" class="form-control py-2 fs-7 border-light-subtle" placeholder="••••••••" />
              </div>
              
              <div class="mb-3">
                <label class="form-label fs-8 fw-bold text-muted text-uppercase mb-2">New Password</label>
                <input type="password" formControlName="newPassword" class="form-control py-2 fs-7 border-light-subtle" placeholder="••••••••" />
              </div>

              <div class="mb-4">
                <label class="form-label fs-8 fw-bold text-muted text-uppercase mb-2">Confirm New Password</label>
                <input type="password" formControlName="confirmNewPassword" class="form-control py-2 fs-7 border-light-subtle" placeholder="••••••••" />
              </div>

              <div class="d-flex align-items-center justify-content-end gap-2 pt-3 border-top">
                <button type="submit" class="lms-btn lms-btn-primary fs-7 py-2" [disabled]="isSaving()">
                  <span class="spinner-border spinner-border-sm me-2" role="status" *ngIf="isSaving()"></span>
                  <span>Update Password</span>
                </button>
              </div>
            </form>
          </div>

        </div>
      </div>

    </div>
  `,
  styles: [`
    .settings-tab-btn {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px 16px;
      background: transparent;
      border: none;
      color: var(--text-muted);
      font-weight: 550;
      font-size: 0.9rem;
      border-radius: 8px;
      text-align: left;
      cursor: pointer;
      transition: all 0.2s;
      
      &:hover {
        color: var(--primary-color);
        background-color: var(--sidebar-active-bg);
      }
      
      &.active {
        color: var(--primary-color);
        background-color: var(--sidebar-active-bg);
      }
    }
    
    // Custom form switch styling
    .form-switch-input {
      width: 44px;
      height: 22px;
      background-color: #CBD5E1;
      .dark-theme & {
        background-color: #475569;
      }
      border-radius: 20px;
      position: relative;
      cursor: pointer;
      appearance: none;
      outline: none;
      transition: background-color 0.2s;
      
      &::after {
        content: '';
        position: absolute;
        width: 18px;
        height: 18px;
        border-radius: 50%;
        background-color: white;
        top: 2px;
        left: 2px;
        transition: transform 0.2s;
      }
      
      &:checked {
        background-color: var(--success-color);
        &::after {
          transform: translateX(22px);
        }
      }
    }
    
    .form-control, .form-select {
      &:focus {
        border-color: var(--primary-color) !important;
        box-shadow: none !important;
      }
    }
  `]
})
export class SettingsComponent {
  private authService = inject(AuthService);
  private fb = inject(FormBuilder);
  private snackBar = inject(MatSnackBar);

  activeTab = signal<string>('general');
  isDark = computed(() => this.authService.darkTheme());

  securityForm: FormGroup;
  isSaving = signal<boolean>(false);

  constructor() {
    this.securityForm = this.fb.group({
      currentPassword: ['', [Validators.required]],
      newPassword: ['', [Validators.required, Validators.minLength(8)]],
      confirmNewPassword: ['', [Validators.required]]
    });
  }

  toggleTheme() {
    this.authService.toggleDarkTheme();
  }

  onSecuritySubmit() {
    if (this.securityForm.invalid) {
      return;
    }

    this.isSaving.set(true);

    setTimeout(() => {
      this.isSaving.set(false);
      this.securityForm.reset();
      
      this.snackBar.open('Password updated successfully!', 'Dismiss', {
        duration: 3000,
        horizontalPosition: 'right',
        verticalPosition: 'top',
        panelClass: ['snackbar-success']
      });
    }, 1000);
  }
}

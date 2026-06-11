import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatSnackBarModule],
  template: `
    <div class="profile-view animate-fade-in">
      
      <!-- Page Header -->
      <div class="mb-4">
        <h1 class="m-0 fs-4 fw-bold text-dark">My Profile</h1>
        <p class="text-muted fs-8 m-0">Manage your profile, view department info, and update emergency contacts</p>
      </div>

      <div class="row g-4">
        
        <!-- Left Side: Professional Profile Card -->
        <div class="col-12 col-lg-4">
          <div class="card lms-card p-4 text-center shadow border-0">
            <div class="avatar-container position-relative mx-auto mb-3">
              <img [src]="user()?.avatar" alt="Avatar" class="avatar-img border border-4 border-light shadow-sm" />
              <span class="role-badge" [class.admin]="user()?.role === 'admin'">
                {{ user()?.role }}
              </span>
            </div>
            
            <h4 class="fw-bold m-0 text-dark">{{ user()?.name }}</h4>
            <p class="text-muted fs-7 m-0 mt-1">{{ user()?.designation }}</p>
            <span class="badge bg-primary-subtle text-primary fw-bold mt-2 px-3 py-1.5 fs-8">
              {{ user()?.department }} Department
            </span>

            <div class="profile-details-list mt-4 text-start border-top pt-3">
              <div class="d-flex justify-content-between mb-2 fs-7">
                <span class="text-muted">Employee ID:</span>
                <span class="text-dark fw-semibold">{{ user()?.id }}</span>
              </div>
              <div class="d-flex justify-content-between mb-2 fs-7">
                <span class="text-muted">Work Email:</span>
                <span class="text-dark fw-semibold">{{ user()?.email }}</span>
              </div>
              <div class="d-flex justify-content-between mb-2 fs-7">
                <span class="text-muted">Joining Date:</span>
                <span class="text-dark fw-semibold">{{ user()?.joinDate }}</span>
              </div>
              <div class="d-flex justify-content-between fs-7">
                <span class="text-muted">Work Location:</span>
                <span class="text-dark fw-semibold">Dallas, TX (HQ)</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Right Side: Edit Personal Info Form -->
        <div class="col-12 col-lg-8">
          <div class="card lms-card p-4 shadow border-0">
            <h4 class="fs-6 fw-bold mb-4 border-bottom pb-2 text-dark">Personal Information</h4>
            
            <form [formGroup]="profileForm" (ngSubmit)="onSubmit()">
              <div class="row g-3 mb-4">
                <div class="col-12 col-sm-6">
                  <label class="form-label fs-8 fw-bold text-muted text-uppercase mb-2">Full Name</label>
                  <input type="text" formControlName="fullName" class="form-control py-2 fs-7 border-light-subtle" />
                </div>
                <div class="col-12 col-sm-6">
                  <label class="form-label fs-8 fw-bold text-muted text-uppercase mb-2">Phone Number</label>
                  <input type="text" formControlName="phone" class="form-control py-2 fs-7 border-light-subtle" placeholder="+1 (555) 123-4567" />
                </div>
                <div class="col-12 col-sm-6">
                  <label class="form-label fs-8 fw-bold text-muted text-uppercase mb-2">Personal Email</label>
                  <input type="email" formControlName="personalEmail" class="form-control py-2 fs-7 border-light-subtle" placeholder="personal@gmail.com" />
                </div>
                <div class="col-12 col-sm-6">
                  <label class="form-label fs-8 fw-bold text-muted text-uppercase mb-2">Gender</label>
                  <select formControlName="gender" class="form-select py-2 fs-7 border-light-subtle">
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>

              <h4 class="fs-6 fw-bold mb-4 border-bottom pb-2 text-dark pt-2">Emergency Contacts</h4>

              <div class="row g-3 mb-4">
                <div class="col-12 col-sm-6">
                  <label class="form-label fs-8 fw-bold text-muted text-uppercase mb-2">Contact Name</label>
                  <input type="text" formControlName="emergencyName" class="form-control py-2 fs-7 border-light-subtle" placeholder="Contact Name" />
                </div>
                <div class="col-12 col-sm-6">
                  <label class="form-label fs-8 fw-bold text-muted text-uppercase mb-2">Relationship</label>
                  <input type="text" formControlName="emergencyRelation" class="form-control py-2 fs-7 border-light-subtle" placeholder="e.g. Spouse, Parent" />
                </div>
                <div class="col-12 col-sm-6">
                  <label class="form-label fs-8 fw-bold text-muted text-uppercase mb-2">Contact Number</label>
                  <input type="text" formControlName="emergencyPhone" class="form-control py-2 fs-7 border-light-subtle" placeholder="Emergency Phone Number" />
                </div>
              </div>

              <!-- Action buttons -->
              <div class="d-flex align-items-center justify-content-end gap-2 pt-3 border-top">
                <button type="button" class="lms-btn lms-btn-secondary fs-7 py-2" (click)="resetForm()">Cancel</button>
                <button type="submit" class="lms-btn lms-btn-primary fs-7 py-2 px-4" [disabled]="isLoading()">
                  <span class="spinner-border spinner-border-sm me-2" role="status" *ngIf="isLoading()"></span>
                  <span>Save Changes</span>
                </button>
              </div>
            </form>
          </div>
        </div>

      </div>

    </div>
  `,
  styles: [`
    .avatar-container {
      width: 110px;
      height: 110px;
    }
    
    .avatar-img {
      width: 100%;
      height: 100%;
      border-radius: 50%;
      object-fit: cover;
    }
    
    .role-badge {
      position: absolute;
      bottom: 2px;
      right: 2px;
      background: var(--info-color);
      color: white;
      font-size: 0.7rem;
      font-weight: 700;
      text-transform: uppercase;
      padding: 3px 8px;
      border-radius: 30px;
      border: 2px solid white;
      box-shadow: 0 4px 10px rgba(0, 0, 0, 0.05);
      
      &.admin {
        background: var(--primary-color);
      }
    }
    
    .profile-details-list {
      border-color: var(--card-border) !important;
    }

    .form-control, .form-select {
      &:focus {
        border-color: var(--primary-color) !important;
        box-shadow: none !important;
      }
    }
  `]
})
export class ProfileComponent {
  private authService = inject(AuthService);
  private fb = inject(FormBuilder);
  private snackBar = inject(MatSnackBar);

  user = computed(() => this.authService.currentUser());
  profileForm: FormGroup;
  isLoading = signal<boolean>(false);

  constructor() {
    const user = this.authService.currentUser();
    this.profileForm = this.fb.group({
      fullName: [user?.name || '', [Validators.required]],
      phone: ['+1 (555) 345-6789', [Validators.required]],
      personalEmail: ['john.doe.personal@gmail.com', [Validators.required, Validators.email]],
      gender: ['male', [Validators.required]],
      emergencyName: ['Mary Doe', [Validators.required]],
      emergencyRelation: ['Spouse', [Validators.required]],
      emergencyPhone: ['+1 (555) 987-6543', [Validators.required]]
    });
  }

  resetForm() {
    const user = this.authService.currentUser();
    this.profileForm.patchValue({
      fullName: user?.name || '',
      phone: '+1 (555) 345-6789',
      personalEmail: 'john.doe.personal@gmail.com',
      gender: 'male',
      emergencyName: 'Mary Doe',
      emergencyRelation: 'Spouse',
      emergencyPhone: '+1 (555) 987-6543'
    });
  }

  onSubmit() {
    if (this.profileForm.invalid) {
      return;
    }

    this.isLoading.set(true);

    // Simulate profile update API call
    setTimeout(() => {
      this.isLoading.set(false);
      
      // Update local storage / AuthService details if wanted, but for demo:
      const name = this.profileForm.value.fullName;
      const user = this.authService.currentUser();
      if (user) {
        this.authService.currentUser.set({
          ...user,
          name: name
        });
      }

      this.snackBar.open('Profile details updated successfully!', 'Dismiss', {
        duration: 3000,
        horizontalPosition: 'right',
        verticalPosition: 'top',
        panelClass: ['snackbar-success']
      });
    }, 1000);
  }
}

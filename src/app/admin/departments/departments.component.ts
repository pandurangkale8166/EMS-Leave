import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AdminService } from '../../core/services/admin.service';
import { Department } from '../../core/models/lms.models';

@Component({
  selector: 'app-departments',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatSnackBarModule],
  template: `
    <div class="departments animate-fade-in">
      
      <!-- Page Header -->
      <div class="d-flex align-items-center justify-content-between flex-wrap gap-3 mb-4">
        <div>
          <h1 class="m-0 fs-4 fw-bold text-dark">Departments</h1>
          <p class="text-muted fs-8 m-0">Create corporate departments, configure descriptions and assign managers</p>
        </div>
        
        <button (click)="toggleAddForm()" class="lms-btn lms-btn-primary fs-8 py-2">
          <span class="material-symbols-outlined fs-5">
            {{ isFormOpen() ? 'close' : 'add_box' }}
          </span>
          <span>{{ isFormOpen() ? 'Cancel' : 'New Department' }}</span>
        </button>
      </div>

      <!-- Add Department Form -->
      <div class="lms-card p-4 mb-4 animate-fade-in shadow-sm" *ngIf="isFormOpen()">
        <h4 class="fs-6 fw-bold mb-3 border-bottom pb-2">Add New Department</h4>
        <form [formGroup]="deptForm" (ngSubmit)="onSubmit()">
          <div class="row g-3">
            <div class="col-12 col-sm-6 col-md-4">
              <label class="form-label fs-8 fw-bold text-muted text-uppercase mb-1">Department Name</label>
              <input type="text" formControlName="name" class="form-control py-2 fs-7 border-light-subtle" placeholder="e.g. Marketing" />
            </div>
            
            <div class="col-12 col-sm-6 col-md-4">
              <label class="form-label fs-8 fw-bold text-muted text-uppercase mb-1">Department Manager / Head</label>
              <input type="text" formControlName="manager" class="form-control py-2 fs-7 border-light-subtle" placeholder="e.g. Alice Cooper" />
            </div>

            <div class="col-12 col-sm-6 col-md-4">
              <label class="form-label fs-8 fw-bold text-muted text-uppercase mb-1">Employees Count</label>
              <input type="number" formControlName="employeesCount" class="form-control py-2 fs-7 border-light-subtle" placeholder="Initial Count" />
            </div>

            <div class="col-12">
              <label class="form-label fs-8 fw-bold text-muted text-uppercase mb-1">Description</label>
              <textarea formControlName="description" rows="2" class="form-control fs-7 border-light-subtle" placeholder="What does this department focus on..."></textarea>
            </div>

            <div class="col-12 d-flex align-items-center justify-content-end gap-2 pt-2 border-top">
              <button type="submit" class="lms-btn lms-btn-primary px-4 fs-7 py-2" [disabled]="isLoading()">
                <span class="spinner-border spinner-border-sm me-2" role="status" *ngIf="isLoading()"></span>
                <span>Save Department</span>
              </button>
            </div>
          </div>
        </form>
      </div>

      <!-- Department Cards Grid -->
      <div class="row g-4">
        <div class="col-12 col-md-6 col-lg-4" *ngFor="let dept of departments()">
          <div class="lms-card hover-lift h-100 p-4 border-0 shadow-sm d-flex flex-column justify-content-between">
            <div>
              <div class="d-flex align-items-center justify-content-between border-bottom pb-2 mb-3">
                <h4 class="fw-bold fs-6 m-0 text-dark">{{ dept.name }}</h4>
                <span class="badge bg-primary-subtle text-primary fs-8 px-3 rounded-pill">{{ dept.employeesCount }} Employees</span>
              </div>
              <p class="text-muted fs-7 lh-sm mb-4">{{ dept.description }}</p>
            </div>
            
            <div class="d-flex align-items-center gap-2 p-2 bg-light border border-light-subtle rounded-3 mt-auto fs-8">
              <span class="material-symbols-outlined text-primary fs-5">account_circle</span>
              <div>
                <span class="text-muted d-block fs-9 text-uppercase">Manager / Head</span>
                <strong class="text-dark">{{ dept.manager }}</strong>
              </div>
            </div>
          </div>
        </div>
      </div>

    </div>
  `,
  styles: [`
    .form-control {
      &:focus {
        border-color: var(--primary-color) !important;
        box-shadow: none !important;
      }
    }
  `]
})
export class DepartmentsComponent implements OnInit {
  private adminService = inject(AdminService);
  private fb = inject(FormBuilder);
  private snackBar = inject(MatSnackBar);

  departments = signal<Department[]>([]);
  isFormOpen = signal<boolean>(false);
  isLoading = signal<boolean>(false);
  deptForm: FormGroup;

  constructor() {
    this.deptForm = this.fb.group({
      name: ['', [Validators.required]],
      manager: ['', [Validators.required]],
      employeesCount: [1, [Validators.required, Validators.min(1)]],
      description: ['', [Validators.required]]
    });
  }

  ngOnInit() {
    this.loadDepts();
  }

  private loadDepts() {
    this.adminService.getDepartments().subscribe(list => {
      this.departments.set(list);
    });
  }

  toggleAddForm() {
    this.isFormOpen.update(v => !v);
    this.deptForm.reset({
      employeesCount: 1
    });
  }

  onSubmit() {
    if (this.deptForm.invalid) {
      return;
    }

    this.isLoading.set(true);
    const form = this.deptForm.value;

    this.adminService.addDepartment(form).subscribe({
      next: () => {
        this.isLoading.set(false);
        this.isFormOpen.set(false);
        this.snackBar.open('New department created successfully!', 'Dismiss', {
          duration: 3000,
          horizontalPosition: 'right',
          verticalPosition: 'top',
          panelClass: ['snackbar-success']
        });
        this.loadDepts();
      }
    });
  }
}

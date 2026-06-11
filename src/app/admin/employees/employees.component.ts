import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AdminService } from '../../core/services/admin.service';
import { User } from '../../core/models/lms.models';

@Component({
  selector: 'app-employees',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, MatSnackBarModule],
  templateUrl: './employees.component.html',
  styleUrl: './employees.component.scss'
})
export class EmployeesComponent implements OnInit {
  private adminService = inject(AdminService);
  private fb = inject(FormBuilder);
  private snackBar = inject(MatSnackBar);

  employees = signal<User[]>([]);
  isFormOpen = signal<boolean>(false);
  isLoading = signal<boolean>(false);
  searchQuery = signal<string>('');
  empForm: FormGroup;

  constructor() {
    this.empForm = this.fb.group({
      name: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      designation: ['', [Validators.required]],
      department: ['Technology', [Validators.required]],
      role: ['employee', [Validators.required]]
    });
  }

  ngOnInit() {
    this.loadEmployees();
  }

  private loadEmployees() {
    this.adminService.getEmployees().subscribe(list => {
      this.employees.set(list);
    });
  }

  toggleAddForm() {
    this.isFormOpen.update(v => !v);
    this.empForm.reset({
      department: 'Technology',
      role: 'employee'
    });
  }

  filteredEmployees = computed(() => {
    const query = this.searchQuery().toLowerCase();
    return this.employees().filter(e => {
      return !query || 
        e.name.toLowerCase().includes(query) ||
        e.designation.toLowerCase().includes(query) ||
        e.department.toLowerCase().includes(query);
    });
  });

  onSubmit() {
    if (this.empForm.invalid) {
      return;
    }

    this.isLoading.set(true);

    const formVal = this.empForm.value;
    const request = {
      email: formVal.email,
      name: formVal.name,
      role: formVal.role,
      designation: formVal.designation,
      department: formVal.department,
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
      joinDate: new Date().toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' })
    };

    this.adminService.addEmployee(request).subscribe({
      next: () => {
        this.isLoading.set(false);
        this.isFormOpen.set(false);
        this.snackBar.open('New employee account created successfully!', 'Dismiss', {
          duration: 3000,
          horizontalPosition: 'right',
          verticalPosition: 'top',
          panelClass: ['snackbar-success']
        });
        this.loadEmployees();
      }
    });
  }

  onDelete(id: string) {
    if (confirm('Are you sure you want to delete this employee account? This action will permanently remove their leave balance and history record.')) {
      this.adminService.deleteEmployee(id).subscribe({
        next: () => {
          this.snackBar.open('Employee account deleted successfully.', 'Dismiss', {
            duration: 3000,
            horizontalPosition: 'right',
            verticalPosition: 'top',
            panelClass: ['snackbar-success']
          });
          this.loadEmployees();
        }
      });
    }
  }
}

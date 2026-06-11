import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialogModule } from '@angular/material/dialog';
import { AuthService } from '../../core/services/auth.service';
import { LeaveService } from '../../core/services/leave.service';
import { LeaveBalance } from '../../core/models/lms.models';

@Component({
  selector: 'app-apply-leave',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, MatSnackBarModule, MatDialogModule],
  templateUrl: './apply-leave.component.html',
  styleUrl: './apply-leave.component.scss'
})
export class ApplyLeaveComponent implements OnInit {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private leaveService = inject(LeaveService);
  private snackBar = inject(MatSnackBar);
  private router = inject(Router);

  leaveForm: FormGroup;
  submitted = signal<boolean>(false);
  isLoading = signal<boolean>(false);
  today = new Date().toISOString().split('T')[0];

  balances = signal<LeaveBalance[]>([]);
  requestedDays = signal<number>(0);
  uploadedFileName = signal<string>('');
  uploadedFileSize = signal<string>('');

  selectedLeaveRemaining = computed(() => {
    const lType = this.leaveForm.value.leaveType;
    const match = this.balances().find(b => b.leaveType === lType);
    return match ? match.remaining : 0;
  });

  showBalanceWarning = computed(() => {
    const typeSelected = !!this.leaveForm.value.leaveType;
    if (!typeSelected) return false;
    return this.requestedDays() > this.selectedLeaveRemaining();
  });

  constructor() {
    this.leaveForm = this.fb.group({
      leaveType: ['', [Validators.required]],
      fromDate: ['', [Validators.required]],
      toDate: ['', [Validators.required]],
      reason: ['', [Validators.required]]
    });
  }

  get f() {
    return this.leaveForm.controls;
  }

  ngOnInit() {
    this.loadBalances();
  }

  private loadBalances() {
    const user = this.authService.currentUser();
    if (!user) return;

    this.leaveService.getLeaveBalances(user.id).subscribe(b => {
      this.balances.set(b);
    });
  }

  onLeaveTypeChange() {
    this.calculateDays();
  }

  calculateDays() {
    const from = this.leaveForm.value.fromDate;
    const to = this.leaveForm.value.toDate;

    if (from && to) {
      const fromDate = new Date(from);
      const toDate = new Date(to);

      if (toDate >= fromDate) {
        // Calculate day difference inclusive
        const diffTime = Math.abs(toDate.getTime() - fromDate.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
        
        // Exclude weekends if you want, but for demo let's do direct days
        this.requestedDays.set(diffDays);
      } else {
        this.requestedDays.set(0);
      }
    } else {
      this.requestedDays.set(0);
    }
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.uploadedFileName.set(file.name);
      // Format file size
      const sizeKB = (file.size / 1024).toFixed(1);
      this.uploadedFileSize.set(`${sizeKB} KB`);
    }
  }

  removeFile(event: Event) {
    event.preventDefault();
    event.stopPropagation();
    this.uploadedFileName.set('');
    this.uploadedFileSize.set('');
  }

  onSubmit() {
    this.submitted.set(true);

    if (this.leaveForm.invalid || this.showBalanceWarning()) {
      return;
    }

    this.isLoading.set(true);
    const user = this.authService.currentUser();
    if (!user) return;

    const requestData = {
      employeeId: user.id,
      employeeName: user.name,
      employeeAvatar: user.avatar,
      leaveType: this.leaveForm.value.leaveType,
      fromDate: this.leaveForm.value.fromDate,
      toDate: this.leaveForm.value.toDate,
      days: this.requestedDays(),
      reason: this.leaveForm.value.reason,
      attachmentName: this.uploadedFileName() || undefined,
      attachmentSize: this.uploadedFileSize() || undefined
    };

    this.leaveService.applyLeave(requestData).subscribe({
      next: (req) => {
        this.isLoading.set(false);
        this.snackBar.open('Leave application submitted successfully!', 'Dismiss', {
          duration: 3000,
          horizontalPosition: 'right',
          verticalPosition: 'top',
          panelClass: ['snackbar-success']
        });
        
        // Wait and navigate back to dashboard
        this.router.navigate(['/employee/dashboard']);
      },
      error: (err) => {
        this.isLoading.set(false);
        this.snackBar.open(err.message || 'Failed to submit application', 'Close', {
          duration: 4000,
          horizontalPosition: 'right',
          verticalPosition: 'top',
          panelClass: ['snackbar-error']
        });
      }
    });
  }
}

import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { LeaveService } from '../../core/services/leave.service';
import { LeaveRequest } from '../../core/models/lms.models';

@Component({
  selector: 'app-approvals',
  standalone: true,
  imports: [CommonModule, FormsModule, MatSnackBarModule],
  template: `
    <div class="approvals-queue animate-fade-in">
      
      <!-- Page Header -->
      <div class="mb-4">
        <h1 class="m-0 fs-4 fw-bold text-dark">Leave Approvals</h1>
        <p class="text-muted fs-8 m-0">Review pending employee leave applications and manage approvals</p>
      </div>

      <!-- Queue Container -->
      <div class="row g-4">
        <!-- Main Approval Card Queue -->
        <div class="col-12 col-xl-8">
          
          <!-- Empty State -->
          <div class="lms-card p-5 text-center shadow border-0" *ngIf="pendingRequests().length === 0">
            <span class="material-symbols-outlined fs-1 text-success mb-3">verified</span>
            <h4 class="fw-bold text-dark m-0">Approval Queue Empty</h4>
            <p class="text-muted fs-8 mt-1">Excellent job! All employee leave requests have been processed.</p>
          </div>

          <!-- Cards List -->
          <div class="approval-cards d-flex flex-column gap-3">
            <div class="lms-card p-4 hover-lift shadow border-0" *ngFor="let req of pendingRequests()">
              
              <!-- Card Header -->
              <div class="d-flex align-items-center justify-content-between flex-wrap gap-2 border-bottom pb-3 mb-3">
                <div class="d-flex align-items-center gap-3">
                  <img [src]="req.employeeAvatar" alt="Avatar" class="employee-avatar rounded-circle border border-2" />
                  <div>
                    <h5 class="fw-bold fs-6 m-0 text-dark">{{ req.employeeName }}</h5>
                    <small class="text-muted fs-8">Employee ID: {{ req.employeeId }}</small>
                  </div>
                </div>
                <div>
                  <span class="lms-badge pending">
                    <span class="material-symbols-outlined fs-9">hourglass_empty</span>
                    Pending Review
                  </span>
                </div>
              </div>

              <!-- Card Body (Leave details) -->
              <div class="row g-3 fs-7 mb-4">
                <div class="col-6 col-sm-3">
                  <span class="text-muted d-block text-uppercase fs-9 fw-semibold letter-spacing-1">Leave Type</span>
                  <strong class="text-indigo mt-1 d-block">{{ req.leaveType }}</strong>
                </div>
                <div class="col-6 col-sm-3">
                  <span class="text-muted d-block text-uppercase fs-9 fw-semibold letter-spacing-1">Duration</span>
                  <strong class="text-dark mt-1 d-block">{{ req.days }} {{ req.days === 1 ? 'Day' : 'Days' }}</strong>
                </div>
                <div class="col-12 col-sm-6">
                  <span class="text-muted d-block text-uppercase fs-9 fw-semibold letter-spacing-1">Dates</span>
                  <strong class="text-dark mt-1 d-block">
                    {{ formatDate(req.fromDate) }} &mdash; {{ formatDate(req.toDate) }}
                  </strong>
                </div>
                <div class="col-12">
                  <span class="text-muted d-block text-uppercase fs-9 fw-semibold letter-spacing-1 mb-1">Reason for Application</span>
                  <div class="reason-quote p-3 rounded bg-light border border-light-subtle text-dark-emphasis italic">
                    "{{ req.reason }}"
                  </div>
                </div>
                <div class="col-12" *ngIf="req.attachmentName">
                  <span class="text-muted d-block text-uppercase fs-9 fw-semibold letter-spacing-1 mb-1">Attachment</span>
                  <div class="d-inline-flex align-items-center gap-2 p-2 border rounded-2 bg-light">
                    <span class="material-symbols-outlined text-primary fs-5">description</span>
                    <span class="fs-8 text-dark fw-semibold">{{ req.attachmentName }}</span>
                    <small class="text-muted fs-9">({{ req.attachmentSize }})</small>
                  </div>
                </div>
              </div>

              <!-- Rejection Comments Dialog inline toggle -->
              <div class="mb-3 p-3 bg-danger-subtle rounded border border-danger-subtle animate-fade-in" 
                   *ngIf="rejectingId() === req.id">
                <label class="form-label fs-8 fw-bold text-danger mb-2">REJECTION REASON / FEEDBACK REQUIRED</label>
                <textarea [(ngModel)]="rejectionComment" 
                          rows="2" 
                          class="form-control border-danger fs-8 p-2 mb-2" 
                          placeholder="Please explain why the leave is rejected..."></textarea>
                <div class="d-flex align-items-center justify-content-end gap-2">
                  <button (click)="cancelRejection()" class="btn btn-sm btn-light border fs-8">Cancel</button>
                  <button (click)="submitRejection(req.id)" class="btn btn-sm btn-danger fs-8" [disabled]="!rejectionComment.trim()">
                    Confirm Rejection
                  </button>
                </div>
              </div>

              <!-- Card Actions -->
              <div class="d-flex align-items-center justify-content-end gap-2" *ngIf="rejectingId() !== req.id">
                <button (click)="onRejectToggle(req.id)" class="lms-btn lms-btn-secondary text-danger py-2 border-danger-subtle fs-8">
                  <span class="material-symbols-outlined fs-5 text-danger">close</span> Reject Request
                </button>
                <button (click)="onApprove(req.id)" class="lms-btn lms-btn-primary bg-success border-success text-white py-2 fs-8">
                  <span class="material-symbols-outlined fs-5 text-white">check</span> Approve Leave
                </button>
              </div>

            </div>
          </div>

        </div>

        <!-- Sidebar Summary Stats -->
        <div class="col-12 col-xl-4">
          <div class="lms-card">
            <h4 class="fs-7 fw-bold mb-3 border-bottom pb-2">LEAVE METRICS</h4>
            <div class="d-flex flex-column gap-3 fs-8">
              <div class="d-flex justify-content-between">
                <span class="text-muted">Total Pending Requests:</span>
                <strong class="text-dark">{{ pendingRequests().length }} Requests</strong>
              </div>
              <div class="d-flex justify-content-between">
                <span class="text-muted">Avg Processing Time:</span>
                <strong class="text-dark">&lt; 4 Hours</strong>
              </div>
              <div class="d-flex justify-content-between">
                <span class="text-muted">Approvals Auto-Escalation:</span>
                <strong class="text-success">Enabled</strong>
              </div>
            </div>
          </div>
        </div>
      </div>

    </div>
  `,
  styles: [`
    .employee-avatar {
      width: 44px;
      height: 44px;
      object-fit: cover;
    }
    
    .reason-quote {
      font-size: 0.82rem;
      line-height: 1.4;
    }
    
    .italic {
      font-style: italic;
    }

    .form-control {
      &:focus {
        border-color: var(--danger-color) !important;
        box-shadow: none !important;
      }
    }
  `]
})
export class ApprovalsComponent implements OnInit {
  private leaveService = inject(LeaveService);
  private snackBar = inject(MatSnackBar);

  pendingRequests = signal<LeaveRequest[]>([]);
  rejectingId = signal<string | null>(null);
  rejectionComment = '';

  ngOnInit() {
    this.loadQueue();
  }

  private loadQueue() {
    this.leaveService.getLeaveRequests().subscribe(reqs => {
      const pending = reqs.filter(r => r.status === 'pending');
      this.pendingRequests.set(pending);
    });
  }

  onApprove(id: string) {
    this.leaveService.approveLeave(id).subscribe({
      next: (req) => {
        // Play subtle success chime or show feedback
        this.snackBar.open(`Leave application for ${req.employeeName} approved!`, 'Dismiss', {
          duration: 3000,
          horizontalPosition: 'right',
          verticalPosition: 'top',
          panelClass: ['snackbar-success']
        });
        
        // Try trigger confetti if loaded, wait - in Angular we can check
        try {
          const confetti = (window as any).confetti;
          if (confetti) {
            confetti({
              particleCount: 80,
              spread: 60,
              origin: { y: 0.6 },
              colors: ['#4F46E5', '#6366F1', '#22C55E']
            });
          }
        } catch(e) {}

        this.loadQueue();
      }
    });
  }

  onRejectToggle(id: string) {
    this.rejectingId.set(id);
    this.rejectionComment = '';
  }

  cancelRejection() {
    this.rejectingId.set(null);
    this.rejectionComment = '';
  }

  submitRejection(id: string) {
    if (!this.rejectionComment.trim()) return;

    this.leaveService.rejectLeave(id, this.rejectionComment).subscribe({
      next: (req) => {
        this.snackBar.open(`Leave application for ${req.employeeName} rejected.`, 'Dismiss', {
          duration: 3000,
          horizontalPosition: 'right',
          verticalPosition: 'top',
          panelClass: ['snackbar-error']
        });
        this.rejectingId.set(null);
        this.rejectionComment = '';
        this.loadQueue();
      }
    });
  }

  formatDate(dateStr: string): string {
    const options: Intl.DateTimeFormatOptions = { day: '2-digit', month: 'short', year: 'numeric' };
    return new Date(dateStr).toLocaleDateString('en-US', options);
  }
}

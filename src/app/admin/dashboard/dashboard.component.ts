import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AdminService } from '../../core/services/admin.service';
import { LeaveService } from '../../core/services/leave.service';
import { LeaveRequest, User } from '../../core/models/lms.models';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, MatSnackBarModule],
  template: `
    <div class="admin-dashboard animate-fade-in">
      
      <!-- Welcome Header -->
      <div class="welcome-section mb-4 p-4 rounded-4 d-flex align-items-center justify-content-between">
        <div>
          <h1 class="m-0 fs-3 fw-bold text-dark">Admin Panel</h1>
          <p class="text-muted m-0 mt-1">Hello, Administrator! Here's an overview of the organization's leave status today.</p>
        </div>
        <a routerLink="/admin/approvals" class="lms-btn lms-btn-primary position-relative d-none d-sm-inline-flex">
          <span class="material-symbols-outlined fs-5">rate_review</span>
          <span>Approval Queue</span>
          <span class="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger border border-2 border-white" 
                *ngIf="pendingCount() > 0">
            {{ pendingCount() }}
          </span>
        </a>
      </div>

      <!-- KPI Statistics Cards -->
      <div class="row g-4 mb-4">
        <div class="col-6 col-lg-3" *ngFor="let card of kpiCards()">
          <div class="lms-card hover-lift h-100 d-flex align-items-center p-3 gap-3">
            <div class="kpi-icon-box" [ngClass]="card.class">
              <span class="material-symbols-outlined">{{ card.icon }}</span>
            </div>
            <div>
              <span class="text-muted fs-8 fw-semibold d-block text-uppercase letter-spacing-1">{{ card.title }}</span>
              <h2 class="m-0 fs-2 fw-bold text-dark mt-1">{{ card.value }}</h2>
              <small class="fs-9 d-block mt-1" [ngClass]="card.trendClass">{{ card.trend }}</small>
            </div>
          </div>
        </div>
      </div>

      <!-- Charts & Tables Row -->
      <div class="row g-4 mb-4">
        <!-- SVG Interactive Attendance Trend Chart -->
        <div class="col-12 col-lg-7">
          <div class="lms-card h-100">
            <div class="d-flex justify-content-between align-items-center mb-3">
              <h4 class="fs-6 m-0 fw-bold">Department Leave Trends (May 2026)</h4>
              <div class="d-flex gap-3 fs-9 fw-semibold text-muted">
                <span class="d-flex align-items-center gap-1">
                  <span class="bullet bg-indigo"></span> Tech
                </span>
                <span class="d-flex align-items-center gap-1">
                  <span class="bullet bg-pink"></span> Design
                </span>
              </div>
            </div>

            <div class="svg-chart-container py-3">
              <svg viewBox="0 0 500 180" class="w-100 h-100">
                <defs>
                  <linearGradient id="gradTech" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="#4F46E5" stop-opacity="0.15"/>
                    <stop offset="100%" stop-color="#4F46E5" stop-opacity="0.0"/>
                  </linearGradient>
                  <linearGradient id="gradDesign" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="#EC4899" stop-opacity="0.15"/>
                    <stop offset="100%" stop-color="#EC4899" stop-opacity="0.0"/>
                  </linearGradient>
                </defs>

                <!-- Grid lines -->
                <line x1="30" y1="30" x2="480" y2="30" stroke="rgba(226, 232, 240, 0.5)" stroke-dasharray="4"/>
                <line x1="30" y1="75" x2="480" y2="75" stroke="rgba(226, 232, 240, 0.5)" stroke-dasharray="4"/>
                <line x1="30" y1="120" x2="480" y2="120" stroke="rgba(226, 232, 240, 0.5)" stroke-dasharray="4"/>
                <line x1="30" y1="150" x2="480" y2="150" stroke="rgba(226, 232, 240, 0.8)"/>

                <!-- Y Axis -->
                <text x="15" y="34" class="chart-label">15</text>
                <text x="15" y="79" class="chart-label">10</text>
                <text x="15" y="124" class="chart-label">5</text>
                <text x="15" y="154" class="chart-label">0</text>

                <!-- Curves Fill -->
                <path d="M 30,150 L 30,90 Q 120,40 210,105 T 390,55 L 480,120 L 480,150 Z" fill="url(#gradTech)"/>
                <path d="M 30,150 L 30,120 Q 120,95 210,130 T 390,80 L 480,140 L 480,150 Z" fill="url(#gradDesign)"/>

                <!-- Curve Lines -->
                <path d="M 30,90 Q 120,40 210,105 T 390,55 L 480,120" fill="none" stroke="#4F46E5" stroke-width="3" stroke-linecap="round"/>
                <path d="M 30,120 Q 120,95 210,130 T 390,80 L 480,140" fill="none" stroke="#EC4899" stroke-width="2.5" stroke-linecap="round"/>

                <!-- Data point markers -->
                <circle cx="210" cy="105" r="4" fill="#4F46E5" stroke="#FFFFFF" stroke-width="2"/>
                <circle cx="390" cy="55" r="5" fill="#4F46E5" stroke="#FFFFFF" stroke-width="2" class="pulse-point"/>

                <circle cx="210" cy="130" r="4" fill="#EC4899" stroke="#FFFFFF" stroke-width="2"/>
                <circle cx="390" cy="80" r="4" fill="#EC4899" stroke="#FFFFFF" stroke-width="2"/>

                <!-- X Axis Labels (Weeks of May) -->
                <text x="30" y="170" class="chart-label">Week 1</text>
                <text x="142" y="170" class="chart-label">Week 2</text>
                <text x="255" y="170" class="chart-label">Week 3</text>
                <text x="367" y="170" class="chart-label">Week 4</text>
                <text x="480" y="170" class="chart-label">Week 5</text>
              </svg>
            </div>
          </div>
        </div>

        <!-- Attendance Analytics Widget -->
        <div class="col-12 col-lg-5">
          <div class="lms-card h-100">
            <h4 class="fs-6 fw-bold mb-3 border-bottom pb-2">Active Employees Status</h4>
            
            <div class="d-flex flex-column gap-3 py-2">
              <div class="d-flex align-items-center justify-content-between">
                <span class="fs-7 text-dark fw-semibold">Present Today:</span>
                <span class="badge bg-success-subtle text-success fs-7 px-3">95 Employees</span>
              </div>
              <div class="progress-bar-container">
                <div class="progress-bar-fill bg-success" style="width: 85%"></div>
              </div>
              
              <div class="d-flex align-items-center justify-content-between mt-2">
                <span class="fs-7 text-dark fw-semibold">On Leave Today:</span>
                <span class="badge bg-indigo-subtle text-indigo fs-7 px-3">5 Employees</span>
              </div>
              <div class="progress-bar-container">
                <div class="progress-bar-fill bg-indigo" style="width: 5%"></div>
              </div>

              <div class="d-flex align-items-center justify-content-between mt-2">
                <span class="fs-7 text-dark fw-semibold">Pending Leave Approvals:</span>
                <span class="badge bg-warning-subtle text-warning-emphasis fs-7 px-3">{{ pendingCount() }} Requests</span>
              </div>
              <div class="progress-bar-container">
                <div class="progress-bar-fill bg-warning" [style.width.%]="pendingCount() * 10"></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Pending Approval Quick Queue Table -->
      <div class="lms-card p-0 overflow-hidden">
        <div class="d-flex justify-content-between align-items-center px-4 py-3 border-bottom">
          <h4 class="fs-6 m-0 fw-bold">Recent Pending Approvals</h4>
          <a routerLink="/admin/approvals" class="lms-btn lms-btn-secondary fs-8 py-1.5 px-3">View Queue</a>
        </div>

        <div class="table-responsive">
          <table class="table align-middle border-0 m-0 text-nowrap">
            <thead>
              <tr class="bg-light">
                <th class="border-0 py-3 ps-4 fs-8 text-muted">EMPLOYEE</th>
                <th class="border-0 py-3 fs-8 text-muted">LEAVE TYPE</th>
                <th class="border-0 py-3 fs-8 text-muted">FROM DATE</th>
                <th class="border-0 py-3 fs-8 text-muted">TO DATE</th>
                <th class="border-0 py-3 fs-8 text-muted">DAYS</th>
                <th class="border-0 py-3 fs-8 text-muted text-center pe-4">QUICK ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              
              <tr *ngIf="pendingRequests().length === 0">
                <td colspan="6" class="text-center text-muted py-5">
                  <span class="material-symbols-outlined fs-2 d-block mb-1">thumb_up_off</span>
                  <span>Perfect! No pending leave requests to approve.</span>
                </td>
              </tr>

              <tr *ngFor="let req of pendingRequests()" class="hover-row">
                <!-- Employee Info -->
                <td class="py-3 ps-4">
                  <div class="d-flex align-items-center gap-2">
                    <img [src]="req.employeeAvatar" alt="Avatar" class="avatar-sm rounded-circle border" />
                    <div>
                      <span class="d-block fw-bold fs-7 text-dark">{{ req.employeeName }}</span>
                      <small class="text-muted fs-9">ID: {{ req.employeeId }}</small>
                    </div>
                  </div>
                </td>
                
                <!-- Leave details -->
                <td class="py-3 fw-bold fs-7 text-indigo">{{ req.leaveType }}</td>
                
                <!-- Dates -->
                <td class="py-3 fs-7 text-muted">{{ formatDate(req.fromDate) }}</td>
                <td class="py-3 fs-7 text-muted">{{ formatDate(req.toDate) }}</td>
                
                <!-- Duration -->
                <td class="py-3 fs-7 fw-bold text-dark">{{ req.days }} {{ req.days === 1 ? 'day' : 'days' }}</td>
                
                <!-- Quick actions -->
                <td class="py-3 pe-4 text-center">
                  <div class="d-inline-flex gap-2">
                    <button (click)="onApprove(req.id)" class="btn btn-sm btn-outline-success d-flex align-items-center gap-1 fs-8 py-1.5 px-3 rounded-2">
                      <span class="material-symbols-outlined fs-6">check</span> Approve
                    </button>
                    <button [routerLink]="['/admin/approvals']" class="btn btn-sm btn-outline-danger d-flex align-items-center gap-1 fs-8 py-1.5 px-3 rounded-2">
                      <span class="material-symbols-outlined fs-6">close</span> Reject
                    </button>
                  </div>
                </td>
              </tr>

            </tbody>
          </table>
        </div>
      </div>

    </div>
  `,
  styles: [`
    .welcome-section {
      background: linear-gradient(135deg, rgba(79, 70, 229, 0.05) 0%, rgba(99, 102, 241, 0.05) 100%);
      border: 1px solid var(--card-border);
    }
    
    .kpi-icon-box {
      width: 44px;
      height: 44px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      
      &.employees {
        background-color: rgba(79, 70, 229, 0.12);
        color: var(--primary-color);
      }
      &.pending {
        background-color: rgba(249, 115, 22, 0.12);
        color: var(--pending-color);
      }
      &.attendance {
        background-color: rgba(34, 197, 94, 0.12);
        color: var(--success-color);
      }
      &.leaves {
        background-color: rgba(239, 68, 68, 0.12);
        color: var(--danger-color);
      }
    }
    
    // Progress
    .progress-bar-container {
      width: 100%;
      height: 6px;
      background-color: rgba(226, 232, 240, 0.8);
      .dark-theme & {
        background-color: rgba(31, 41, 55, 0.8);
      }
      border-radius: 4px;
      overflow: hidden;
    }
    
    .progress-bar-fill {
      height: 100%;
      border-radius: 4px;
      transition: width 0.8s ease-in-out;
    }

    .bg-indigo { background-color: var(--primary-color); }
    .text-indigo { color: var(--primary-color); }
    
    // SVG chart
    .svg-chart-container {
      height: 200px;
      
      .chart-label {
        fill: var(--text-muted);
        font-size: 11px;
        font-family: inherit;
        font-weight: 500;
      }
    }
    
    .bullet {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      display: inline-block;
      &.bg-indigo { background-color: var(--primary-color); }
      &.bg-pink { background-color: #EC4899; }
    }
    
    .pulse-point {
      animation: pulse-soft 2s infinite ease-in-out;
    }
    
    .avatar-sm {
      width: 32px;
      height: 32px;
      object-fit: cover;
    }
    
    .hover-row {
      transition: background-color 0.2s;
      &:hover {
        background-color: rgba(79, 70, 229, 0.015);
      }
    }
  `]
})
export class AdminDashboardComponent implements OnInit {
  private adminService = inject(AdminService);
  private leaveService = inject(LeaveService);
  private snackBar = inject(MatSnackBar);

  employeesCount = signal<number>(0);
  pendingRequests = signal<LeaveRequest[]>([]);
  pendingCount = computed(() => this.pendingRequests().length);

  kpiCards = computed(() => {
    return [
      { title: 'Total Employees', value: this.employeesCount(), trend: '+12 this month', trendClass: 'text-success', icon: 'groups', class: 'employees' },
      { title: 'Pending Approvals', value: this.pendingCount(), trend: 'Requires attention', trendClass: 'text-warning', icon: 'pending_actions', class: 'pending' },
      { title: 'Today\'s Attendance', value: '95%', trend: '8% higher than last week', trendClass: 'text-success', icon: 'fact_check', class: 'attendance' },
      { title: 'Leaves Taken (This Month)', value: 32, trend: '-2% from last month', trendClass: 'text-muted', icon: 'work_off', class: 'leaves' }
    ];
  });

  ngOnInit() {
    this.loadAdminStats();
  }

  private loadAdminStats() {
    this.adminService.getEmployees().subscribe(list => {
      this.employeesCount.set(list.length);
    });

    this.leaveService.getLeaveRequests().subscribe(reqs => {
      const pending = reqs.filter(r => r.status === 'pending');
      this.pendingRequests.set(pending);
    });
  }

  onApprove(id: string) {
    this.leaveService.approveLeave(id).subscribe({
      next: (req) => {
        this.snackBar.open(`Request for ${req.employeeName} approved successfully!`, 'Dismiss', {
          duration: 3000,
          horizontalPosition: 'right',
          verticalPosition: 'top',
          panelClass: ['snackbar-success']
        });
        this.loadAdminStats();
      }
    });
  }

  formatDate(dateStr: string): string {
    const options: Intl.DateTimeFormatOptions = { day: '2-digit', month: 'short', year: 'numeric' };
    return new Date(dateStr).toLocaleDateString('en-US', options);
  }
}

import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { LeaveService } from '../../core/services/leave.service';
import { LeaveRequest, LeaveBalance, Holiday } from '../../core/models/lms.models';

@Component({
  selector: 'app-employee-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent implements OnInit {
  private authService = inject(AuthService);
  private leaveService = inject(LeaveService);

  user = computed(() => this.authService.currentUser());
  balances = signal<LeaveBalance[]>([]);
  recentRequests = signal<LeaveRequest[]>([]);
  upcomingHolidays = signal<Holiday[]>([]);

  // Compute metrics dynamically from persistent signals
  kpiCards = computed(() => {
    const list = this.leaveService.leaveRequests().filter(r => r.employeeId === this.user()?.id);
    const pending = list.filter(r => r.status === 'pending').reduce((sum, r) => sum + r.days, 0);
    const approved = list.filter(r => r.status === 'approved').reduce((sum, r) => sum + r.days, 0);
    const userBalances = this.balances();
    const remaining = userBalances.reduce((sum, b) => sum + b.remaining, 0);
    const allotted = userBalances.reduce((sum, b) => sum + b.allotted, 0);

    return [
      { title: 'Total Leaves', value: allotted, subtitle: 'Allotted this year', icon: 'auto_awesome_motion', class: 'total' },
      { title: 'Remaining Leaves', value: remaining, subtitle: 'Available balance', icon: 'check_circle', class: 'remaining' },
      { title: 'Pending Requests', value: pending, subtitle: 'Awaiting HR approval', icon: 'hourglass_empty', class: 'pending' },
      { title: 'Approved Leaves', value: approved, subtitle: 'Taken this year', icon: 'verified_user', class: 'approved' }
    ];
  });

  ngOnInit() {
    this.loadDashboardData();
  }

  private loadDashboardData() {
    const userId = this.user()?.id;
    if (!userId) return;

    // Load leave balances
    this.leaveService.getLeaveBalances(userId).subscribe(b => {
      this.balances.set(b);
    });

    // Load recent request list (take top 4)
    this.leaveService.getEmployeeRequests(userId).subscribe(r => {
      this.recentRequests.set(r.slice(0, 4));
    });

    // Load next 3 holidays
    this.leaveService.getHolidays().subscribe(h => {
      const today = new Date().toISOString().split('T')[0];
      const futureHols = h.filter(hol => hol.date >= today).slice(0, 3);
      this.upcomingHolidays.set(futureHols);
    });
  }

  getLeaveTypeClass(type: string): string {
    switch (type) {
      case 'Casual Leave': return 'p-casual';
      case 'Sick Leave': return 'p-sick';
      case 'Annual Leave': return 'p-annual';
      default: return 'p-comp';
    }
  }

  getLeaveBadgeClass(remaining: number): string {
    return remaining > 2 ? 'approved' : 'rejected';
  }

  formatDate(dateStr: string): string {
    const options: Intl.DateTimeFormatOptions = { day: '2-digit', month: 'short', year: 'numeric' };
    return new Date(dateStr).toLocaleDateString('en-US', options);
  }
}

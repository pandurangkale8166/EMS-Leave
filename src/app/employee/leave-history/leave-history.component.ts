import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AuthService } from '../../core/services/auth.service';
import { LeaveService } from '../../core/services/leave.service';
import { LeaveRequest } from '../../core/models/lms.models';

@Component({
  selector: 'app-leave-history',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, MatSnackBarModule],
  templateUrl: './leave-history.component.html',
  styleUrl: './leave-history.component.scss'
})
export class LeaveHistoryComponent implements OnInit {
  private authService = inject(AuthService);
  private leaveService = inject(LeaveService);
  private snackBar = inject(MatSnackBar);

  requests = signal<LeaveRequest[]>([]);

  // Filtering States
  searchQuery = signal<string>('');
  selectedType = signal<string>('All');
  selectedStatus = signal<string>('All');
  selectedYear = signal<string>('All');

  // Pagination
  currentPage = signal<number>(1);
  pageSize = 5;

  filteredRequests = computed(() => {
    const q = this.searchQuery().toLowerCase();
    const t = this.selectedType();
    const s = this.selectedStatus();
    const y = this.selectedYear();

    return this.requests().filter(req => {
      // Search text filter
      const matchesSearch = !q ||
        req.reason.toLowerCase().includes(q) ||
        (req.adminComment && req.adminComment.toLowerCase().includes(q));

      // Type filter
      const matchesType = t === 'All' || req.leaveType === t;

      // Status filter
      const matchesStatus = s === 'All' || req.status === s;

      // Year filter
      const matchesYear = y === 'All' || req.fromDate.startsWith(y);

      return matchesSearch && matchesType && matchesStatus && matchesYear;
    });
  });

  totalPages = computed(() => {
    return Math.ceil(this.filteredRequests().length / this.pageSize) || 1;
  });

  startIndex = computed(() => {
    return (this.currentPage() - 1) * this.pageSize;
  });

  endIndex = computed(() => {
    return Math.min(this.startIndex() + this.pageSize, this.filteredRequests().length);
  });

  paginatedRequests = computed(() => {
    return this.filteredRequests().slice(this.startIndex(), this.endIndex());
  });

  ngOnInit() {
    this.loadHistory();
  }

  private loadHistory() {
    const user = this.authService.currentUser();
    if (!user) return;

    this.leaveService.getEmployeeRequests(user.id).subscribe(r => {
      this.requests.set(r);
    });
  }

  changePage(page: number) {
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage.set(page);
    }
  }

  getLeaveTypeClass(type: string): string {
    switch (type) {
      case 'Casual Leave': return 'b-casual';
      case 'Sick Leave': return 'b-sick';
      case 'Annual Leave': return 'b-annual';
      default: return 'b-comp';
    }
  }

  formatDate(dateStr: string): string {
    const options: Intl.DateTimeFormatOptions = { day: '2-digit', month: 'short', year: 'numeric' };
    return new Date(dateStr).toLocaleDateString('en-US', options);
  }

  exportData(format: string) {
    this.snackBar.open(`Exporting ${this.filteredRequests().length} leave entries as ${format}...`, 'Dismiss', {
      duration: 2500,
      horizontalPosition: 'right',
      verticalPosition: 'top'
    });

    // Simulate file download delay
    setTimeout(() => {
      const element = document.createElement('a');
      const file = new Blob(['Leave Type,From Date,To Date,Days,Applied On,Status,Reason\n' +
        this.filteredRequests().map(r => `"${r.leaveType}","${r.fromDate}","${r.toDate}",${r.days},"${r.appliedOn}","${r.status}","${r.reason}"`).join('\n')],
        { type: 'text/csv' });
      element.href = URL.createObjectURL(file);
      element.download = `LMS_Leave_History_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);

      this.snackBar.open(`Downloaded LMS_Leave_History.csv successfully!`, 'OK', {
        duration: 3000,
        horizontalPosition: 'right',
        verticalPosition: 'top',
        panelClass: ['snackbar-success']
      });
    }, 1200);
  }
}

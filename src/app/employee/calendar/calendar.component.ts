import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';
import { LeaveService } from '../../core/services/leave.service';
import { LeaveRequest, Holiday } from '../../core/models/lms.models';

interface CalendarDay {
  date: Date;
  dateString: string;
  dayNumber: number;
  isCurrentMonth: boolean;
  isToday: boolean;
  holiday?: Holiday;
  leaves: LeaveRequest[];
}

@Component({
  selector: 'app-calendar',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="calendar-view animate-fade-in">
      
      <!-- Page Header -->
      <div class="d-flex align-items-center justify-content-between flex-wrap gap-3 mb-4">
        <div>
          <h1 class="m-0 fs-4 fw-bold text-dark">Calendar</h1>
          <p class="text-muted fs-8 m-0">Visualize corporate public holidays and team leave schedules</p>
        </div>
        
        <!-- Month Selector Navs -->
        <div class="d-flex align-items-center gap-2 bg-white border border-light-subtle rounded-3 p-1">
          <button (click)="navigateMonth(-1)" class="btn btn-sm btn-light border-0 d-flex align-items-center justify-content-center p-1.5 rounded">
            <span class="material-symbols-outlined fs-5">chevron_left</span>
          </button>
          <span class="fs-7 fw-bold px-3 text-dark text-nowrap" style="min-width: 130px; text-align: center;">
            {{ activeMonthName() }} {{ activeYear() }}
          </span>
          <button (click)="navigateMonth(1)" class="btn btn-sm btn-light border-0 d-flex align-items-center justify-content-center p-1.5 rounded">
            <span class="material-symbols-outlined fs-5">chevron_right</span>
          </button>
        </div>
      </div>

      <div class="row g-4">
        <!-- Calendar Grid Column -->
        <div class="col-12 col-xl-9">
          <div class="card lms-card p-3 shadow border-0">
            <!-- Week Days Header -->
            <div class="calendar-week-header d-grid text-center fw-bold text-muted fs-8 py-2 border-bottom">
              <span>SUN</span>
              <span>MON</span>
              <span>TUE</span>
              <span>WED</span>
              <span>THU</span>
              <span>FRI</span>
              <span>SAT</span>
            </div>

            <!-- Days Grid -->
            <div class="calendar-days-grid d-grid mt-2">
              <div *ngFor="let day of calendarDays()" 
                   class="calendar-day-box p-2 border rounded-2 d-flex flex-column justify-content-between"
                   [class.not-month]="!day.isCurrentMonth"
                   [class.is-today]="day.isToday"
                   [class.has-holiday]="!!day.holiday">
                
                <!-- Day Number & Holiday indicator -->
                <div class="d-flex align-items-center justify-content-between">
                  <span class="day-number fw-bold" 
                        [class.text-muted]="!day.isCurrentMonth"
                        [class.bg-primary]="day.isToday"
                        [class.text-white]="day.isToday">
                    {{ day.dayNumber }}
                  </span>
                  <span *ngIf="day.holiday" 
                        class="holiday-dot" 
                        [title]="day.holiday.name"
                        [style.background-color]="'#F59E0B'">
                  </span>
                </div>

                <!-- Holiday Banner text -->
                <div *ngIf="day.holiday" class="holiday-banner fs-9 fw-bold p-1 rounded mt-1 text-truncate" [title]="day.holiday.name">
                  🎉 {{ day.holiday.name }}
                </div>

                <!-- Leaves Indicator Bars -->
                <div class="day-leaves-container d-flex flex-column gap-1 mt-2">
                  <div *ngFor="let leave of day.leaves" 
                       class="leave-bar fs-9 fw-semibold px-1.5 py-0.5 rounded text-truncate"
                       [ngClass]="getLeaveTypeClass(leave.leaveType)"
                       [title]="leave.employeeName + ': ' + leave.leaveType + ' (' + leave.reason + ')'">
                    👤 {{ leave.employeeName }} ({{ getLeaveTypeAbbr(leave.leaveType) }})
                  </div>
                </div>

              </div>
            </div>
          </div>
        </div>

        <!-- Sidebar Summary Column -->
        <div class="col-12 col-xl-3">
          <div class="d-flex flex-column gap-4">
            
            <!-- Calendar Legend -->
            <div class="lms-card">
              <h4 class="fs-7 fw-bold mb-3 border-bottom pb-2">LEGEND</h4>
              <div class="d-flex flex-column gap-2 fs-8 fw-semibold">
                <div class="d-flex align-items-center gap-2">
                  <span class="legend-color-box l-casual"></span>
                  <span>Casual Leave</span>
                </div>
                <div class="d-flex align-items-center gap-2">
                  <span class="legend-color-box l-sick"></span>
                  <span>Sick Leave</span>
                </div>
                <div class="d-flex align-items-center gap-2">
                  <span class="legend-color-box l-annual"></span>
                  <span>Annual Leave</span>
                </div>
                <div class="d-flex align-items-center gap-2">
                  <span class="legend-color-box l-comp"></span>
                  <span>Comp Off</span>
                </div>
                <div class="d-flex align-items-center gap-2">
                  <span class="legend-color-box bg-warning"></span>
                  <span>Public Holiday</span>
                </div>
              </div>
            </div>

            <!-- Holidays list in selected month -->
            <div class="lms-card">
              <h4 class="fs-7 fw-bold mb-3 border-bottom pb-2">MONTHLY HOLIDAYS</h4>
              <div class="text-muted fs-8 py-3 text-center" *ngIf="monthlyHolidays().length === 0">
                No public holidays in this month.
              </div>
              <div class="holiday-mini-list d-flex flex-column gap-2">
                <div *ngFor="let hol of monthlyHolidays()" class="p-2 border rounded d-flex align-items-center justify-content-between bg-light">
                  <div>
                    <h6 class="m-0 fw-bold fs-8 text-dark">{{ hol.name }}</h6>
                    <small class="text-muted fs-9">{{ formatDate(hol.date) }}</small>
                  </div>
                  <span class="badge bg-warning-subtle text-warning-emphasis fs-9">Holiday</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>

    </div>
  `,
  styles: [`
    // Calendar layout styling
    .calendar-week-header {
      grid-template-columns: repeat(7, 1fr);
      span {
        font-size: 0.75rem;
        letter-spacing: 0.05em;
      }
    }
    
    .calendar-days-grid {
      grid-template-columns: repeat(7, 1fr);
      gap: 8px;
    }
    
    .calendar-day-box {
      min-height: 105px;
      background: var(--card-bg);
      border-color: var(--card-border) !important;
      transition: all 0.2s ease;
      
      &:hover {
        border-color: var(--primary-color) !important;
        transform: scale(1.015);
      }
      
      &.not-month {
        background-color: rgba(241, 245, 249, 0.5);
        .dark-theme & {
          background-color: rgba(17, 24, 39, 0.3);
        }
        opacity: 0.6;
      }
      
      &.is-today {
        border-color: var(--primary-color) !important;
        background-color: rgba(79, 70, 229, 0.02);
      }
      
      &.has-holiday {
        border-color: rgba(245, 158, 11, 0.4) !important;
        background-color: rgba(245, 158, 11, 0.02);
      }
    }
    
    .day-number {
      color: var(--text-dark);
      width: 24px;
      height: 24px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 0.8rem;
    }
    
    .holiday-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
    }
    
    .holiday-banner {
      background-color: rgba(245, 158, 11, 0.12);
      color: #D97706;
      border: 1px solid rgba(245, 158, 11, 0.2);
    }
    
    // Leave Indicator bars in calendar boxes
    .leave-bar {
      font-size: 0.68rem !important;
      color: white;
      border: none;
      
      &.c-casual { background-color: var(--secondary-color); color: white; }
      &.c-sick { background-color: var(--danger-color); color: white; }
      &.c-annual { background-color: var(--primary-color); color: white; }
      &.c-comp { background-color: var(--info-color); color: white; }
    }
    
    // Legend indicators
    .legend-color-box {
      width: 12px;
      height: 12px;
      border-radius: 4px;
      display: inline-block;
      
      &.l-casual { background-color: var(--secondary-color); }
      &.l-sick { background-color: var(--danger-color); }
      &.l-annual { background-color: var(--primary-color); }
      &.l-comp { background-color: var(--info-color); }
    }
  `]
})
export class CalendarComponent implements OnInit {
  private leaveService = inject(LeaveService);
  private authService = inject(AuthService);

  activeDate = signal<Date>(new Date(2026, 4, 1)); // Default starting May 2026 for demo consistency

  activeMonth = computed(() => this.activeDate().getMonth());
  activeYear = computed(() => this.activeDate().getFullYear());

  activeMonthName = computed(() => {
    return this.activeDate().toLocaleString('default', { month: 'long' });
  });

  allHolidays = signal<Holiday[]>([]);
  allLeaveRequests = signal<LeaveRequest[]>([]);

  // Holidays inside active month
  monthlyHolidays = computed(() => {
    const monthStr = String(this.activeMonth() + 1).padStart(2, '0');
    const prefix = `${this.activeYear()}-${monthStr}`;
    return this.allHolidays().filter(h => h.date.startsWith(prefix));
  });

  // Calculate calendar grid days
  calendarDays = computed<CalendarDay[]>(() => {
    const year = this.activeYear();
    const month = this.activeMonth();

    // First day of active month
    const firstDay = new Date(year, month, 1);
    // Day of the week (0 = Sun, 6 = Sat)
    const startWeekDay = firstDay.getDay();

    // Total days in active month
    const totalDays = new Date(year, month + 1, 0).getDate();

    // Days to buffer from previous month
    const prevMonthDays = new Date(year, month, 0).getDate();

    const days: CalendarDay[] = [];

    // 1. Padding days from previous month
    for (let i = startWeekDay - 1; i >= 0; i--) {
      const prevDate = new Date(year, month - 1, prevMonthDays - i);
      days.push(this.createCalendarDay(prevDate, false));
    }

    // 2. Active month days
    for (let i = 1; i <= totalDays; i++) {
      const activeDate = new Date(year, month, i);
      days.push(this.createCalendarDay(activeDate, true));
    }

    // 3. Padding days from next month to complete 6-row grid (42 days)
    const remainingDays = 42 - days.length;
    for (let i = 1; i <= remainingDays; i++) {
      const nextDate = new Date(year, month + 1, i);
      days.push(this.createCalendarDay(nextDate, false));
    }

    return days;
  });

  ngOnInit() {
    this.loadData();
  }

  private loadData() {
    this.leaveService.getHolidays().subscribe(h => {
      this.allHolidays.set(h);
    });

    // Load approved leave requests
    this.leaveService.getLeaveRequests().subscribe(reqs => {
      // Only show approved requests on global team calendar
      const approved = reqs.filter(r => r.status === 'approved');
      this.allLeaveRequests.set(approved);
    });
  }

  private createCalendarDay(date: Date, isCurrentMonth: boolean): CalendarDay {
    const dateString = date.toISOString().split('T')[0];
    const todayStr = new Date().toISOString().split('T')[0];

    // Find if date matches holiday
    const holiday = this.allHolidays().find(h => h.date === dateString);

    // Find approved leave requests active on this date range
    const activeLeaves = this.allLeaveRequests().filter(req => {
      return dateString >= req.fromDate && dateString <= req.toDate;
    });

    return {
      date,
      dateString,
      dayNumber: date.getDate(),
      isCurrentMonth,
      isToday: dateString === todayStr,
      holiday,
      leaves: activeLeaves
    };
  }

  navigateMonth(direction: number) {
    const cur = this.activeDate();
    const newDate = new Date(cur.getFullYear(), cur.getMonth() + direction, 1);
    this.activeDate.set(newDate);
  }

  getLeaveTypeClass(type: string): string {
    switch (type) {
      case 'Casual Leave': return 'c-casual';
      case 'Sick Leave': return 'c-sick';
      case 'Annual Leave': return 'c-annual';
      default: return 'c-comp';
    }
  }

  getLeaveTypeAbbr(type: string): string {
    switch (type) {
      case 'Casual Leave': return 'CL';
      case 'Sick Leave': return 'SL';
      case 'Annual Leave': return 'AL';
      default: return 'CO';
    }
  }

  formatDate(dateStr: string): string {
    const options: Intl.DateTimeFormatOptions = { day: '2-digit', month: 'short' };
    return new Date(dateStr).toLocaleDateString('en-US', options);
  }
}

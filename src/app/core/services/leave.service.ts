import { Injectable, signal, computed } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { delay, tap } from 'rxjs/operators';
import { LeaveRequest, LeaveBalance, Holiday, NotificationItem, User } from '../models/lms.models';

@Injectable({
  providedIn: 'root'
})
export class LeaveService {
  // Signals for state management
  leaveRequests = signal<LeaveRequest[]>([]);
  leaveBalances = signal<Record<string, LeaveBalance[]>>({});
  notifications = signal<NotificationItem[]>([]);

  private readonly REQUESTS_KEY = 'lms_leave_requests';
  private readonly BALANCES_KEY = 'lms_leave_balances';
  private readonly NOTIFICATIONS_KEY = 'lms_notifications';

  private mockHolidays: Holiday[] = [
    { date: '2026-01-01', name: 'New Year\'s Day', type: 'Public Holiday' },
    { date: '2026-01-26', name: 'Republic Day', type: 'Public Holiday' },
    { date: '2026-03-06', name: 'Holi Festival', type: 'Public Holiday' },
    { date: '2026-04-03', name: 'Good Friday', type: 'Public Holiday' },
    { date: '2026-05-01', name: 'Labour Day', type: 'Public Holiday' },
    { date: '2026-08-15', name: 'Independence Day', type: 'Public Holiday' },
    { date: '2026-10-02', name: 'Gandhi Jayanti', type: 'Public Holiday' },
    { date: '2026-11-09', name: 'Diwali Festival', type: 'Public Holiday' },
    { date: '2026-12-25', name: 'Christmas Day', type: 'Public Holiday' }
  ];

  constructor() {
    this.initMockData();
  }

  private initMockData() {
    // Load or generate initial leave requests
    const storedReqs = localStorage.getItem(this.REQUESTS_KEY);
    if (storedReqs) {
      this.leaveRequests.set(JSON.parse(storedReqs));
    } else {
      const initialReqs: LeaveRequest[] = [
        {
          id: 'LR001',
          employeeId: 'EMP001',
          employeeName: 'John Doe',
          employeeAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
          leaveType: 'Annual Leave',
          fromDate: '2026-05-20',
          toDate: '2026-05-24',
          days: 5,
          reason: 'Family vacation to visit hill station.',
          status: 'pending',
          appliedOn: '2026-05-18'
        },
        {
          id: 'LR002',
          employeeId: 'EMP001',
          employeeName: 'John Doe',
          employeeAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
          leaveType: 'Sick Leave',
          fromDate: '2026-04-12',
          toDate: '2026-04-13',
          days: 2,
          reason: 'Medical checkup and dental extraction.',
          status: 'approved',
          appliedOn: '2026-04-10'
        },
        {
          id: 'LR003',
          employeeId: 'EMP002',
          employeeName: 'Sarah Smith',
          employeeAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
          leaveType: 'Casual Leave',
          fromDate: '2026-05-05',
          toDate: '2026-05-06',
          days: 2,
          reason: 'Personal home utility work.',
          status: 'approved',
          appliedOn: '2026-05-02'
        },
        {
          id: 'LR004',
          employeeId: 'EMP003',
          employeeName: 'Michael Brown',
          employeeAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
          leaveType: 'Comp Off',
          fromDate: '2026-04-05',
          toDate: '2026-04-05',
          days: 1,
          reason: 'Weekend release deployment support.',
          status: 'rejected',
          appliedOn: '2026-04-02',
          adminComment: 'Comp off balance expired. Please apply under casual leave.'
        }
      ];
      this.leaveRequests.set(initialReqs);
      localStorage.setItem(this.REQUESTS_KEY, JSON.stringify(initialReqs));
    }

    // Load or generate initial leave balances
    const storedBalances = localStorage.getItem(this.BALANCES_KEY);
    if (storedBalances) {
      this.leaveBalances.set(JSON.parse(storedBalances));
    } else {
      const initialBalances: Record<string, LeaveBalance[]> = {
        'EMP001': [
          { leaveType: 'Casual Leave', allotted: 6, used: 2, remaining: 4 },
          { leaveType: 'Sick Leave', allotted: 6, used: 1, remaining: 5 },
          { leaveType: 'Annual Leave', allotted: 12, used: 5, remaining: 7 },
          { leaveType: 'Comp Off', allotted: 6, used: 0, remaining: 6 }
        ],
        'EMP002': [
          { leaveType: 'Casual Leave', allotted: 6, used: 3, remaining: 3 },
          { leaveType: 'Sick Leave', allotted: 6, used: 2, remaining: 4 },
          { leaveType: 'Annual Leave', allotted: 12, used: 8, remaining: 4 },
          { leaveType: 'Comp Off', allotted: 6, used: 2, remaining: 4 }
        ],
        'EMP003': [
          { leaveType: 'Casual Leave', allotted: 6, used: 1, remaining: 5 },
          { leaveType: 'Sick Leave', allotted: 6, used: 0, remaining: 6 },
          { leaveType: 'Annual Leave', allotted: 12, used: 4, remaining: 8 },
          { leaveType: 'Comp Off', allotted: 6, used: 1, remaining: 5 }
        ]
      };
      this.leaveBalances.set(initialBalances);
      localStorage.setItem(this.BALANCES_KEY, JSON.stringify(initialBalances));
    }

    // Load notifications
    const storedNotifs = localStorage.getItem(this.NOTIFICATIONS_KEY);
    if (storedNotifs) {
      this.notifications.set(JSON.parse(storedNotifs));
    } else {
      const initialNotifs: NotificationItem[] = [
        {
          id: 'N001',
          title: 'Leave Approved',
          message: 'Your Sick Leave application for 12 Apr 2026 was approved.',
          time: '2 days ago',
          read: false,
          type: 'success'
        },
        {
          id: 'N002',
          title: 'Comp Off Rejected',
          message: 'Your Comp Off leave on 05 Apr was rejected. Read comment for details.',
          time: '5 days ago',
          read: true,
          type: 'error'
        }
      ];
      this.notifications.set(initialNotifs);
      localStorage.setItem(this.NOTIFICATIONS_KEY, JSON.stringify(initialNotifs));
    }
  }

  private saveToStorage() {
    localStorage.setItem(this.REQUESTS_KEY, JSON.stringify(this.leaveRequests()));
    localStorage.setItem(this.BALANCES_KEY, JSON.stringify(this.leaveBalances()));
    localStorage.setItem(this.NOTIFICATIONS_KEY, JSON.stringify(this.notifications()));
  }

  // REST API simulated CRUDs
  getLeaveRequests(): Observable<LeaveRequest[]> {
    return of(this.leaveRequests()).pipe(delay(600));
  }

  getEmployeeRequests(employeeId: string): Observable<LeaveRequest[]> {
    const list = this.leaveRequests().filter(r => r.employeeId === employeeId);
    return of(list).pipe(delay(500));
  }

  getLeaveBalances(employeeId: string): Observable<LeaveBalance[]> {
    const balances = this.leaveBalances()[employeeId] || [
      { leaveType: 'Casual Leave', allotted: 6, used: 0, remaining: 6 },
      { leaveType: 'Sick Leave', allotted: 6, used: 0, remaining: 6 },
      { leaveType: 'Annual Leave', allotted: 12, used: 0, remaining: 12 },
      { leaveType: 'Comp Off', allotted: 6, used: 0, remaining: 6 }
    ];
    return of(balances).pipe(delay(400));
  }

  getHolidays(): Observable<Holiday[]> {
    return of(this.mockHolidays);
  }

  getNotifications(): Observable<NotificationItem[]> {
    return of(this.notifications());
  }

  applyLeave(req: Omit<LeaveRequest, 'id' | 'status' | 'appliedOn'>): Observable<LeaveRequest> {
    const newRequest: LeaveRequest = {
      ...req,
      id: 'LR' + Math.floor(Math.random() * 100000),
      status: 'pending',
      appliedOn: new Date().toISOString().split('T')[0]
    };

    return of(newRequest).pipe(
      delay(800),
      tap(r => {
        // Update requests
        this.leaveRequests.update(prev => [r, ...prev]);

        // Add admin notification
        this.notifications.update(prev => [
          {
            id: 'N' + Math.floor(Math.random() * 100000),
            title: 'New Leave Application',
            message: `${r.employeeName} applied for ${r.leaveType} (${r.days} days).`,
            time: 'Just now',
            read: false,
            type: 'info'
          },
          ...prev
        ]);

        this.saveToStorage();
      })
    );
  }

  approveLeave(requestId: string): Observable<LeaveRequest> {
    const requests = this.leaveRequests();
    const index = requests.findIndex(r => r.id === requestId);

    if (index === -1) {
      return throwError(() => new Error('Leave request not found.'));
    }

    const targetRequest = { ...requests[index], status: 'approved' as const };

    return of(targetRequest).pipe(
      delay(700),
      tap(updatedReq => {
        // Update requests list
        this.leaveRequests.update(prev => prev.map(r => r.id === requestId ? updatedReq : r));

        // Deduct from employee leave balance
        const empId = updatedReq.employeeId;
        const lType = updatedReq.leaveType;
        const days = updatedReq.days;

        this.leaveBalances.update(prev => {
          const empBalances = prev[empId] ? [...prev[empId]] : [];
          const balIdx = empBalances.findIndex(b => b.leaveType === lType);
          if (balIdx !== -1) {
            const b = empBalances[balIdx];
            const newUsed = b.used + days;
            empBalances[balIdx] = {
              ...b,
              used: newUsed,
              remaining: Math.max(0, b.allotted - newUsed)
            };
          }
          return { ...prev, [empId]: empBalances };
        });

        // Add employee notification
        this.notifications.update(prev => [
          {
            id: 'N' + Math.floor(Math.random() * 100000),
            title: 'Leave Approved!',
            message: `Your request for ${updatedReq.leaveType} (${updatedReq.fromDate} to ${updatedReq.toDate}) has been approved.`,
            time: 'Just now',
            read: false,
            type: 'success'
          },
          ...prev
        ]);

        this.saveToStorage();
      })
    );
  }

  rejectLeave(requestId: string, adminComment: string): Observable<LeaveRequest> {
    const requests = this.leaveRequests();
    const index = requests.findIndex(r => r.id === requestId);

    if (index === -1) {
      return throwError(() => new Error('Leave request not found.'));
    }

    const targetRequest = { ...requests[index], status: 'rejected' as const, adminComment };

    return of(targetRequest).pipe(
      delay(700),
      tap(updatedReq => {
        // Update requests
        this.leaveRequests.update(prev => prev.map(r => r.id === requestId ? updatedReq : r));

        // Add employee notification
        this.notifications.update(prev => [
          {
            id: 'N' + Math.floor(Math.random() * 100000),
            title: 'Leave Rejected',
            message: `Your request for ${updatedReq.leaveType} has been rejected. Reason: ${adminComment}`,
            time: 'Just now',
            read: false,
            type: 'error'
          },
          ...prev
        ]);

        this.saveToStorage();
      })
    );
  }

  markAllNotificationsAsRead() {
    this.notifications.update(prev => prev.map(n => ({ ...n, read: true })));
    this.saveToStorage();
  }
}

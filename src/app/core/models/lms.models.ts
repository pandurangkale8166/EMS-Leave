export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'employee';
  designation: string;
  department: string;
  avatar: string;
  joinDate: string;
}

export interface LeaveRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  employeeAvatar?: string;
  leaveType: 'Annual Leave' | 'Casual Leave' | 'Sick Leave' | 'Comp Off';
  fromDate: string;
  toDate: string;
  days: number;
  reason: string;
  status: 'approved' | 'pending' | 'rejected';
  appliedOn: string;
  attachmentName?: string;
  attachmentSize?: string;
  adminComment?: string;
}

export interface LeaveBalance {
  leaveType: 'Annual Leave' | 'Casual Leave' | 'Sick Leave' | 'Comp Off';
  allotted: number;
  used: number;
  remaining: number;
}

export interface Department {
  id: string;
  name: string;
  manager: string;
  employeesCount: number;
  description: string;
}

export interface Holiday {
  date: string;
  name: string;
  type: 'Public Holiday' | 'Restricted Holiday';
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  type: 'info' | 'success' | 'warning' | 'error';
}

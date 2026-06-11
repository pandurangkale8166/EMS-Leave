import { Injectable, signal } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { delay, tap } from 'rxjs/operators';
import { User, Department } from '../models/lms.models';
import { LeaveService } from './leave.service';

@Injectable({
  providedIn: 'root'
})
export class AdminService {
  employees = signal<User[]>([]);
  departments = signal<Department[]>([]);

  private readonly EMPLOYEES_KEY = 'lms_employees';
  private readonly DEPARTMENTS_KEY = 'lms_departments';

  constructor(private leaveService: LeaveService) {
    this.initMockData();
  }

  private initMockData() {
    // Load employees
    const storedEmployees = localStorage.getItem(this.EMPLOYEES_KEY);
    if (storedEmployees) {
      this.employees.set(JSON.parse(storedEmployees));
    } else {
      const initialEmployees: User[] = [
        {
          id: 'EMP001',
          email: 'employee@lms.com',
          name: 'John Doe',
          role: 'employee',
          designation: 'Senior Frontend Developer',
          department: 'Technology',
          avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
          joinDate: '12 Jan 2022'
        },
        {
          id: 'EMP002',
          email: 'sarah.smith@lms.com',
          name: 'Sarah Smith',
          role: 'employee',
          designation: 'UX Designer',
          department: 'Design',
          avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
          joinDate: '15 Mar 2023'
        },
        {
          id: 'EMP003',
          email: 'michael.brown@lms.com',
          name: 'Michael Brown',
          role: 'employee',
          designation: 'QA Lead',
          department: 'Technology',
          avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
          joinDate: '01 Jun 2021'
        },
        {
          id: 'ADM001',
          email: 'admin@lms.com',
          name: 'Admin User',
          role: 'admin',
          designation: 'HR Manager',
          department: 'Human Resources',
          avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
          joinDate: '01 Jun 2020'
        }
      ];
      this.employees.set(initialEmployees);
      localStorage.setItem(this.EMPLOYEES_KEY, JSON.stringify(initialEmployees));
    }

    // Load departments
    const storedDepts = localStorage.getItem(this.DEPARTMENTS_KEY);
    if (storedDepts) {
      this.departments.set(JSON.parse(storedDepts));
    } else {
      const initialDepts: Department[] = [
        {
          id: 'D01',
          name: 'Technology',
          manager: 'Michael Brown',
          employeesCount: 15,
          description: 'Responsible for software development, IT, and systems administration.'
        },
        {
          id: 'D02',
          name: 'Design',
          manager: 'Sarah Smith',
          employeesCount: 5,
          description: 'Focuses on user interface, graphic assets, product design, and UX research.'
        },
        {
          id: 'D03',
          name: 'Human Resources',
          manager: 'Admin User',
          employeesCount: 3,
          description: 'Manages recruitment, performance, payroll, policy, and employee relations.'
        }
      ];
      this.departments.set(initialDepts);
      localStorage.setItem(this.DEPARTMENTS_KEY, JSON.stringify(initialDepts));
    }
  }

  private saveToStorage() {
    localStorage.setItem(this.EMPLOYEES_KEY, JSON.stringify(this.employees()));
    localStorage.setItem(this.DEPARTMENTS_KEY, JSON.stringify(this.departments()));
  }

  getEmployees(): Observable<User[]> {
    return of(this.employees()).pipe(delay(500));
  }

  getDepartments(): Observable<Department[]> {
    return of(this.departments()).pipe(delay(400));
  }

  addEmployee(emp: Omit<User, 'id'>): Observable<User> {
    const newEmp: User = {
      ...emp,
      id: 'EMP' + String(Math.floor(Math.random() * 900) + 100)
    };

    return of(newEmp).pipe(
      delay(700),
      tap(e => {
        // Update state
        this.employees.update(prev => [...prev, e]);
        this.saveToStorage();

        // Initialize default leave balances in LeaveService
        const defaultBalances = [
          { leaveType: 'Casual Leave' as const, allotted: 6, used: 0, remaining: 6 },
          { leaveType: 'Sick Leave' as const, allotted: 6, used: 0, remaining: 6 },
          { leaveType: 'Annual Leave' as const, allotted: 12, used: 0, remaining: 12 },
          { leaveType: 'Comp Off' as const, allotted: 6, used: 0, remaining: 6 }
        ];

        this.leaveService.leaveBalances.update(prev => {
          return { ...prev, [e.id]: defaultBalances };
        });
        localStorage.setItem('lms_leave_balances', JSON.stringify(this.leaveService.leaveBalances()));
      })
    );
  }

  updateEmployee(id: string, emp: Partial<User>): Observable<User> {
    const employeesList = this.employees();
    const index = employeesList.findIndex(e => e.id === id);

    if (index === -1) {
      return throwError(() => new Error('Employee not found.'));
    }

    const updatedEmp = { ...employeesList[index], ...emp };

    return of(updatedEmp).pipe(
      delay(600),
      tap(e => {
        this.employees.update(prev => prev.map(item => item.id === id ? e : item));
        this.saveToStorage();
      })
    );
  }

  deleteEmployee(id: string): Observable<string> {
    return of(id).pipe(
      delay(600),
      tap(() => {
        this.employees.update(prev => prev.filter(e => e.id !== id));
        this.saveToStorage();
      })
    );
  }

  // Department CRUDs
  addDepartment(dept: Omit<Department, 'id'>): Observable<Department> {
    const newDept: Department = {
      ...dept,
      id: 'D0' + (this.departments().length + 1)
    };
    return of(newDept).pipe(
      delay(500),
      tap(d => {
        this.departments.update(prev => [...prev, d]);
        this.saveToStorage();
      })
    );
  }

  updateDepartment(id: string, dept: Partial<Department>): Observable<Department> {
    const list = this.departments();
    const idx = list.findIndex(d => d.id === id);
    if (idx === -1) return throwError(() => new Error('Department not found.'));
    const updatedDept = { ...list[idx], ...dept };
    return of(updatedDept).pipe(
      delay(500),
      tap(d => {
        this.departments.update(prev => prev.map(x => x.id === id ? d : x));
        this.saveToStorage();
      })
    );
  }
}

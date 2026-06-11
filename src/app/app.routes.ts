import { Routes } from '@angular/router';
import { AuthLayoutComponent } from './layouts/auth-layout/auth-layout.component';
import { MainLayoutComponent } from './layouts/main-layout/main-layout.component';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';

export const routes: Routes = [
  // Auth Layout Routes
  {
    path: 'auth',
    component: AuthLayoutComponent,
    children: [
      {
        path: 'login',
        loadComponent: () => import('./auth/login/login.component').then(c => c.LoginComponent)
      },
      {
        path: 'forgot-password',
        loadComponent: () => import('./auth/forgot-password/forgot-password.component').then(c => c.ForgotPasswordComponent)
      },
      {
        path: 'reset-password',
        loadComponent: () => import('./auth/reset-password/reset-password.component').then(c => c.ResetPasswordComponent)
      },
      {
        path: '',
        redirectTo: 'login',
        pathMatch: 'full'
      }
    ]
  },

  // Main Dashboard Shell (Protected by authGuard)
  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [authGuard],
    children: [
      // Employee Dashboard Views
      {
        path: 'employee/dashboard',
        loadComponent: () => import('./employee/dashboard/dashboard.component').then(c => c.DashboardComponent)
      },
      {
        path: 'employee/apply-leave',
        loadComponent: () => import('./employee/apply-leave/apply-leave.component').then(c => c.ApplyLeaveComponent)
      },
      {
        path: 'employee/leave-history',
        loadComponent: () => import('./employee/leave-history/leave-history.component').then(c => c.LeaveHistoryComponent)
      },
      {
        path: 'employee/calendar',
        loadComponent: () => import('./employee/calendar/calendar.component').then(c => c.CalendarComponent)
      },
      {
        path: 'employee/profile',
        loadComponent: () => import('./employee/profile/profile.component').then(c => c.ProfileComponent)
      },
      {
        path: 'employee/settings',
        loadComponent: () => import('./employee/settings/settings.component').then(c => c.SettingsComponent)
      },

      // Admin Management Views (Protected by roleGuard as well)
      {
        path: 'admin/dashboard',
        loadComponent: () => import('./admin/dashboard/dashboard.component').then(c => c.AdminDashboardComponent),
        canActivate: [roleGuard]
      },
      {
        path: 'admin/approvals',
        loadComponent: () => import('./admin/approvals/approvals.component').then(c => c.ApprovalsComponent),
        canActivate: [roleGuard]
      },
      {
        path: 'admin/employees',
        loadComponent: () => import('./admin/employees/employees.component').then(c => c.EmployeesComponent),
        canActivate: [roleGuard]
      },
      {
        path: 'admin/departments',
        loadComponent: () => import('./admin/departments/departments.component').then(c => c.DepartmentsComponent),
        canActivate: [roleGuard]
      },
      {
        path: 'admin/reports',
        loadComponent: () => import('./admin/reports/reports.component').then(c => c.ReportsComponent),
        canActivate: [roleGuard]
      },

      // Fallbacks
      {
        path: '',
        redirectTo: 'employee/dashboard',
        pathMatch: 'full'
      }
    ]
  },

  // Catch all unmatched routes
  {
    path: '**',
    redirectTo: ''
  }
];

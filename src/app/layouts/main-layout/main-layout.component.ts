import { Component, inject, signal, computed } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatBadgeModule } from '@angular/material/badge';
import { AuthService } from '../../core/services/auth.service';
import { LeaveService } from '../../core/services/leave.service';

interface NavItem {
  label: string;
  route: string;
  icon: string;
  roles: ('admin' | 'employee')[];
}

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    CommonModule,
    MatMenuModule,
    MatTooltipModule,
    MatBadgeModule
  ],
  templateUrl: './main-layout.component.html',
  styleUrl: './main-layout.component.scss'
})
export class MainLayoutComponent {
  private authService = inject(AuthService);
  private leaveService = inject(LeaveService);
  private router = inject(Router);

  isSidebarCollapsed = signal<boolean>(false);
  isMobileDrawerOpen = signal<boolean>(false);
  isDarkMode = computed(() => this.authService.darkTheme());
  user = computed(() => this.authService.currentUser());
  notifications = computed(() => this.leaveService.notifications());
  unreadNotificationCount = computed(() => this.leaveService.notifications().filter(n => !n.read).length);

  navItems: NavItem[] = [
    { label: 'Dashboard', route: '/employee/dashboard', icon: 'dashboard', roles: ['employee'] },
    { label: 'Admin Dashboard', route: '/admin/dashboard', icon: 'space_dashboard', roles: ['admin'] },
    { label: 'Apply Leave', route: '/employee/apply-leave', icon: 'add_circle', roles: ['employee'] },
    { label: 'Leave History', route: '/employee/leave-history', icon: 'history', roles: ['employee'] },
    { label: 'Leave Approvals', route: '/admin/approvals', icon: 'rate_review', roles: ['admin'] },
    { label: 'Calendar', route: '/employee/calendar', icon: 'calendar_month', roles: ['employee', 'admin'] },
    { label: 'Employees', route: '/admin/employees', icon: 'group', roles: ['admin'] },
    { label: 'Departments', route: '/admin/departments', icon: 'domain', roles: ['admin'] },
    { label: 'Reports', route: '/admin/reports', icon: 'analytics', roles: ['admin'] },
    { label: 'My Profile', route: '/employee/profile', icon: 'person', roles: ['employee'] },
    { label: 'Settings', route: '/employee/settings', icon: 'settings', roles: ['employee', 'admin'] }
  ];

  toggleSidebar() {
    this.isSidebarCollapsed.update(val => !val);
  }

  toggleMobileDrawer() {
    this.isMobileDrawerOpen.update(val => !val);
  }

  toggleDarkMode() {
    this.authService.toggleDarkTheme();
  }

  hasRole(allowedRoles: ('admin' | 'employee')[]): boolean {
    const role = this.user()?.role;
    return role ? allowedRoles.includes(role) : false;
  }

  markNotificationsRead() {
    this.leaveService.markAllNotificationsAsRead();
  }

  getNotifCircleClass(notif: any): string {
    const title = notif.title?.toLowerCase() || '';
    if (title.includes('approved')) {
      return 'notif-approved';
    } else if (title.includes('rejected')) {
      return 'notif-rejected';
    } else if (title.includes('pending') || title.includes('new leave') || title.includes('applied')) {
      return 'notif-pending';
    } else if (title.includes('holiday')) {
      return 'notif-holiday';
    } else {
      return 'notif-default';
    }
  }

  getNotifIcon(notif: any): string {
    const title = notif.title?.toLowerCase() || '';
    if (title.includes('approved')) {
      return 'description';
    } else if (title.includes('rejected')) {
      return 'error';
    } else if (title.includes('pending') || title.includes('new leave') || title.includes('applied')) {
      return 'schedule';
    } else if (title.includes('holiday')) {
      return 'event';
    } else {
      return 'person';
    }
  }

  onLogout() {
    this.authService.logout();
  }
}

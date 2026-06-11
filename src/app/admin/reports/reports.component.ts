import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AdminService } from '../../core/services/admin.service';
import { LeaveService } from '../../core/services/leave.service';
import { LeaveRequest, User } from '../../core/models/lms.models';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule, MatSnackBarModule],
  template: `
    <div class="reports-analytics animate-fade-in">
      
      <!-- Page Header -->
      <div class="d-flex align-items-center justify-content-between flex-wrap gap-3 mb-4">
        <div>
          <h1 class="m-0 fs-4 fw-bold text-dark">Reports & Analytics</h1>
          <p class="text-muted fs-8 m-0">Generate monthly leave summaries, view ratios, and export corporate records</p>
        </div>
        <div class="d-flex align-items-center gap-2">
          <button (click)="exportReport('PDF')" class="lms-btn lms-btn-secondary fs-8 py-2">
            <span class="material-symbols-outlined fs-5">picture_as_pdf</span> Export PDF
          </button>
          <button (click)="exportReport('Excel')" class="lms-btn lms-btn-primary fs-8 py-2">
            <span class="material-symbols-outlined fs-5">download</span> Export Excel
          </button>
        </div>
      </div>

      <!-- Overview Cards & Pie Visualizer -->
      <div class="row g-4 mb-4">
        <!-- SVG Interactive Pie Segment Chart -->
        <div class="col-12 col-lg-5">
          <div class="lms-card h-100">
            <h4 class="fs-6 fw-bold mb-4">Leave Distribution Ratio</h4>
            
            <div class="d-flex align-items-center justify-content-center gap-4 flex-wrap">
              <!-- Custom Arc SVG Pie Chart -->
              <div class="pie-svg-container" style="width: 140px; height: 140px;">
                <svg viewBox="0 0 36 36" class="w-100 h-100">
                  <!-- Grey Background circle -->
                  <circle cx="18" cy="18" r="15.915" fill="none" stroke="#E2E8F0" stroke-width="4"/>
                  
                  <!-- Segment 1: Annual Leave (45%) (Blue Accent) -->
                  <circle cx="18" cy="18" r="15.915" fill="none" stroke="#4F46E5" stroke-width="4.2" 
                          stroke-dasharray="45 55" stroke-dashoffset="25" />
                  
                  <!-- Segment 2: Casual Leave (35%) (Purple Accent) -->
                  <circle cx="18" cy="18" r="15.915" fill="none" stroke="#6366F1" stroke-width="4.2" 
                          stroke-dasharray="35 65" stroke-dashoffset="80" />
                  
                  <!-- Segment 3: Sick Leave (20%) (Red Accent) -->
                  <circle cx="18" cy="18" r="15.915" fill="none" stroke="#EF4444" stroke-width="4.2" 
                          stroke-dasharray="20 80" stroke-dashoffset="15" />
                </svg>
              </div>

              <!-- Legend labels -->
              <div class="d-flex flex-column gap-2 fs-8 fw-semibold">
                <div class="d-flex align-items-center gap-2">
                  <span class="legend-dot bg-indigo"></span>
                  <div>
                    <span class="text-dark d-block">Annual Leave</span>
                    <small class="text-muted">45% (40 Requests)</small>
                  </div>
                </div>
                <div class="d-flex align-items-center gap-2">
                  <span class="legend-dot bg-purple"></span>
                  <div>
                    <span class="text-dark d-block">Casual Leave</span>
                    <small class="text-muted">35% (32 Requests)</small>
                  </div>
                </div>
                <div class="d-flex align-items-center gap-2">
                  <span class="legend-dot bg-red"></span>
                  <div>
                    <span class="text-dark d-block">Sick Leave</span>
                    <small class="text-muted">20% (18 Requests)</small>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Custom SVG Bar Analytics -->
        <div class="col-12 col-lg-7">
          <div class="lms-card h-100">
            <h4 class="fs-6 fw-bold mb-3">Absence Rate (Last 5 Months)</h4>
            
            <div class="svg-bar-chart py-2">
              <svg viewBox="0 0 450 140" class="w-100 h-100">
                <!-- Grid Lines -->
                <line x1="30" y1="20" x2="430" y2="20" stroke="rgba(226, 232, 240, 0.4)" stroke-dasharray="4"/>
                <line x1="30" y1="60" x2="430" y2="60" stroke="rgba(226, 232, 240, 0.4)" stroke-dasharray="4"/>
                <line x1="30" y1="100" x2="430" y2="100" stroke="rgba(226, 232, 240, 0.6)"/>

                <!-- Labels -->
                <text x="12" y="24" class="chart-label">12%</text>
                <text x="15" y="64" class="chart-label">6%</text>
                <text x="15" y="104" class="chart-label">0%</text>

                <!-- Bars (January to May) -->
                <!-- Jan (4%) -->
                <rect x="65" y="75" width="22" height="25" rx="4" fill="#4F46E5" class="bar-anim"/>
                <text x="63" y="120" class="chart-label">Jan</text>

                <!-- Feb (8%) -->
                <rect x="145" y="47" width="22" height="53" rx="4" fill="#4F46E5" class="bar-anim"/>
                <text x="143" y="120" class="chart-label">Feb</text>

                <!-- Mar (5%) -->
                <rect x="225" y="67" width="22" height="33" rx="4" fill="#6366F1" class="bar-anim"/>
                <text x="223" y="120" class="chart-label">Mar</text>

                <!-- Apr (10%) -->
                <rect x="305" y="34" width="22" height="66" rx="4" fill="#4F46E5" class="bar-anim"/>
                <text x="303" y="120" class="chart-label">Apr</text>

                <!-- May (7%) -->
                <rect x="385" y="54" width="22" height="46" rx="4" fill="#6366F1" class="bar-anim"/>
                <text x="383" y="120" class="chart-label">May</text>
              </svg>
            </div>
          </div>
        </div>
      </div>

      <!-- Employee Analytics breakdown Table -->
      <div class="lms-card p-0 overflow-hidden">
        <div class="px-4 py-3 border-bottom bg-light">
          <h4 class="fs-6 fw-bold m-0">Employee Absences Summary</h4>
        </div>
        
        <div class="table-responsive">
          <table class="table align-middle border-0 m-0 text-nowrap">
            <thead>
              <tr class="bg-light">
                <th class="border-0 py-3 ps-4 fs-8 text-muted">EMPLOYEE NAME</th>
                <th class="border-0 py-3 fs-8 text-muted">DEPARTMENT</th>
                <th class="border-0 py-3 fs-8 text-muted">CASUAL USED</th>
                <th class="border-0 py-3 fs-8 text-muted">SICK USED</th>
                <th class="border-0 py-3 fs-8 text-muted">ANNUAL USED</th>
                <th class="border-0 py-3 fs-8 text-muted pe-4">TOTAL ABSENCES</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let row of mockAnalyticsList()" class="hover-row">
                <td class="py-3 ps-4 fw-bold fs-7 text-dark">{{ row.name }}</td>
                <td class="py-3 fs-7 text-muted">{{ row.dept }}</td>
                <td class="py-3 fs-7 fw-semibold text-dark">{{ row.casual }}</td>
                <td class="py-3 fs-7 fw-semibold text-dark">{{ row.sick }}</td>
                <td class="py-3 fs-7 fw-semibold text-dark">{{ row.annual }}</td>
                <td class="py-3 pe-4 text-dark fw-bold fs-6">
                  <span class="badge bg-indigo-subtle text-indigo fs-7 px-3 py-1.5 rounded">
                    {{ row.casual + row.sick + row.annual }} Days
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

    </div>
  `,
  styles: [`
    // CSS Legend dots
    .legend-dot {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      display: inline-block;
      &.bg-indigo { background-color: var(--primary-color); }
      &.bg-purple { background-color: var(--secondary-color); }
      &.bg-red { background-color: var(--danger-color); }
    }
    
    // Bar styling
    .svg-bar-chart {
      height: 160px;
      
      .chart-label {
        fill: var(--text-muted);
        font-size: 11px;
        font-family: inherit;
        font-weight: 550;
      }
    }
    
    .bar-anim {
      transition: height 0.6s ease;
      &:hover {
        fill: var(--primary-hover);
        opacity: 0.9;
        cursor: pointer;
      }
    }
    
    .text-indigo { color: var(--primary-color); }
    .bg-indigo-subtle { background-color: rgba(79, 70, 229, 0.08); }
    
    .hover-row {
      transition: background-color 0.2s;
      &:hover {
        background-color: rgba(79, 70, 229, 0.015);
      }
    }
  `]
})
export class ReportsComponent implements OnInit {
  private snackBar = inject(MatSnackBar);

  mockAnalyticsList = signal<any[]>([]);

  ngOnInit() {
    this.loadAnalytics();
  }

  private loadAnalytics() {
    this.mockAnalyticsList.set([
      { name: 'John Doe', dept: 'Technology', casual: 2, sick: 1, annual: 5 },
      { name: 'Sarah Smith', dept: 'Design', casual: 3, sick: 2, annual: 8 },
      { name: 'Michael Brown', dept: 'Technology', casual: 1, sick: 0, annual: 4 },
      { name: 'Alice Cooper', dept: 'Marketing', casual: 4, sick: 1, annual: 2 }
    ]);
  }

  exportReport(format: string) {
    this.snackBar.open(`Generating global corporate leave reports as ${format}...`, 'Dismiss', {
      horizontalPosition: 'right',
      verticalPosition: 'top',
      duration: 2500
    });

    setTimeout(() => {
      // Simulate file download trigger
      const element = document.createElement('a');
      const file = new Blob(['Employee Name,Department,Casual Leave Used,Sick Leave Used,Annual Leave Used,Total Absences\n' + 
        this.mockAnalyticsList().map(r => `"${r.name}","${r.dept}",${r.casual},${r.sick},${r.annual},${r.casual + r.sick + r.annual}`).join('\n')], 
        { type: 'text/csv' });
      element.href = URL.createObjectURL(file);
      element.download = `LMS_Leave_Reports_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);

      this.snackBar.open(`Corporate Report downloaded successfully as CSV!`, 'OK', {
        horizontalPosition: 'right',
        verticalPosition: 'top',
        duration: 3000,
        panelClass: ['snackbar-success']
      });
    }, 1200);
  }
}

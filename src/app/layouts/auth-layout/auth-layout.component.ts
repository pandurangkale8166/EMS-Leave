import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-auth-layout',
  standalone: true,
  imports: [RouterOutlet],
  template: `
    <div class="auth-wrapper d-flex align-items-center justify-content-center">
      <!-- Decorative background floating circles -->
      <div class="glow-sphere sphere-1"></div>
      <div class="glow-sphere sphere-2"></div>
      
      <div class="container d-flex align-items-center justify-content-center min-vh-100 py-5">
        <div class="w-100" style="max-width: 450px;">
          <router-outlet></router-outlet>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-wrapper {
      min-height: 100vh;
      background-color: #F1F5F9;
      position: relative;
      overflow: hidden;
      
      .dark-theme & {
        background-color: #030712;
      }
    }
    
    .glow-sphere {
      position: absolute;
      border-radius: 50%;
      filter: blur(120px);
      z-index: 1;
      opacity: 0.35;
      
      .dark-theme & {
        opacity: 0.15;
      }
      
      &.sphere-1 {
        width: 400px;
        height: 400px;
        background: radial-gradient(circle, #4F46E5 0%, #6366F1 100%);
        top: -100px;
        left: -100px;
      }
      
      &.sphere-2 {
        width: 500px;
        height: 500px;
        background: radial-gradient(circle, #F43F5E 0%, #D946EF 100%);
        bottom: -150px;
        right: -100px;
      }
    }
  `]
})
export class AuthLayoutComponent {}

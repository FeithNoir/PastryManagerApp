import { Component, inject } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink],
  template: `
    <header class="bg-white border-b border-gray-200 h-16 flex items-center justify-between px-6 sticky top-0 z-10">
      <div class="flex items-center gap-3">
        <div class="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold">
          P
        </div>
        <h1 class="text-xl font-semibold text-gray-800 tracking-tight">Pastry Manager</h1>
      </div>
      
      <div class="flex items-center gap-4">
        @if (authService.currentUser()) {
          <span class="text-sm text-gray-600">Welcome, <span class="font-medium text-gray-900">{{ authService.currentUser() }}</span></span>
          <button 
            (click)="authService.logout()" 
            class="text-sm text-red-600 hover:text-red-700 font-medium px-3 py-1.5 rounded-md hover:bg-red-50 transition-colors">
            Logout
          </button>
        }
      </div>
    </header>
  `
})
export class HeaderComponent {
  authService = inject(AuthService);
}
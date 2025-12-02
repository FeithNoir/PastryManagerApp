import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HeaderComponent } from './shared/header/header.component';
import { SidebarComponent } from './shared/sidebar/sidebar.component';
import { FooterComponent } from './shared/footer/footer.component';
import { AuthService } from './services/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, HeaderComponent, SidebarComponent, FooterComponent],
  template: `
    <div class="min-h-screen flex flex-col bg-gray-50">
      <app-header />
      <div class="flex flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-12 gap-6">
        @if (authService.isAuthenticated()) {
          <app-sidebar class="hidden md:block" />
        }
        <main class="flex-1 w-full">
          <router-outlet></router-outlet>
        </main>
      </div>
      <app-footer />
    </div>
  `
})
export class AppComponent {
  authService = inject(AuthService);
}
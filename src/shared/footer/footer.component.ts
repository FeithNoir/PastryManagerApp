import { Component } from '@angular/core';

@Component({
  selector: 'app-footer',
  standalone: true,
  template: `
    <footer class="bg-white border-t border-gray-200 py-6">
      <div class="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-4">
        <div class="text-sm text-gray-500">
          &copy; {{ currentYear }} Pastry Manager. All rights reserved.
        </div>
        <div class="text-sm text-gray-600">
          Developed by <a href="https://github.com/FeithNoir" target="_blank" class="font-medium text-indigo-600 hover:text-indigo-500 transition-colors">FeithNoir</a>
        </div>
      </div>
    </footer>
  `
})
export class FooterComponent {
  currentYear = new Date().getFullYear();
}
import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IngredientService } from '../../services/ingredient.service';
import { IngredientDto } from '../../models/ingredient.dto';
import { CurrencyPipe } from '@angular/common';

@Component({
  selector: 'app-ingredients-list',
  standalone: true,
  imports: [RouterLink, CurrencyPipe],
  template: `
    <div class="space-y-6">
      <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 class="text-2xl font-bold text-gray-900">Ingredients Inventory</h2>
          <p class="mt-1 text-sm text-gray-500">Manage your pastry ingredients, prices, and stock.</p>
        </div>
        <a routerLink="/ingredients/new" class="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors">
          <svg class="-ml-1 mr-2 h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
          </svg>
          Add Ingredient
        </a>
      </div>

      <div class="bg-white shadow-sm ring-1 ring-gray-900/5 sm:rounded-lg overflow-hidden">
        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50">
              <tr>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Brand</th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th scope="col" class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Observations</th>
                <th scope="col" class="relative px-6 py-3">
                  <span class="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              @if (loading()) {
                <tr>
                  <td colspan="6" class="px-6 py-12 text-center text-gray-500">
                    <div class="flex justify-center items-center gap-2">
                      <svg class="animate-spin h-5 w-5 text-indigo-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Loading ingredients...
                    </div>
                  </td>
                </tr>
              } @else if (ingredients().length === 0) {
                <tr>
                  <td colspan="6" class="px-6 py-12 text-center text-gray-500">
                    No ingredients found. Click "Add Ingredient" to create one.
                  </td>
                </tr>
              } @else {
                @for (item of ingredients(); track item.guid) {
                  <tr class="hover:bg-gray-50 transition-colors">
                    <td class="px-6 py-4 whitespace-nowrap">
                      <div class="text-sm font-medium text-gray-900">{{ item.name }}</div>
                      <div class="text-xs text-gray-500 sm:hidden">{{ item.brand }}</div>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap">
                      <div class="text-sm text-gray-500">{{ item.brand }}</div>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap">
                      <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium" 
                        [class]="item.status ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'">
                        {{ item.status ? 'Available' : 'Unavailable' }}
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-right text-sm text-gray-500 font-mono">
                      {{ item.price | currency:'USD' }}
                    </td>
                    <td class="px-6 py-4">
                      <div class="text-sm text-gray-500 truncate max-w-xs" title="{{ item.observations }}">
                        {{ item.observations || '-' }}
                      </div>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div class="flex justify-end gap-3">
                        <a [routerLink]="['/ingredients/edit', item.guid]" class="text-indigo-600 hover:text-indigo-900 transition-colors">Edit</a>
                        <button (click)="deleteIngredient(item)" class="text-red-600 hover:text-red-900 transition-colors">Delete</button>
                      </div>
                    </td>
                  </tr>
                }
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `
})
export class IngredientsListComponent implements OnInit {
  private ingredientService = inject(IngredientService);
  
  ingredients = signal<IngredientDto[]>([]);
  loading = signal<boolean>(true);

  ngOnInit() {
    this.loadIngredients();
  }

  loadIngredients() {
    this.loading.set(true);
    this.ingredientService.getAllIngredients().subscribe({
      next: (data) => {
        this.ingredients.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Failed to load', err);
        this.loading.set(false);
      }
    });
  }

  deleteIngredient(item: IngredientDto) {
    // Delete immediately without native confirmation to prevent sandbox security errors
    if (item.guid) {
      this.ingredientService.deleteIngredient(item.guid).subscribe(() => {
        this.ingredients.update(list => list.filter(i => i.guid !== item.guid));
      });
    }
  }
}

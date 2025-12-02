import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { IngredientService } from '../../services/ingredient.service';
import { IngredientDto } from '../../models/ingredient.dto';

@Component({
  selector: 'app-ingredient-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="max-w-2xl mx-auto">
      <div class="mb-6 flex items-center justify-between">
        <h2 class="text-2xl font-bold text-gray-900">
          {{ isEditMode() ? 'Edit Ingredient' : 'New Ingredient' }}
        </h2>
        <button type="button" routerLink="/ingredients" class="text-sm text-gray-500 hover:text-gray-900">
          &larr; Back to list
        </button>
      </div>

      <div class="bg-white shadow-sm ring-1 ring-gray-900/5 sm:rounded-lg p-6">
        <form [formGroup]="form" (ngSubmit)="onSubmit()" class="space-y-6">
          
          <div class="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-6">
            <div class="sm:col-span-4">
              <label for="name" class="block text-sm font-medium text-gray-700">Ingredient Name</label>
              <div class="mt-1">
                <input type="text" id="name" formControlName="name" class="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md p-2 border" placeholder="e.g. Pastry Flour">
              </div>
              @if (form.get('name')?.touched && form.get('name')?.invalid) {
                <p class="mt-1 text-sm text-red-600">Name is required.</p>
              }
            </div>

            <div class="sm:col-span-2">
              <label for="price" class="block text-sm font-medium text-gray-700">Price</label>
              <div class="mt-1 relative rounded-md shadow-sm">
                <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <span class="text-gray-500 sm:text-sm">$</span>
                </div>
                <input type="number" id="price" formControlName="price" class="focus:ring-indigo-500 focus:border-indigo-500 block w-full pl-7 pr-12 sm:text-sm border-gray-300 rounded-md p-2 border" placeholder="0.00">
              </div>
            </div>

            <div class="sm:col-span-3">
              <label for="brand" class="block text-sm font-medium text-gray-700">Brand</label>
              <div class="mt-1">
                <input type="text" id="brand" formControlName="brand" class="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md p-2 border">
              </div>
            </div>

            <div class="sm:col-span-3 flex items-end pb-2">
              <div class="flex items-center h-5">
                <input id="status" type="checkbox" formControlName="status" class="focus:ring-indigo-500 h-4 w-4 text-indigo-600 border-gray-300 rounded">
              </div>
              <div class="ml-3 text-sm">
                <label for="status" class="font-medium text-gray-700">Available / In Stock</label>
              </div>
            </div>

            <div class="sm:col-span-6">
              <label for="observations" class="block text-sm font-medium text-gray-700">Observations</label>
              <div class="mt-1">
                <textarea id="observations" formControlName="observations" rows="3" class="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border border-gray-300 rounded-md p-2"></textarea>
              </div>
              <p class="mt-2 text-sm text-gray-500">Any special notes about this ingredient.</p>
            </div>
          </div>

          <div class="pt-5 border-t border-gray-200 flex justify-end gap-3">
            <button type="button" routerLink="/ingredients" class="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
              Cancel
            </button>
            <button type="submit" [disabled]="form.invalid || submitting()" class="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-wait">
              @if (submitting()) {
                Saving...
              } @else {
                Save Ingredient
              }
            </button>
          </div>
        </form>
      </div>
    </div>
  `
})
export class IngredientFormComponent implements OnInit {
  private fb = inject(FormBuilder) as FormBuilder;
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private ingredientService = inject(IngredientService);

  isEditMode = signal<boolean>(false);
  submitting = signal<boolean>(false);
  ingredientId = signal<string | null>(null);

  form = this.fb.group({
    name: ['', Validators.required],
    brand: ['', Validators.required],
    price: [0, [Validators.required, Validators.min(0)]],
    status: [true],
    observations: ['']
  });

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode.set(true);
      this.ingredientId.set(id);
      this.loadIngredient(id);
    }
  }

  loadIngredient(id: string) {
    this.ingredientService.getIngredientById(id).subscribe({
      next: (data) => {
        this.form.patchValue(data);
      },
      error: () => {
        console.error('Could not load ingredient');
        this.router.navigate(['/ingredients']);
      }
    });
  }

  onSubmit() {
    if (this.form.valid) {
      this.submitting.set(true);
      const dto = this.form.value as IngredientDto;
      
      let req;
      if (this.isEditMode() && this.ingredientId()) {
        req = this.ingredientService.updateIngredient(this.ingredientId()!, dto);
      } else {
        req = this.ingredientService.createIngredient(dto);
      }

      req.subscribe({
        next: () => {
          this.submitting.set(false);
          this.router.navigate(['/ingredients']);
        },
        error: () => {
          this.submitting.set(false);
          console.error('Error saving ingredient');
        }
      });
    }
  }
}
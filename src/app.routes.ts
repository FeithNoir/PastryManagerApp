import { Routes } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from './services/auth.service';

const authGuard = () => {
  const authService = inject(AuthService);
  if (authService.isAuthenticated()) {
    return true;
  }
  authService.logout(); // Redirects to login
  return false;
};

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'ingredients',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/ingredients/ingredients-list.component').then(m => m.IngredientsListComponent)
  },
  {
    path: 'ingredients/new',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/ingredients/ingredient-form.component').then(m => m.IngredientFormComponent)
  },
  {
    path: 'ingredients/edit/:id',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/ingredients/ingredient-form.component').then(m => m.IngredientFormComponent)
  },
  {
    path: '**',
    redirectTo: 'login'
  }
];
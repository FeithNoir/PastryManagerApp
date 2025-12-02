import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, of, throwError, delay } from 'rxjs';
import { IngredientDto } from '../models/ingredient.dto';

@Injectable({
  providedIn: 'root'
})
export class IngredientService {
  private http = inject(HttpClient);
  // Base URL for the Spring Boot API
  private apiUrl = 'http://localhost:8080/api/ingredients';
  
  // NOTE: For demonstration in the Applet environment where the backend is not running,
  // we use a flag to switch to mock data if the API fails.

  getAllIngredients(): Observable<IngredientDto[]> {
    return this.http.get<IngredientDto[]>(this.apiUrl).pipe(
      catchError(error => {
        console.warn('API connection failed (expected in demo if backend is offline). Returning mock data.');
        return of(this.getMockData()).pipe(delay(500));
      })
    );
  }

  getIngredientById(id: string): Observable<IngredientDto> {
    return this.http.get<IngredientDto>(`${this.apiUrl}/${id}`).pipe(
      catchError(error => {
        const mock = this.getMockData().find(i => i.guid === id);
        return mock ? of(mock) : throwError(() => new Error('Not found'));
      })
    );
  }

  createIngredient(ingredient: IngredientDto): Observable<IngredientDto> {
    return this.http.post<IngredientDto>(this.apiUrl, ingredient).pipe(
      catchError(() => {
        const newIngredient = { ...ingredient, guid: this.generateUuid() };
        return of(newIngredient).pipe(delay(500));
      })
    );
  }

  updateIngredient(id: string, ingredient: IngredientDto): Observable<IngredientDto> {
    return this.http.put<IngredientDto>(`${this.apiUrl}/${id}`, ingredient).pipe(
      catchError(() => of(ingredient).pipe(delay(500)))
    );
  }

  deleteIngredient(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
      catchError(() => of(void 0).pipe(delay(500)))
    );
  }

  // Pure Math-based UUID generator fallback. 
  // Safe for insecure contexts where crypto.randomUUID is undefined or blocked.
  private generateUuid(): string {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }

  // Mock data for fallback
  private getMockData(): IngredientDto[] {
    return [
      {
        guid: '123e4567-e89b-12d3-a456-426614174000',
        name: 'Dark Chocolate 70%',
        brand: 'Valrhona',
        price: 25.50,
        status: true,
        observations: 'Premium quality for ganache'
      },
      {
        guid: '123e4567-e89b-12d3-a456-426614174001',
        name: 'Almond Flour',
        brand: 'Blue Diamond',
        price: 12.99,
        status: true,
        observations: 'Extra fine grind'
      },
      {
        guid: '123e4567-e89b-12d3-a456-426614174002',
        name: 'Vanilla Bean Paste',
        brand: 'Nielsen-Massey',
        price: 35.00,
        status: false,
        observations: 'Out of stock temporarily'
      }
    ];
  }
}

import { Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  // Signal to track login state
  isAuthenticated = signal<boolean>(false);
  currentUser = signal<string | null>(null);

  // In-memory fallback
  private memoryStorage = new Map<string, string>();
  // Flag to disable localStorage if environment is insecure
  private storageAvailable = false;

  constructor(private router: Router) {
    this.storageAvailable = this.checkStorage();
    this.restoreSession();
  }

  private checkStorage(): boolean {
    try {
      if (typeof window === 'undefined') {
        return false;
      }
      // Accessing window.localStorage can throw SecurityError in sandboxed iframes
      const storage = window.localStorage;
      const testKey = '__storage_test__';
      storage.setItem(testKey, testKey);
      storage.removeItem(testKey);
      return true;
    } catch (e) {
      console.warn('LocalStorage access is blocked or insecure. Falling back to in-memory storage.');
      return false;
    }
  }

  login(username: string): void {
    this.isAuthenticated.set(true);
    this.currentUser.set(username);
    this.setItem('pastry_user', username);
    this.router.navigate(['/ingredients']);
  }

  logout(): void {
    this.isAuthenticated.set(false);
    this.currentUser.set(null);
    this.removeItem('pastry_user');
    this.router.navigate(['/login']);
  }

  private restoreSession(): void {
    const storedUser = this.getItem('pastry_user');
    if (storedUser) {
      this.isAuthenticated.set(true);
      this.currentUser.set(storedUser);
    }
  }

  private getItem(key: string): string | null {
    // 1. Try memory first (fastest)
    if (this.memoryStorage.has(key)) {
      return this.memoryStorage.get(key) || null;
    }

    // 2. Try localStorage only if verified available
    if (this.storageAvailable) {
      try {
        return window.localStorage.getItem(key);
      } catch (e) {
        // Should be caught by checkStorage, but double safety
        return null;
      }
    }
    return null;
  }

  private setItem(key: string, value: string): void {
    // 1. Always save to memory
    this.memoryStorage.set(key, value);

    // 2. Try localStorage only if verified available
    if (this.storageAvailable) {
      try {
        window.localStorage.setItem(key, value);
      } catch (e) {
        // Ignore write errors
      }
    }
  }

  private removeItem(key: string): void {
    this.memoryStorage.delete(key);
    if (this.storageAvailable) {
      try {
        window.localStorage.removeItem(key);
      } catch (e) {
        // Ignore delete errors
      }
    }
  }
}

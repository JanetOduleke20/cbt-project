import { Injectable } from '@angular/core';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  constructor(private router: Router) {}

  /**
   * Check if user has a valid token
   */
  isAuthenticated(): boolean {
    const token = this.getToken();
    if (!token) {
      return false;
    }

    // Check if token is expired (for JWT tokens)
    if (this.isTokenExpired(token)) {
      this.logout();
      return false;
    }

    return true;
  }

  /**
   * Get the authentication token
   */
  getToken(): string | null {
    return localStorage.getItem('token');
  }

  /**
   * Set the authentication token
   */
  setToken(token: string): void {
    localStorage.setItem('token', token);
  }

  /**
   * Check if JWT token is expired
   */
  private isTokenExpired(token: string): boolean {
    try {
      const payload = this.decodeToken(token);
      
      // If token can't be decoded or doesn't have expiration, assume it's valid
      // (could be a non-JWT token or a token without expiration)
      if (!payload || !payload.exp) {
        return false;
      }

      // Check if token expiration time has passed
      const expirationDate = new Date(payload.exp * 1000);
      return expirationDate < new Date();
    } catch (error) {
      // If token can't be decoded, assume it's valid (could be a simple token)
      return false;
    }
  }

  /**
   * Decode JWT token payload
   */
  private decodeToken(token: string): any {
    try {
      const parts = token.split('.');
      if (parts.length !== 3) {
        return null;
      }

      const payload = parts[1];
      const decoded = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
      return JSON.parse(decoded);
    } catch (error) {
      return null;
    }
  }

  /**
   * Logout user and clear all auth data
   */
  logout(redirectToLogin: boolean = false): void {
    localStorage.removeItem('token');
    localStorage.removeItem('currentUser');
    
    if (redirectToLogin) {
      this.router.navigate(['/login']);
    }
  }

  /**
   * Handle session expiration
   */
  handleSessionExpired(): void {
    this.logout();
    this.router.navigate(['/login'], {
      queryParams: { sessionExpired: 'true' }
    });
  }
}

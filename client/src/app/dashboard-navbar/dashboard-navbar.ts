import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive, NavigationEnd } from '@angular/router';
import { UserService } from '../shared/services/user.service';
import { AuthService } from '../shared/services/auth.service';
import { Subscription, filter } from 'rxjs';

@Component({
  selector: 'app-dashboard-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './dashboard-navbar.html',
  styleUrl: './dashboard-navbar.css',
})
export class DashboardNavbar implements OnInit, OnDestroy {
  menuOpen = false;
  currentUser: any = null;
  private subscriptions = new Subscription();

  constructor(
    private userService: UserService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit() {
    // Set initial user value from cache
    this.currentUser = this.userService.getUserValue();
    
    // Subscribe to user changes
    this.subscriptions.add(
      this.userService.user$.subscribe(user => {
        this.currentUser = user;
      })
    );

    // Fetch current user if not already loaded
    if (!this.currentUser) {
      this.userService.getCurrentUser().subscribe({
        next: (user) => {
          // User loaded successfully
        },
        error: (err) => {
          console.error('Error loading user in navbar:', err);
        }
      });
    }

    // Close mobile menu on route change
    this.subscriptions.add(
      this.router.events
        .pipe(filter(event => event instanceof NavigationEnd))
        .subscribe(() => {
          this.menuOpen = false;
        })
    );
  }

  ngOnDestroy() {
    this.subscriptions.unsubscribe();
  }

  toggleMenu() {
    this.menuOpen = !this.menuOpen;
  }

  logout() {
    this.userService.clearUser();
    this.authService.logout(true);
  }
}

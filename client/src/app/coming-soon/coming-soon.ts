import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { DashboardNavbar } from '../dashboard-navbar/dashboard-navbar';

@Component({
  selector: 'app-coming-soon',
  imports: [CommonModule, RouterLink, DashboardNavbar],
  templateUrl: './coming-soon.html',
  styleUrl: './coming-soon.css',
})
export class ComingSoon {
  @Input() featureName: string = 'This feature';
  @Input() message: string = 'will be available soon. Check later';
  @Input() showBackButton: boolean = true;
  @Input() backRoute: string = '/dashboard';
}

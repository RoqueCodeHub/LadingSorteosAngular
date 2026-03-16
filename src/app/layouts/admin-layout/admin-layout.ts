import { Component, inject, OnInit } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { Router } from '@angular/router';
import { AuthService, User } from '../../core/auth/auth';
import { ToastComponent } from '../../shared/components/toast/toast';

@Component({
    selector: 'app-admin-layout',
    standalone: true,
    imports: [RouterOutlet, RouterLink, RouterLinkActive, ToastComponent],
    templateUrl: './admin-layout.html',
    styleUrl: './admin-layout.css'
})
export class AdminLayoutComponent implements OnInit {
    user: User | null = null;
    private authService = inject(AuthService);
    private router = inject(Router);

    ngOnInit(): void {
        this.user = this.authService.getUser();
    }

    logout(): void {
        this.authService.logout().subscribe({
            next: () => this.router.navigate(['']),
            error: () => this.router.navigate([''])
        });
    }
}

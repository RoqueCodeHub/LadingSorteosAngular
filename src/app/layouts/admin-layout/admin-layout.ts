import { Component, inject, OnInit } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { Router } from '@angular/router';
import { NgClass } from '@angular/common';
import { AuthService, User } from '../../core/auth/auth';
import { SidebarService } from '../../core/services/sidebar.service';
import { ToastComponent } from '../../shared/components/toast/toast';

@Component({
    selector: 'app-admin-layout',
    standalone: true,
    imports: [RouterOutlet, RouterLink, RouterLinkActive, ToastComponent, NgClass],
    templateUrl: './admin-layout.html',
    styleUrl: './admin-layout.css'
})
export class AdminLayoutComponent implements OnInit {
    user: User | null = null;
    /** Drawer expandido en mobile */
    drawerOpen = false;

    readonly sidebarService = inject(SidebarService);
    private authService = inject(AuthService);
    private router = inject(Router);

    ngOnInit(): void {
        this.user = this.authService.getUser();
    }

    /** Mobile: abre el drawer completo */
    toggleDrawer(): void {
        this.drawerOpen = !this.drawerOpen;
    }

    closeDrawer(): void {
        this.drawerOpen = false;
    }

    /** Desktop: colapsa/expande a solo-iconos */
    toggleCollapse(): void {
        this.sidebarService.toggle();
    }

    logout(): void {
        this.closeDrawer();
        this.authService.logout().subscribe({
            next: () => this.router.navigate(['']),
            error: () => this.router.navigate([''])
        });
    }
}

import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { NgClass } from '@angular/common';
import { AuthService } from '../../core/auth/auth';
import { SidebarService } from '../../core/services/sidebar.service';
import { ToastComponent } from '../../shared/components/toast/toast';
import { NotificacionesService } from '../../core/services/notificaciones.service';

interface MenuItem {
    path: string;
    title: string;
    icon: string;
    exact?: boolean;
}

@Component({
    selector: 'app-admin-layout',
    standalone: true,
    imports: [RouterOutlet, RouterLink, RouterLinkActive, ToastComponent, NgClass],
    templateUrl: './admin-layout.html',
    styleUrl: './admin-layout.css'
})
export class AdminLayoutComponent implements OnInit, OnDestroy { // <--- Nombre corregido aquí
    public notiService = inject(NotificacionesService);
    public sidebarService = inject(SidebarService);
    public authService = inject(AuthService);
    private router = inject(Router);

    drawerOpen = false;

    menuItems: MenuItem[] = [
        {
            path: '/admin/dashboard',
            title: 'Dashboard',
            icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6',
            exact: true
        },
        {
            path: '/admin/usuarios',
            title: 'Usuarios',
            icon: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z'
        },
        {
            path: '/admin/reportes',
            title: 'Reportes',
            icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z'
        },
        {
            path: '/admin/sorteos',
            title: 'Sorteo',
            icon: 'M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z'
        },
        {
            path: '/admin/validaciones',
            title: 'Bandeja de Entrada',
            icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4'
        },
        {
            path: '/admin/ganadores',
            title: 'Ganadores',
            icon: 'M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z'
        },
        {
            path: '/admin/promociones',
            title: 'Promociones',
            icon: 'M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z'
        },
        {
            path: '/admin/contactos',
            title: 'Contactos',
            icon: 'M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z'
        },
        {
            path: '/admin/mensajes',
            title: 'Mensajes',
            icon: 'M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z'
        }
    ];

    ngOnInit() {
        this.notiService.iniciarVigilancia();
    }

    ngOnDestroy() {
        this.notiService.detenerVigilancia();
    }

    toggleDrawer() {
        this.drawerOpen = !this.drawerOpen;
    }

    closeDrawer() {
        this.drawerOpen = false;
    }

    toggleCollapse() {
        this.sidebarService.toggleSidebar();
    }

    logout() {
        this.authService.logout().subscribe({
            next: () => {
                this.router.navigate(['/admin/login']);
            }
        });
    }
}
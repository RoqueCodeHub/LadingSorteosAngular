// src/app/app.routes.ts
import { Routes } from '@angular/router';
import { PublicLayoutComponent } from './layouts/public-layout/public-layout';
import { AdminLayoutComponent } from './layouts/admin-layout/admin-layout';
import { HomeComponent } from './features/public/home/home';
import { authGuard } from './core/auth/auth-guard';

export const routes: Routes = [
    // Layout público (landing, páginas de contenido)
    {
        path: '',
        component: PublicLayoutComponent,
        children: [
            {
                path: '',
                component: HomeComponent,
                title: 'Inicio - Sorteos Premium'
            },
            {
                path: 'eventos',
                loadComponent: () => import('./features/public/sorteo/sorteo-page').then(m => m.SorteoPage),
                title: 'Eventos - Sorteos Premium'
            },
            {
                path: 'registro',
                loadComponent: () => import('./features/public/registro/registro-page').then(m => m.RegistroPage),
                title: 'Registro - Sorteos Premium'
            },
            {
                path: 'ganadores',
                loadComponent: () => import('./features/public/ganadores/ganadores-page').then(m => m.GanadoresPage),
                title: 'Ganadores - Sorteos Premium'
            },
            {
                path: 'consulta-tickets',
                loadComponent: () => import('./features/public/consulta-ticket/consulta-ticket-page').then(m => m.ConsultaTicketPage),
                title: 'Consulta de Tickets - Sorteos Premium'
            },
            {
                path: 'contacto',
                loadComponent: () => import('./features/public/contacto/contacto-page').then(m => m.ContactoPage),
                title: 'Contacto - Sorteos Premium'
            },
        ]
    },

    // Login independiente (pantalla completa, sin header)
    {
        path: 'login',
        loadComponent: () => import('./features/auth/login/login').then(m => m.Login),
        title: 'Iniciar Sesión'
    },

    // Área de administración (protegida con sidebar compartido)
    {
        path: 'admin',
        component: AdminLayoutComponent,
        canActivate: [authGuard],
        canActivateChild: [authGuard],
        children: [
            {
                path: 'dashboard',
                loadComponent: () => import('./features/admin/dashboard/dashboard').then(m => m.Dashboard),
                title: 'Dashboard - Admin'
            },
            {
                path: 'usuarios',
                loadComponent: () => import('./features/admin/usuarios/usuarios').then(m => m.Usuarios),
                title: 'Usuarios - Admin'
            },
            {
                path: 'reportes',
                loadComponent: () => import('./features/admin/reportes/reportes').then(m => m.Reportes),
                title: 'Reportes - Admin'
            },
            {
                path: 'sorteos',
                loadComponent: () => import('./features/admin/sorteos/sorteos').then(m => m.Sorteos),
                title: 'Sorteos - Admin'
            },
            {
                path: 'participantes',
                loadComponent: () => import('./features/admin/participantes/participantes').then(m => m.Participantes),
                title: 'Participantes - Admin'
            },
            {
                path: 'ganadores',
                loadComponent: () => import('./features/admin/ganadores/ganadores').then(m => m.AdminGanadores),
                title: 'Ganadores - Admin'
            },
            {
                path: 'promociones',
                loadComponent: () => import('./features/admin/promociones/promociones').then(m => m.Promociones),
                title: 'Promociones - Admin'
            },
            {
                path: 'contactos',
                loadComponent: () => import('./features/admin/contactos/contactos').then(m => m.AdminContactos),
                title: 'Contactos - Admin'
            },
            {
                path: 'mensajes',
                loadComponent: () => import('./features/admin/mensajes/mensajes').then(m => m.AdminMensajes),
                title: 'Mensajes - Admin'
            },
            {
                path: '',
                redirectTo: 'dashboard',
                pathMatch: 'full'
            }
        ]
    },

    // Ruta comodín
    {
        path: '**',
        redirectTo: ''
    }
];

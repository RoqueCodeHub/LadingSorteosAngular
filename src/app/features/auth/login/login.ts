import { Component, OnInit, OnDestroy, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService, LoginResponse } from '../../../core/auth/auth';
import { environment } from '../../../../environments/environment'; // Ruta verificada según tus archivos

interface SlideItem {
  image: string;
  title: string;
  subtitle: string;
}


@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login implements OnInit, OnDestroy {
  // Inyecciones modernas con inject()
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);

  loginForm: FormGroup;
  showPassword = signal(false);
  isLoading = signal(false);
  currentSlide = signal(0);
  errorMessage = signal<string | null>(null);
  private sliderInterval: any = null;

  slides: SlideItem[] = [
    {
      image: 'https://images.unsplash.com/photo-1551434678-e076c223a692?w=800&q=80',
      title: 'Gestión Inteligente',
      subtitle: 'Administra tus recursos de forma eficiente y moderna',
    },
    {
      image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&q=80',
      title: 'Análisis en Tiempo Real',
      subtitle: 'Visualiza tus datos con paneles interactivos y reportes avanzados',
    },
    {
      image: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&q=80',
      title: 'Colaboración Total',
      subtitle: 'Conecta a tu equipo en una sola plataforma integrada',
    },
  ];

  constructor() {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      remember: [false],
    });
  }

  ngOnInit(): void {
    // 1. Verificar sesión activa al cargar
    if (this.authService.isLoggedIn()) {
      this.router.navigate(['/admin/dashboard']);
    } else {
      // 2. Si no hay sesión válida, nos aseguramos de limpiar residuos
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
    this.startSlider();
  }

  ngOnDestroy(): void {
    this.stopSlider();
  }

  startSlider(): void {
    this.stopSlider(); // Evita duplicar intervalos
    this.sliderInterval = setInterval(() => {
      this.currentSlide.update(v => (v + 1) % this.slides.length);
    }, 4000);
  }

  stopSlider(): void {
    if (this.sliderInterval) {
      clearInterval(this.sliderInterval);
    }
  }

  goToSlide(index: number): void {
    this.currentSlide.set(index);
    this.startSlider();
  }

  togglePassword(): void {
    this.showPassword.update(v => !v);
  }

  onSubmit(): void {
    if (this.loginForm.invalid) return;

    this.isLoading.set(true);
    this.errorMessage.set(null);

    // Enviamos las credenciales al servicio
    this.authService.login(this.loginForm.value).subscribe({
      next: (res: any) => {
        this.isLoading.set(false);

        // Buscamos el token en todas sus posibles ubicaciones
        const token = res.token || res.access_token || res.data?.token || res.data?.access_token;
        const userData = res.user || res.data?.user;

        if (token) {
          localStorage.setItem('token', token);
          if (userData) {
            localStorage.setItem('user', JSON.stringify(userData));
          }
          console.log('¡Conexión Luxury Establecida!');
          this.router.navigate(['/admin/dashboard']);
        } else {
          console.error('Respuesta recibida pero sin token:', res);
          this.errorMessage.set('Error: Credenciales válidas pero el servidor no envió sesión.');
        }
      },
      error: (err) => {
        this.isLoading.set(false);
        if (err.status === 0) {
          this.errorMessage.set('Servidor Laravel apagado (php artisan serve)');
        } else {
          this.errorMessage.set('Credenciales incorrectas.');
        }
      }
    });
  }

  // Helpers para validación en el HTML
  get emailInvalid() {
    return this.loginForm.get('email')?.touched && this.loginForm.get('email')?.invalid;
  }

  get passwordInvalid() {
    return this.loginForm.get('password')?.touched && this.loginForm.get('password')?.invalid;
  }
}
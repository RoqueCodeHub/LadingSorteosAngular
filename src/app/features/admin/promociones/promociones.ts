import { Component, OnInit, signal, inject, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { environment } from '../../../../environments/environment';

// INTERFACES (Alineadas con tu PromocionController)
interface Promo {
  id: number;
  sorteo_id: number;
  sorteo_title?: string | null;
  nombre: string;
  cantidad_tickets: number;
  precio_promo: number | string;
  precio_unitario?: number;
  fecha_inicio: string;
  fecha_fin: string;
  activo: boolean;
  vigente: boolean;
}

interface SorteoOpcion {
  id: number;
  title: string;
}

@Component({
  selector: 'app-promociones',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './promociones.html',
  styleUrl: './promociones.css',
})
export class Promociones implements OnInit {
  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;

  // --- ESTADOS ---
  promos = signal<Promo[]>([]);
  sorteos = signal<SorteoOpcion[]>([]);
  isLoading = signal(true);
  isSaving = signal(false);

  // --- FILTROS ---
  filtroSorteoId = '';

  // --- VARIABLES DE FORMULARIO Y MODALES ---
  promoActual: Partial<Promo> = {};
  isEditMode = signal(false);
  mostrarModal = signal(false);

  mostrarModalEliminar = signal(false);
  confirmDeleteId = signal<number | null>(null);
  confirmDeleteNombre = signal('');

  // --- ESTADÍSTICAS AUTOMÁTICAS ---
  totalVigentes = computed(() => this.promos().filter(p => p.vigente).length);
  totalInactivas = computed(() => this.promos().filter(p => !p.vigente).length);

  ngOnInit() {
    this.cargarSorteos();
    this.cargarPromociones();
  }

  // --- MÉTODOS DE COMUNICACIÓN CON LARAVEL (API) ---

  // 1. Cargar las opciones del selector de Sorteos
  cargarSorteos() {
    // Usamos el endpoint de raffles que ya tienes funcionando
    this.http.get<{ data: SorteoOpcion[] }>(`${this.apiUrl}/admin/raffles`)
      .subscribe({
        next: (res) => this.sorteos.set(res.data),
        error: (err) => console.error('Error cargando sorteos', err)
      });
  }

  // 2. Cargar Promociones con filtro opcional
  cargarPromociones() {
    this.isLoading.set(true);
    let url = `${this.apiUrl}/admin/promociones`;

    if (this.filtroSorteoId) {
      url += `?sorteo_id=${this.filtroSorteoId}`;
    }

    this.http.get<{ data: Promo[] }>(url).subscribe({
      next: (res) => {
        this.promos.set(res.data);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Error cargando promociones', err);
        alert('No se pudieron cargar las promociones desde la base de datos.');
        this.isLoading.set(false);
      }
    });
  }

  // 3. Crear o Actualizar
  guardarPromo() {
    // Validación básica
    if (!this.promoActual.sorteo_id || !this.promoActual.nombre || !this.promoActual.cantidad_tickets || !this.promoActual.precio_promo || !this.promoActual.fecha_inicio || !this.promoActual.fecha_fin) {
      alert('Por favor, completa todos los campos obligatorios marcados con *');
      return;
    }

    this.isSaving.set(true);

    // Convertimos la fecha al formato que Laravel espera (si Angular lo manda con "T", Laravel igual lo entiende, pero nos aseguramos)
    const payload = {
      ...this.promoActual,
      activo: this.promoActual.activo ? 1 : 0
    };

    if (this.isEditMode()) {
      // MODO EDICIÓN (PUT)
      this.http.put(`${this.apiUrl}/admin/promociones/${this.promoActual.id}`, payload)
        .subscribe({
          next: () => {
            alert('¡Promoción actualizada con éxito!');
            this.cerrarModal();
            this.cargarPromociones();
          },
          error: (err) => {
            console.error('Error actualizando:', err);
            alert(err.error?.message || 'Ocurrió un error al actualizar la promoción');
            this.isSaving.set(false);
          }
        });
    } else {
      // MODO CREACIÓN (POST)
      this.http.post(`${this.apiUrl}/admin/promociones`, payload)
        .subscribe({
          next: () => {
            alert('¡Nueva promoción VIP creada con éxito!');
            this.cerrarModal();
            this.cargarPromociones();
          },
          error: (err) => {
            console.error('Error creando:', err);
            alert(err.error?.message || 'Ocurrió un error al crear la promoción');
            this.isSaving.set(false);
          }
        });
    }
  }

  // 4. Activar/Desactivar rápido desde la tabla
  toggleEstado(promo: Promo) {
    const nuevoEstado = !promo.activo;

    // Tu controlador de Laravel admite "sometimes|boolean" en el PUT, así que podemos enviar solo el campo 'activo'
    this.http.put(`${this.apiUrl}/admin/promociones/${promo.id}`, { activo: nuevoEstado ? 1 : 0 })
      .subscribe({
        next: () => {
          this.cargarPromociones(); // Recargamos para reflejar cambios reales (como el cálculo de 'vigente' del backend)
        },
        error: (err) => {
          console.error('Error cambiando estado:', err);
          alert('No se pudo cambiar el estado en el servidor.');
          this.cargarPromociones();
        }
      });
  }

  // 5. Eliminar definitivamente
  confirmarEliminar() {
    if (!this.confirmDeleteId()) return;

    this.http.delete(`${this.apiUrl}/admin/promociones/${this.confirmDeleteId()}`)
      .subscribe({
        next: () => {
          alert('Promoción eliminada definitivamente.');
          this.cerrarModalEliminar();
          this.cargarPromociones();
        },
        error: (err) => {
          console.error('Error eliminando:', err);
          alert('No se pudo eliminar la promoción.');
          this.cerrarModalEliminar();
        }
      });
  }


  // --- MANEJO DE MODALES ---

  openCrear() {
    this.isEditMode.set(false);
    this.promoActual = {
      sorteo_id: this.filtroSorteoId ? Number(this.filtroSorteoId) : undefined,
      nombre: '',
      cantidad_tickets: 1,
      precio_promo: '',
      fecha_inicio: this.formatoFechaInput(new Date()),
      fecha_fin: this.formatoFechaInput(new Date(new Date().getTime() + 7 * 24 * 60 * 60 * 1000)), // +7 días
      activo: true
    };
    this.mostrarModal.set(true);
  }

  openEditar(promo: Promo) {
    this.isEditMode.set(true);
    // Clonamos para no alterar la tabla directamente antes de guardar y formateamos fechas
    this.promoActual = {
      ...promo,
      fecha_inicio: this.formatoFechaInput(promo.fecha_inicio),
      fecha_fin: this.formatoFechaInput(promo.fecha_fin)
    };
    this.mostrarModal.set(true);
  }

  cerrarModal() {
    this.mostrarModal.set(false);
    this.isSaving.set(false);
  }

  prepararEliminar(promo: Promo) {
    this.confirmDeleteId.set(promo.id);
    this.confirmDeleteNombre.set(promo.nombre);
    this.mostrarModalEliminar.set(true);
  }

  cerrarModalEliminar() {
    this.mostrarModalEliminar.set(false);
    this.confirmDeleteId.set(null);
  }

  // --- UTILIDADES ---

  // Convierte "2026-03-22 15:30:00" a "2026-03-22T15:30" (Formato requerido por input type="datetime-local")
  private formatoFechaInput(fechaStr: string | Date): string {
    if (!fechaStr) return '';
    const d = new Date(fechaStr);
    if (isNaN(d.getTime())) return '';

    // Ajustar al timezone local (para evitar que se corran las horas)
    const tzoffset = (new Date()).getTimezoneOffset() * 60000;
    const localISOTime = (new Date(d.getTime() - tzoffset)).toISOString().slice(0, 16);
    return localISOTime;
  }
}
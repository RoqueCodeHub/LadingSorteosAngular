import { Component, OnInit, signal, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { environment } from '../../../../environments/environment';

interface Sorteo {
  id: number;
  title: string;
  ticket_price: number;
}

interface Promocion {
  id: number;
  nombre: string;
  cantidad_tickets: number;
  precio_promo: number;
}

@Component({
  selector: 'app-registro-page',
  standalone: true,
  imports: [FormsModule, CommonModule, RouterLink],
  templateUrl: './registro-page.html',
  styleUrl: './registro-page.css',
})
export class RegistroPage implements OnInit {
  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;

  // 1. Agregamos el signal para los métodos de pago
  metodosPago = signal<any[]>([]);



  // --- LÓGICA DE PASOS (STEPPER) ---
  currentStep = signal(1);
  steps = [
    { index: 1, label: 'Identidad' },
    { index: 2, label: 'Tickets' },
    { index: 3, label: 'Pago' },
    { index: 4, label: 'Confirmar' }
  ];

  // --- DATOS DEL FORMULARIO ---
  registroData = {
    nombres: '',
    apellidos: '',
    tipoDocumento: 'DNI',
    dni: '',
    correo: '',
    celular: '',
    departamento: '',
    provincia: '',
    distrito: '',
    sorteoId: '',
    cantidadTickets: 1,
    comprobante: null as File | null
  };

  sorteos = signal<Sorteo[]>([]);
  promociones = signal<Promocion[]>([]);
  promoSeleccionada = signal<Promocion | null>(null);

  isSubmitting = signal(false);
  successMsg = signal('');
  errorMsg = signal('');

  ngOnInit() {
    this.cargarSorteos();
    // this.cargarPromociones();
    this.cargarMetodosPago(); // <--- Llamamos a la nueva función
  }
  // 2. Función para obtener los métodos desde tu API
  cargarMetodosPago() {
    this.http.get<any>(`${this.apiUrl}/metodos-pago`).subscribe({
      next: (res) => {
        // Asumiendo que tu API retorna un array o un objeto con data
        this.metodosPago.set(Array.isArray(res) ? res : res.data || []);
      },
      error: (err) => console.error('Error cargando métodos de pago', err)
    });
  }
  // --- CÁLCULOS AUTOMÁTICOS (EN TIEMPO REAL SIN COMPUTED) ---

  sorteoActivo(): Sorteo | undefined {
    if (!this.registroData.sorteoId || !this.sorteos()) return undefined;
    return this.sorteos().find(s => s.id.toString() === this.registroData.sorteoId.toString());
  }

  totalPagar(): number {
    const promo = this.promoSeleccionada();

    // 1. Si hay una promoción seleccionada, el total es el precio cerrado de la promo
    if (promo) {
      return Number(promo.precio_promo);
    }

    // 2. Si NO hay promoción, multiplicamos la cantidad por el precio unitario
    const s = this.sorteoActivo();
    const precioUnitario = s ? Number(s.ticket_price) : 0;
    const cantidad = Number(this.registroData.cantidadTickets) || 1;

    return cantidad * precioUnitario;
  }

  // --- EVENTOS DE INTERACCIÓN ---

  cargarSorteos() {
    this.http.get<any>(`${this.apiUrl}/raffles`)
      .subscribe({
        next: (res) => {
          const data = res?.data || res;
          this.sorteos.set(Array.isArray(data) ? data : []);
        },
        error: (err) => console.error('Error cargando sorteos', err)
      });
  }

  onSorteoChange() {
    this.promoSeleccionada.set(null);
    this.promociones.set([]);
    this.registroData.cantidadTickets = 1;

    if (this.registroData.sorteoId) {
      this.http.get<any>(`${this.apiUrl}/raffles/${this.registroData.sorteoId}/promociones`)
        .subscribe({
          next: (res) => {
            const data = res?.data || res;
            this.promociones.set(Array.isArray(data) ? data : []);
          },
          error: (err) => {
            console.error('Error cargando promociones', err);
            this.promociones.set([]);
          }
        });
    }
  }

  seleccionarPromo(promo: Promocion) {
    if (this.promoSeleccionada()?.id === promo.id) {
      // Si hace clic en la misma promoción, la deseleccionamos
      this.promoSeleccionada.set(null);
      this.registroData.cantidadTickets = 1;
    } else {
      // Si es una promoción nueva, la seleccionamos
      this.promoSeleccionada.set(promo);
      this.registroData.cantidadTickets = Number(promo.cantidad_tickets);
    }
  }

  onCantidadManualChange() {
    // Si el usuario ingresa una cantidad manual, deseleccionamos la promoción
    this.promoSeleccionada.set(null);
  }

  paso1Completo(): boolean {
    return !!(
      this.registroData.nombres &&
      this.registroData.apellidos &&
      this.registroData.dni &&
      this.registroData.correo &&
      this.registroData.celular &&
      this.registroData.departamento &&
      this.registroData.provincia &&
      this.registroData.distrito &&
      this.registroData.sorteoId
    );
  }

  // --- NAVEGACIÓN Y ENVÍO ---

  siguientePaso() {
    if (this.currentStep() < 4) {
      this.currentStep.update(val => val + 1);
      window.scrollTo(0, 0);
    }
  }

  anteriorPaso() {
    if (this.currentStep() > 1) {
      this.currentStep.update(val => val - 1);
    }
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.registroData.comprobante = file;
    }
  }

  enviarRegistro() {
    if (!this.registroData.comprobante) {
      this.errorMsg.set('Por favor, adjunta tu comprobante de pago.');
      return;
    }

    this.isSubmitting.set(true);
    this.errorMsg.set('');

    const formData = new FormData();
    formData.append('nombres', this.registroData.nombres);
    formData.append('apellidos', this.registroData.apellidos);
    formData.append('tipoDocumento', this.registroData.tipoDocumento);
    formData.append('numeroDocumento', this.registroData.dni);
    formData.append('correo', this.registroData.correo);
    formData.append('celular', this.registroData.celular);
    formData.append('departamento', this.registroData.departamento);
    formData.append('provincia', this.registroData.provincia);
    formData.append('distrito', this.registroData.distrito);
    formData.append('sorteoId', this.registroData.sorteoId);
    formData.append('cantidadTickets', this.registroData.cantidadTickets.toString());
    formData.append('comprobante', this.registroData.comprobante);

    if (this.promoSeleccionada()) {
      formData.append('promo_aplicada', this.promoSeleccionada()!.id.toString());
    }

    this.http.post(`${this.apiUrl}/validaciones`, formData).subscribe({
      next: () => {
        this.isSubmitting.set(false);
        this.successMsg.set('¡Tu participación ha sido registrada con éxito! Nuestros asesores la validarán en breve.');
      },
      error: (err) => {
        this.isSubmitting.set(false);
        this.errorMsg.set(err.error?.message || 'Ocurrió un error al enviar tu registro.');
        console.error('Error:', err);
      }
    });
  }

  cerrarModal() {
    const isSuccess = this.successMsg() !== '';
    this.successMsg.set('');
    this.errorMsg.set('');
    if (isSuccess) {
      window.location.reload();
    }
  }
}
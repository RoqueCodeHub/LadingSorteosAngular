import { Component, OnInit, signal, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { MetodosPago } from '../../../shared/components/metodos-pago/metodos-pago';

interface Sorteo {
  id: number;
  title: string;
  ticket_price: number;
}

interface FormData {
  nombres: string;
  apellidos: string;
  tipoDocumento: 'DNI' | 'CE' | '';
  numeroDocumento: string;
  correo: string;
  celular: string;
  departamento: string;
  provincia: string;
  distrito: string;
  sorteoId: number | null;
  cantidadTickets: number;
}

@Component({
  selector: 'app-registro-page',
  standalone: true,
  imports: [RouterLink, FormsModule, MetodosPago],
  templateUrl: './registro-page.html',
  styleUrl: './registro-page.css',
})
export class RegistroPage implements OnInit {
  private http = inject(HttpClient);

  sorteos = signal<Sorteo[]>([]);
  isLoadingSorteos = signal(false);
  isSubmitting = signal(false);
  successMsg = signal('');
  errorMsg = signal('');
  comprobanteFile: File | null = null;

  form: FormData = {
    nombres: '',
    apellidos: '',
    tipoDocumento: '',
    numeroDocumento: '',
    correo: '',
    celular: '',
    departamento: '',
    provincia: '',
    distrito: '',
    sorteoId: null,
    cantidadTickets: 1,
  };

  ngOnInit() {
    this.loadSorteos();
  }

  loadSorteos() {
    this.isLoadingSorteos.set(true);
    this.http.get<any>(`${environment.apiUrl}/raffles`).subscribe({
      next: (res) => {
        const data = res?.data ?? res;
        this.sorteos.set(Array.isArray(data) ? data : []);
        this.isLoadingSorteos.set(false);
      },
      error: () => {
        this.isLoadingSorteos.set(false);
      }
    });
  }

  onFileChange(event: Event) {
    const input = event.target as HTMLInputElement;
    this.comprobanteFile = input.files?.[0] ?? null;
  }

  onSubmit() {
    this.errorMsg.set('');
    this.successMsg.set('');

    if (!this.comprobanteFile) {
      this.errorMsg.set('Por favor adjunta el comprobante de pago.');
      return;
    }

    this.isSubmitting.set(true);

    const fd = new FormData();
    fd.append('nombres', this.form.nombres);
    fd.append('apellidos', this.form.apellidos);
    fd.append('tipoDocumento', this.form.tipoDocumento);
    fd.append('numeroDocumento', this.form.numeroDocumento);
    fd.append('correo', this.form.correo);
    fd.append('celular', this.form.celular);
    fd.append('departamento', this.form.departamento);
    fd.append('provincia', this.form.provincia);
    fd.append('distrito', this.form.distrito);
    fd.append('sorteoId', String(this.form.sorteoId));
    fd.append('cantidadTickets', String(this.form.cantidadTickets));
    fd.append('comprobante', this.comprobanteFile);

    this.http.post<any>(`${environment.apiUrl}/participaciones`, fd).subscribe({
      next: () => {
        this.isSubmitting.set(false);
        this.successMsg.set('¡Registro exitoso! Pronto nos comunicaremos contigo.');
        this.resetForm();
      },
      error: (err) => {
        this.isSubmitting.set(false);
        const msg = err?.error?.message ?? 'Ocurrió un error. Intenta nuevamente.';
        this.errorMsg.set(msg);
      }
    });
  }

  private resetForm() {
    this.form = {
      nombres: '',
      apellidos: '',
      tipoDocumento: '',
      numeroDocumento: '',
      correo: '',
      celular: '',
      departamento: '',
      provincia: '',
      distrito: '',
      sorteoId: null,
      cantidadTickets: 1,
    };
    this.comprobanteFile = null;
  }
}

import { Injectable, signal } from '@angular/core';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface Toast {
    id: number;
    type: ToastType;
    message: string;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
    toasts = signal<Toast[]>([]);
    private nextId = 0;

    success(message: string, duration = 4000): void {
        this.add('success', message, duration);
    }

    error(message: string, duration = 6000): void {
        this.add('error', message, duration);
    }

    warning(message: string, duration = 5000): void {
        this.add('warning', message, duration);
    }

    info(message: string, duration = 4000): void {
        this.add('info', message, duration);
    }

    /**
     * Interpreta un HttpErrorResponse y dispara los toasts adecuados.
     * Los errores 422 se muestran campo por campo.
     */
    httpError(err: any): void {
        if (err.status === 0) {
            this.error('Sin conexión con el servidor. Verifica tu red.');
            return;
        }
        if (err.status === 401) {
            this.error('Sesión expirada. Inicia sesión de nuevo.');
            return;
        }
        if (err.status === 403) {
            this.error('No tienes permiso para realizar esta acción.');
            return;
        }
        if (err.status === 404) {
            this.error('El recurso solicitado no fue encontrado.');
            return;
        }
        if (err.status === 409) {
            this.error(err.error?.message ?? 'Conflicto: el registro ya existe.');
            return;
        }
        if (err.status === 500) {
            const msg: string = err.error?.message ?? '';
            if (/Duplicate entry/i.test(msg)) {
                if (/correo|email/i.test(msg)) {
                    this.error('El correo electrónico ya está registrado por otro usuario.');
                } else if (/celular|phone/i.test(msg)) {
                    this.error('El número de celular ya está registrado por otro usuario.');
                } else if (/documento|dni/i.test(msg)) {
                    this.error('El número de documento ya está registrado por otro usuario.');
                } else {
                    this.error('Este registro ya existe. Verifica los datos e intenta de nuevo.');
                }
            } else {
                this.error('Ocurrió un error en el servidor. Intenta nuevamente.');
            }
            return;
        }
        if (err.status === 422) {
            const errors: Record<string, string[]> = err.error?.errors ?? {};
            const keys = Object.keys(errors);
            if (keys.length > 0) {
                keys.forEach(field => {
                    errors[field].forEach(msg => this.error(this.translate(msg)));
                });
            } else {
                this.error(err.error?.message ?? 'Los datos enviados no son válidos.');
            }
            return;
        }
        const rawMsg: string = err.error?.message ?? '';
        const isSqlOrTrace = /SQLSTATE|Integrity constraint|Duplicate entry|syntax error|Stack trace/i.test(rawMsg);
        this.error(isSqlOrTrace ? 'Ocurrió un error inesperado. Intenta nuevamente.' : rawMsg || 'Ocurrió un error inesperado.');
    }

    remove(id: number): void {
        this.toasts.update(list => list.filter(t => t.id !== id));
    }

    private add(type: ToastType, message: string, duration: number): void {
        const id = this.nextId++;
        this.toasts.update(list => [...list, { id, type, message }]);
        setTimeout(() => this.remove(id), duration);
    }

    /** Traduce mensajes de validación comunes de Laravel (inglés → español). */
    private translate(msg: string): string {
        // Coincidencias exactas
        const exact: Record<string, string> = {
            // Correo
            'The email has already been taken.':            'El correo ya está registrado.',
            'The email field is required.':                 'El correo es obligatorio.',
            'The email must be a valid email address.':     'El correo no tiene un formato válido.',
            // Contraseña
            'The password field is required.':              'La contraseña es obligatoria.',
            'The password confirmation does not match.':    'Las contraseñas no coinciden.',
            // Nombre / título
            'The title has already been taken.':            'El título ya existe.',
            'The title field is required.':                 'El título es obligatorio.',
            'The name has already been taken.':             'El nombre ya existe.',
            'The name field is required.':                  'El nombre es obligatorio.',
            // Imagen
            'The image field is required.':                 'La imagen es obligatoria.',
            'The image failed to upload.':                  'La imagen no pudo subirse. Verifica que el archivo no supere el límite de tamaño permitido.',
            'The image must be an image.':                  'El archivo debe ser una imagen (JPG, PNG, WEBP, etc.).',
            'The image must be a file.':                    'Debes adjuntar un archivo de imagen.',
            // Sorteos
            'The ticket price field is required.':          'El precio del ticket es obligatorio.',
            'The ticket price must be at least 0.':         'El precio del ticket no puede ser negativo.',
            'The total tickets field is required.':         'El total de tickets es obligatorio.',
            'The total tickets must be at least 1.':        'Debe haber al menos 1 ticket.',
            'The draw date field is required.':             'La fecha del sorteo es obligatoria.',
            'The draw date must be a date after today.':    'La fecha del sorteo debe ser posterior a hoy.',
            // Estado
            'The status field is required.':                'El estado es obligatorio.',
            'The selected status is invalid.':              'El estado seleccionado no es válido.',
            // Genéricos
            'The given data was invalid.':                  'Los datos enviados no son válidos.',
            'These credentials do not match our records.':  'Las credenciales no son correctas.',
            'Too Many Attempts.':                           'Demasiados intentos. Espera unos minutos.',
        };

        if (exact[msg]) return exact[msg];

        // Coincidencias por patrón (mensajes con valores dinámicos)
        if (/The image must not be greater than (\d+) kilobytes/.test(msg)) {
            const kb = msg.match(/(\d+) kilobytes/)?.[1];
            return `La imagen supera el tamaño máximo permitido (${kb} KB).`;
        }
        if (/The .+ field is required/.test(msg)) {
            return 'Este campo es obligatorio.';
        }
        if (/The .+ has already been taken/.test(msg)) {
            return 'Este valor ya está registrado en el sistema.';
        }
        if (/The .+ must be at least \d+/.test(msg)) {
            return 'El valor ingresado es menor al mínimo permitido.';
        }

        return msg;
    }
}

import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService, Toast } from '../../../core/services/toast.service';

@Component({
    selector: 'app-toast',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './toast.html',
    styleUrl: './toast.css'
})
export class ToastComponent {
    readonly toast = inject(ToastService);

    trackById(_: number, t: Toast): number {
        return t.id;
    }
}

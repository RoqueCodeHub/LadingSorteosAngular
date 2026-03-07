import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { GanadoresComponent } from './ganadores';

@Component({
  selector: 'app-ganadores-page',
  standalone: true,
  imports: [RouterLink, GanadoresComponent],
  templateUrl: './ganadores-page.html',
  styleUrl: './ganadores-page.css',
})
export class GanadoresPage {}

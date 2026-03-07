import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { EventosComponent } from '../eventos/eventos';
import { SponsorsComponent } from '../sponsors/sponsors';

@Component({
  selector: 'app-sorteo-page',
  standalone: true,
  imports: [RouterLink, EventosComponent, SponsorsComponent],
  templateUrl: './sorteo-page.html',
  styleUrl: './sorteo-page.css',
})
export class SorteoPage {}

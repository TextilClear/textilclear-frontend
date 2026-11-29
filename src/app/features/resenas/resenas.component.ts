import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { ApiService } from '../../core/services/api.service';
import { Fabricante, Resena, ResumenReputacion } from '../../core/models/textilclear.models';

@Component({
  selector: 'app-resenas',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatIconModule, MatProgressBarModule, MatPaginatorModule],
  template: `
    <div class="tc-page">
      <div class="tc-page-header">
        <div>
          <h1>Valoraciones y Reputacion Verificada</h1>
          <p>Solo los compradores con entrega confirmada en Escrow pueden publicar calificaciones</p>
        </div>
      </div>

      <div class="rep-grid">
        @for (r of resumenes(); track r.idFabricante) {
          <mat-card class="tc-card rep-card">
            <div class="rep-top">
              <div>
                <h3>{{ r.razonSocial }}</h3>
                <small class="tc-inline-row"><mat-icon class="tc-inline-ico">location_on</mat-icon> {{ r.distrito }}</small>
              </div>
              <span class="tc-pill" [ngClass]="r.estadoVerificacion === 'VERIFICADO' ? 'green' : 'amber'">
                {{ r.estadoVerificacion }}
              </span>
            </div>
            <div class="score-row">
              <strong>{{ r.promedioCalificacion | number:'1.1-1' }}</strong>
              <div>
                <div class="stars">
                  @for (s of [1,2,3,4,5]; track s) {
                    <mat-icon [style.color]="s <= Math.round(r.promedioCalificacion) ? '#f59e0b' : '#cbd5e1'">star</mat-icon>
                  }
                </div>
                <small>{{ r.totalResenas }} reseñas verificadas</small>
              </div>
            </div>
            <div class="dist-row"><span class="tc-inline-row">5 <mat-icon class="star-xs">star</mat-icon></span><mat-progress-bar mode="determinate" [value]="pct(r.cincoEstrellas, r.totalResenas)"></mat-progress-bar><span>{{ r.cincoEstrellas }}</span></div>
            <div class="dist-row"><span class="tc-inline-row">4 <mat-icon class="star-xs">star</mat-icon></span><mat-progress-bar mode="determinate" [value]="pct(r.cuatroEstrellas, r.totalResenas)"></mat-progress-bar><span>{{ r.cuatroEstrellas }}</span></div>
            <div class="dist-row"><span class="tc-inline-row">3 <mat-icon class="star-xs">star</mat-icon></span><mat-progress-bar mode="determinate" [value]="pct(r.tresEstrellas, r.totalResenas)"></mat-progress-bar><span>{{ r.tresEstrellas }}</span></div>
          </mat-card>
        }
      </div>

      <h2 style="margin:26px 0 14px;font-size:19px;">Comentarios Recientes de Compradores</h2>
      <div class="reviews-list">
        @for (rev of resenas(); track rev.id) {
          <mat-card class="tc-card rev-item">
            <div class="rev-head">
              <div>
                <strong>{{ rev.nombreComprador }}</strong>
                <small> evaluo a <strong>{{ rev.razonSocialFabricante }}</strong></small>
              </div>
              <span class="tc-pill amber"><mat-icon>star</mat-icon> {{ rev.calificacion }} / 5</span>
            </div>
            <p>"{{ rev.comentario }}"</p>
            <small class="date">{{ rev.fechaCreacion | date:'dd/MM/yyyy HH:mm' }} · Compra Verificada Escrow</small>
          </mat-card>
        }
      </div>

      @if (totalElements() > 0) {
        <div class="tc-paginator-card">
          <mat-paginator
            [length]="totalElements()"
            [pageSize]="pageSize()"
            [pageIndex]="pageIndex()"
            [pageSizeOptions]="[6, 12, 24]"
            showFirstLastButtons
            (page)="onPageChange($event)">
          </mat-paginator>
        </div>
      }
    </div>
  `,
  styles: [`
    .rep-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(310px, 1fr)); gap: 18px; }
    .rep-card { padding: 20px; }
    .rep-top { display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; }
    .rep-top h3 { margin: 0; font-size: 16px; }
    .rep-top small { color: var(--tc-muted); }
    .score-row { display: flex; align-items: center; gap: 14px; margin: 14px 0; }
    .score-row strong { font-family: 'Poppins', sans-serif; font-size: 36px; color: var(--tc-indigo); }
    .stars { display: flex; gap: 2px; }
    .stars mat-icon { font-size: 18px; width: 18px; height: 18px; }
    .star-xs { font-size: 13px !important; width: 13px !important; height: 13px !important; color: #f59e0b; }
    .dist-row { display: grid; grid-template-columns: 36px 1fr 24px; gap: 8px; align-items: center; font-size: 12px; margin-bottom: 5px; }
    .reviews-list { display: grid; grid-template-columns: repeat(auto-fill, minmax(340px, 1fr)); gap: 14px; }
    .rev-item { padding: 18px; }
    .rev-head { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
    .rev-item p { margin: 10px 0 8px; color: var(--tc-text); font-style: italic; }
    .date { color: var(--tc-muted); font-size: 11.5px; }
  `]
})
export class ResenasComponent implements OnInit {
  readonly Math = Math;
  private readonly api = inject(ApiService);
  readonly resumenes = signal<ResumenReputacion[]>([]);
  readonly resenas = signal<Resena[]>([]);
  readonly totalElements = signal(0);
  readonly pageIndex = signal(0);
  readonly pageSize = signal(6);

  ngOnInit(): void {
    this.cargarResenas();
    this.api.listarFabricantes().subscribe({
      next: (fabs: Fabricante[]) => {
        fabs.forEach((f) => {
          this.api.obtenerResumenReputacion(f.idUsuario).subscribe({
            next: (res) => this.resumenes.set([...this.resumenes(), res])
          });
        });
      }
    });
  }

  onPageChange(ev: PageEvent): void {
    this.pageIndex.set(ev.pageIndex);
    this.pageSize.set(ev.pageSize);
    this.cargarResenas();
  }

  cargarResenas(): void {
    this.api.listarResenasPaginado(this.pageIndex(), this.pageSize()).subscribe({
      next: (res) => {
        this.resenas.set(res.content);
        this.totalElements.set(res.totalElements);
      }
    });
  }

  pct(count: number, total: number): number {
    return total > 0 ? Math.round((count / total) * 100) : 0;
  }
}

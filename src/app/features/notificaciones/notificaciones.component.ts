import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { Notificacion, PreferenciaNotificacion } from '../../core/models/textilclear.models';

@Component({
  selector: 'app-notificaciones',
  standalone: true,
  imports: [
    CommonModule, FormsModule, MatCardModule, MatSlideToggleModule,
    MatFormFieldModule, MatInputModule, MatButtonModule, MatIconModule, MatSnackBarModule, MatPaginatorModule
  ],
  template: `
    <div class="tc-page">
      <div class="tc-page-header">
        <div>
          <h1>Notificaciones y Preferencias de Alertas</h1>
          <p>Configura alertas automaticas de ofertas relampago, custodia Escrow y despachos en Lima</p>
        </div>
        <button mat-stroked-button (click)="marcarTodas()">
          <mat-icon>done_all</mat-icon> Marcar todas leidas
        </button>
      </div>

      <div class="notif-grid">
        <mat-card class="tc-card pref-card">
          <h3>Preferencias de Notificacion</h3>
          <div class="toggle-list">
            <mat-slide-toggle [(ngModel)]="pref.ofertasRelampagoActivas" color="warn">
              <span class="tc-inline-row"><mat-icon class="tc-inline-ico">bolt</mat-icon> Alertas de Ofertas Relampago</span>
            </mat-slide-toggle>
            <mat-slide-toggle [(ngModel)]="pref.alertasEnvioActivas" color="primary">
              <span class="tc-inline-row"><mat-icon class="tc-inline-ico">local_shipping</mat-icon> Alertas de Seguimiento y Despacho (&lt; 500m)</span>
            </mat-slide-toggle>
            <mat-slide-toggle [(ngModel)]="pref.alertasCustodiaActivas" color="primary">
              <span class="tc-inline-row"><mat-icon class="tc-inline-ico">shield</mat-icon> Alertas de Pago Protegido (Escrow)</span>
            </mat-slide-toggle>
          </div>

          <mat-form-field appearance="outline" subscriptSizing="dynamic" style="width:100%;margin:16px 0;">
            <mat-label>Materiales de interes (separados por coma)</mat-label>
            <input matInput [(ngModel)]="pref.materialesInteres" placeholder="Algodon Pima,Denim,Drill,French Terry">
          </mat-form-field>

          <button mat-flat-button class="tc-btn-indigo" (click)="guardarPrefs()" style="width:100%;">
            <mat-icon>save</mat-icon> Guardar Preferencias
          </button>
        </mat-card>

        <div class="inbox-col">
          @for (n of notificaciones(); track n.id) {
            <mat-card class="tc-card notif-item" [class.unread]="!n.leida">
              <div class="notif-top">
                <span class="tc-pill" [ngClass]="n.tipo === 'OFERTA_RELAMPAGO' ? 'orange' : n.tipo === 'CUSTODIA' ? 'green' : 'indigo'">
                  {{ n.tipo }}
                </span>
                <small>{{ n.fechaCreacion | date:'dd/MM HH:mm' }}</small>
              </div>
              <h4>{{ n.titulo }}</h4>
              <p>{{ n.mensaje }}</p>
              @if (!n.leida) {
                <button mat-button color="primary" (click)="leer(n.id)">Marcar como leida</button>
              }
            </mat-card>
          } @empty {
            <div class="tc-empty">
              <mat-icon>notifications_none</mat-icon>
              <p>No tienes notificaciones pendientes.</p>
            </div>
          }
          @if (totalElements() > 0) {
            <div class="tc-paginator-card" style="margin-top:4px;">
              <mat-paginator
                [length]="totalElements()"
                [pageSize]="pageSize()"
                [pageIndex]="pageIndex()"
                [pageSizeOptions]="[5, 10, 20]"
                showFirstLastButtons
                (page)="onPageChange($event)">
              </mat-paginator>
            </div>
          }
        </div>
      </div>
    </div>
  `,
  styles: [`
    .notif-grid { display: grid; grid-template-columns: 360px 1fr; gap: 20px; align-items: start; }
    .pref-card { padding: 20px; }
    .pref-card h3 { margin: 0 0 16px; }
    .toggle-list { display: flex; flex-direction: column; gap: 14px; }
    .inbox-col { display: flex; flex-direction: column; gap: 12px; }
    .notif-item { padding: 16px 18px; }
    .notif-item.unread { border-left: 4px solid var(--tc-orange); background: #fffbf9; }
    .notif-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px; }
    .notif-top small { color: var(--tc-muted); font-size: 11.5px; }
    .notif-item h4 { margin: 4px 0; font-size: 15px; }
    .notif-item p { margin: 0; font-size: 13px; color: var(--tc-muted); }
    @media (max-width: 900px) { .notif-grid { grid-template-columns: 1fr; } }
  `]
})
export class NotificacionesComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly auth = inject(AuthService);
  private readonly snack = inject(MatSnackBar);

  readonly notificaciones = signal<Notificacion[]>([]);
  readonly totalElements = signal(0);
  readonly pageIndex = signal(0);
  readonly pageSize = signal(5);
  pref: PreferenciaNotificacion = {
    ofertasRelampagoActivas: true,
    alertasEnvioActivas: true,
    alertasCustodiaActivas: true,
    materialesInteres: 'Algodon Pima,Denim,Drill'
  };

  ngOnInit(): void {
    this.cargar();
    this.api.obtenerPreferenciasNotif(this.auth.userId()!).subscribe({ next: (p) => (this.pref = p) });
  }

  onPageChange(ev: PageEvent): void {
    this.pageIndex.set(ev.pageIndex);
    this.pageSize.set(ev.pageSize);
    this.cargar();
  }

  cargar(): void {
    const uid = this.auth.userId()!;
    this.api.listarNotificacionesPaginado(uid, this.pageIndex(), this.pageSize()).subscribe({
      next: (res) => {
        this.notificaciones.set(res.content);
        this.totalElements.set(res.totalElements);
      }
    });
  }

  guardarPrefs(): void {
    this.api.actualizarPreferenciasNotif(this.auth.userId()!, this.pref).subscribe({
      next: () => this.snack.open('Preferencias de alertas guardadas correctamente', 'OK', { duration: 3000 })
    });
  }

  leer(id: number): void {
    this.api.marcarNotificacionLeida(id).subscribe({ next: () => this.cargar() });
  }

  marcarTodas(): void {
    this.api.marcarTodasLeidas(this.auth.userId()!).subscribe({
      next: () => {
        this.snack.open('Todas las notificaciones marcadas como leidas', 'OK', { duration: 2500 });
        this.cargar();
      }
    });
  }
}

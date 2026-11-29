import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { Fabricante } from '../../core/models/textilclear.models';

@Component({
  selector: 'app-verificacion',
  standalone: true,
  imports: [
    CommonModule, FormsModule, MatCardModule, MatFormFieldModule, MatInputModule,
    MatButtonModule, MatIconModule, MatTableModule, MatPaginatorModule, MatSnackBarModule
  ],
  template: `
    <div class="tc-page">
      <div class="tc-page-header">
        <div>
          <h1>Verificacion de Identidad y RUC</h1>
          <p>
            {{ auth.role() === 'ADMIN'
              ? 'Revisa, aprueba o revoca la acreditacion tributaria de los talleres textiles registrados'
              : 'Valida tu taller textil para obtener la insignia de Vendedor Verificado y aumentar la confianza' }}
          </p>
        </div>
      </div>

      @if (auth.role() === 'FABRICANTE' && miFabricante(); as fab) {
        <mat-card class="tc-card verif-card">
          <div class="verif-head">
            <div>
              <h2>{{ fab.razonSocial }}</h2>
              <p>RUC: <strong>{{ fab.ruc }}</strong> · {{ fab.direccionTaller }} ({{ fab.distrito }})</p>
            </div>
            <span class="tc-pill" [ngClass]="fab.estadoVerificacion === 'VERIFICADO' ? 'green' : fab.estadoVerificacion === 'RECHAZADO' ? 'red' : 'amber'">
              <mat-icon>{{ fab.estadoVerificacion === 'VERIFICADO' ? 'verified_user' : fab.estadoVerificacion === 'RECHAZADO' ? 'gpp_bad' : 'schedule' }}</mat-icon>
              {{ fab.estadoVerificacion }}
            </span>
          </div>

          @if (fab.estadoVerificacion === 'VERIFICADO') {
            <div class="verified-banner">
              <mat-icon>check_circle</mat-icon>
              <div>
                <strong>Tu taller cuenta con verificacion activa</strong>
                <p>Tus publicaciones muestran la insignia de Vendedor Verificado en todo el catalogo de TextilClear.</p>
              </div>
            </div>
          } @else {
            <div class="doc-row">
              <mat-form-field appearance="outline" subscriptSizing="dynamic" class="doc-field">
                <mat-label>Enlace de Ficha RUC / Documento SUNAT (PDF o Imagen)</mat-label>
                <mat-icon matPrefix>link</mat-icon>
                <input matInput [(ngModel)]="documentoUrl" placeholder="https://textilclear.pe/docs/ficha-ruc.pdf">
              </mat-form-field>
              <button mat-flat-button class="tc-btn-primary send-btn" (click)="enviarSolicitud(fab.idUsuario)" [disabled]="!documentoUrl.trim()">
                <mat-icon>upload_file</mat-icon> Enviar a Verificacion
              </button>
            </div>
          }
        </mat-card>
      }

      @if (auth.role() === 'ADMIN') {
        <mat-card class="tc-card admin-card">
          <div class="admin-head">
            <div>
              <h3>Panel de Validacion de Talleres</h3>
              <p>Los talleres ya verificados no pueden aprobarse nuevamente; solo admiten revocacion.</p>
            </div>
            <span class="tc-pill indigo">{{ totalElements() }} talleres</span>
          </div>

          <div class="tc-table-wrap">
            <table mat-table [dataSource]="fabricantes()">
              <ng-container matColumnDef="ruc">
                <th mat-header-cell *matHeaderCellDef>RUC</th>
                <td mat-cell *matCellDef="let f"><strong>{{ f.ruc }}</strong></td>
              </ng-container>
              <ng-container matColumnDef="razonSocial">
                <th mat-header-cell *matHeaderCellDef>Taller Textil</th>
                <td mat-cell *matCellDef="let f">
                  <strong>{{ f.razonSocial }}</strong>
                  <div class="sub-dist">{{ f.direccionTaller }} · {{ f.distrito }}</div>
                </td>
              </ng-container>
              <ng-container matColumnDef="estado">
                <th mat-header-cell *matHeaderCellDef>Estado</th>
                <td mat-cell *matCellDef="let f">
                  <span class="tc-pill" [ngClass]="f.estadoVerificacion === 'VERIFICADO' ? 'green' : f.estadoVerificacion === 'RECHAZADO' ? 'red' : 'amber'">
                    <mat-icon>{{ f.estadoVerificacion === 'VERIFICADO' ? 'verified' : f.estadoVerificacion === 'RECHAZADO' ? 'cancel' : 'hourglass_top' }}</mat-icon>
                    {{ f.estadoVerificacion }}
                  </span>
                </td>
              </ng-container>
              <ng-container matColumnDef="acciones">
                <th mat-header-cell *matHeaderCellDef>Acciones</th>
                <td mat-cell *matCellDef="let f">
                  <div class="action-cell">
                    @if (f.estadoVerificacion === 'PENDIENTE') {
                      <button mat-flat-button class="tc-btn-green act-btn" (click)="cambiarEstado(f.idUsuario, 'VERIFICADO')">
                        <mat-icon>check</mat-icon> Aprobar
                      </button>
                      <button mat-stroked-button class="tc-btn-danger-outline act-btn" (click)="cambiarEstado(f.idUsuario, 'RECHAZADO')">
                        <mat-icon>close</mat-icon> Rechazar
                      </button>
                    } @else if (f.estadoVerificacion === 'VERIFICADO') {
                      <span class="done-tag"><mat-icon>verified_user</mat-icon> Acreditado</span>
                      <button mat-stroked-button class="tc-btn-danger-outline act-btn" (click)="cambiarEstado(f.idUsuario, 'RECHAZADO')">
                        <mat-icon>gpp_bad</mat-icon> Revocar
                      </button>
                    } @else {
                      <button mat-flat-button class="tc-btn-indigo act-btn" (click)="cambiarEstado(f.idUsuario, 'VERIFICADO')">
                        <mat-icon>refresh</mat-icon> Reaprobar
                      </button>
                    }
                  </div>
                </td>
              </ng-container>
              <tr mat-header-row *matHeaderRowDef="cols"></tr>
              <tr mat-row *matRowDef="let row; columns: cols;"></tr>
            </table>
          </div>
          <mat-paginator
            class="tc-paginator"
            [length]="totalElements()"
            [pageSize]="pageSize()"
            [pageIndex]="pageIndex()"
            [pageSizeOptions]="[5, 10, 25]"
            showFirstLastButtons
            (page)="onPageChange($event)">
          </mat-paginator>
        </mat-card>
      }
    </div>
  `,
  styles: [`
    .verif-card, .admin-card { padding: 24px; }
    .verif-head { display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 12px; margin-bottom: 20px; }
    .verif-head h2 { margin: 0; font-size: 20px; }
    .verif-head p { margin: 4px 0 0; color: var(--tc-muted); }
    .verified-banner {
      display: flex; align-items: center; gap: 14px;
      padding: 16px 18px; border-radius: 12px;
      background: var(--tc-green-soft); border: 1px solid #9bd1b2; color: #165b36;
    }
    .verified-banner mat-icon { font-size: 28px; width: 28px; height: 28px; color: var(--tc-green); flex-shrink: 0; }
    .verified-banner p { margin: 3px 0 0; font-size: 13px; color: #246342; }
    .doc-row { display: flex; flex-direction: row; gap: 12px; align-items: center; flex-wrap: wrap; }
    .doc-field { flex: 1 1 320px; }
    .send-btn { height: 50px !important; padding: 0 22px !important; }
    .admin-head { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; margin-bottom: 16px; }
    .admin-head h3 { margin: 0; font-size: 18px; }
    .admin-head p { margin: 3px 0 0; font-size: 13px; color: var(--tc-muted); }
    .sub-dist { font-size: 12px; color: var(--tc-muted); margin-top: 2px; }
    .action-cell { display: flex; align-items: center; gap: 10px; padding: 6px 0; }
    .act-btn { height: 36px !important; }
    .done-tag {
      display: inline-flex; align-items: center; gap: 5px;
      font-size: 12.5px; font-weight: 600; color: var(--tc-green);
    }
    .done-tag mat-icon { font-size: 17px; width: 17px; height: 17px; }
  `]
})
export class VerificacionComponent implements OnInit {
  readonly auth = inject(AuthService);
  private readonly api = inject(ApiService);
  private readonly snack = inject(MatSnackBar);

  readonly fabricantes = signal<Fabricante[]>([]);
  readonly totalElements = signal(0);
  readonly pageIndex = signal(0);
  readonly pageSize = signal(5);
  readonly miFabricante = signal<Fabricante | null>(null);
  readonly cols = ['ruc', 'razonSocial', 'estado', 'acciones'];
  documentoUrl = '';

  ngOnInit(): void {
    this.cargar();
  }

  onPageChange(ev: PageEvent): void {
    this.pageIndex.set(ev.pageIndex);
    this.pageSize.set(ev.pageSize);
    this.cargar();
  }

  cargar(): void {
    if (this.auth.role() === 'FABRICANTE') {
      this.api.obtenerFabricante(this.auth.userId()!).subscribe({
        next: (f) => {
          this.miFabricante.set(f);
          this.documentoUrl = f.documentoUrl || '';
        }
      });
    } else if (this.auth.role() === 'ADMIN') {
      this.api.listarFabricantesPaginado(this.pageIndex(), this.pageSize()).subscribe({
        next: (res) => {
          this.fabricantes.set(res.content);
          this.totalElements.set(res.totalElements);
        }
      });
    }
  }

  enviarSolicitud(id: string): void {
    this.api.solicitarVerificacionRuc(id, this.documentoUrl).subscribe({
      next: () => {
        this.snack.open('Ficha RUC enviada para validacion', 'OK', { duration: 3500 });
        this.cargar();
      },
      error: (err) => this.snack.open(err.error?.message || 'URL de documento invalida', 'OK', { duration: 3500 })
    });
  }

  cambiarEstado(id: string, estado: string): void {
    this.api.cambiarEstadoVerificacion(id, estado).subscribe({
      next: () => {
        this.snack.open(`Estado de taller actualizado a ${estado}`, 'OK', { duration: 3000 });
        this.cargar();
      },
      error: (err) => this.snack.open(err.error?.message || 'No se pudo actualizar el estado', 'OK', { duration: 3500 })
    });
  }
}

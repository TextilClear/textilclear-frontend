import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatStepperModule } from '@angular/material/stepper';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { I18nService } from '../../core/services/i18n.service';
import { Fabricante, PrecioIaResponse } from '../../core/models/textilclear.models';

@Component({
  selector: 'app-publicar-lote',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatStepperModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatSlideToggleModule,
    MatSnackBarModule
  ],
  template: `
    <div class="tc-page">
      <div class="tc-page-header">
        <div>
          <h1>Publicar Lote de Sobrestock</h1>
          <p>Sigue los 3 pasos para publicar tu lote con recomendacion de precio por Inteligencia Artificial</p>
        </div>
      </div>

      <mat-card class="tc-card" style="padding:20px;">
        <mat-stepper linear #stepper>
          <!-- PASO 1: DATOS DEL LOTE -->
          <mat-step [stepControl]="paso1Form" label="Paso 1: Datos del Lote">
            <form [formGroup]="paso1Form" class="step-form">
              @if (auth.role() === 'ADMIN') {
                <mat-form-field appearance="outline" class="full-w">
                  <mat-label>Fabricante Propietario</mat-label>
                  <mat-select formControlName="idFabricante">
                    @for (f of fabricantes(); track f.idUsuario) {
                      <mat-option [value]="f.idUsuario">{{ f.razonSocial }} ({{ f.distrito }})</mat-option>
                    }
                  </mat-select>
                </mat-form-field>
              }

              <mat-form-field appearance="outline" class="full-w">
                <mat-label>Titulo del lote</mat-label>
                <input matInput formControlName="titulo" placeholder="Ej. Lote 250 Polos Algodon Pima 40/1 Reactivo">
                <mat-error>El titulo es obligatorio</mat-error>
              </mat-form-field>

              <div class="row-2">
                <mat-form-field appearance="outline">
                  <mat-label>Tipo de producto</mat-label>
                  <mat-select formControlName="tipoProducto">
                    <mat-option value="PRENDA_CONFECCIONADA">Prenda Confeccionada</mat-option>
                    <mat-option value="ROLLO_DE_TELA">Rollo de Tela</mat-option>
                    <mat-option value="INSUMO_TEXTIL">Insumo Textil</mat-option>
                  </mat-select>
                </mat-form-field>

                <mat-form-field appearance="outline">
                  <mat-label>Material predominante</mat-label>
                  <mat-select formControlName="material">
                    @for (m of materiales; track m) {
                      <mat-option [value]="m">{{ m }}</mat-option>
                    }
                  </mat-select>
                </mat-form-field>
              </div>

              <div class="row-2">
                <mat-form-field appearance="outline">
                  <mat-label>Cantidad disponible (unidades / rollos)</mat-label>
                  <input matInput type="number" formControlName="cantidad" min="1">
                  <mat-error>Debe ser al menos 1 unidad</mat-error>
                </mat-form-field>

                <mat-form-field appearance="outline">
                  <mat-label>Costo / Precio base unitario (S/)</mat-label>
                  <input matInput type="number" formControlName="precioBase" min="1" step="0.5">
                  <mat-error>Ingresa un precio mayor a 0</mat-error>
                </mat-form-field>
              </div>

              <div class="step-actions">
                <button mat-flat-button class="tc-btn-indigo" matStepperNext>
                  Siguiente: Fotos del lote →
                </button>
              </div>
            </form>
          </mat-step>

          <!-- PASO 2: FOTOS (1 A 5) -->
          <mat-step label="Paso 2: Galeria de Fotos">
            <div class="step-form">
              <p class="hint">Agrega entre 1 y 5 fotos del lote textil (puedes usar URLs propias o elegir fotos referenciales):</p>

              <div class="photo-input-row">
                <mat-form-field appearance="outline" style="flex:1;">
                  <mat-label>URL de imagen del lote</mat-label>
                  <input matInput [(ngModel)]="nuevaImagenUrl" placeholder="https://images.unsplash.com/...">
                </mat-form-field>
                <button mat-flat-button class="tc-btn-indigo" type="button" (click)="agregarImagen()" [disabled]="imagenes().length >= 5">
                  <mat-icon>add_photo_alternate</mat-icon> Agregar ({{ imagenes().length }}/5)
                </button>
              </div>

              <div class="presets">
                <small>Presets rapidos:</small>
                @for (p of photoPresets; track p.url) {
                  <button mat-stroked-button type="button" (click)="agregarPreset(p.url)">+ {{ p.label }}</button>
                }
              </div>

              <div class="preview-grid">
                @for (img of imagenes(); track img; let idx = $index) {
                  <div class="preview-item">
                    <img [src]="img" alt="Vista previa del lote">
                    <button mat-icon-button color="warn" class="rm-btn" (click)="quitarImagen(idx)" aria-label="Quitar imagen">
                      <mat-icon>close</mat-icon>
                    </button>
                  </div>
                }
              </div>

              <div class="step-actions">
                <button mat-stroked-button matStepperPrevious>← Atras</button>
                <button mat-flat-button class="tc-btn-indigo" matStepperNext (click)="calcularIa()">
                  <mat-icon>auto_awesome</mat-icon> Siguiente: Calcular Precio con IA
                </button>
              </div>
            </div>
          </mat-step>

          <!-- PASO 3: PRECIO SUGERIDO IA Y PUBLICACION -->
          <mat-step label="Paso 3: Precio Sugerido por IA">
            <div class="step-form">
              <div class="ia-header">
                <button mat-flat-button class="tc-btn-indigo" type="button" (click)="calcularIa()" [disabled]="calculandoIa()">
                  <mat-icon>auto_awesome</mat-icon>
                  {{ calculandoIa() ? 'Analizando mercado...' : 'Recalcular Precio Sugerido IA' }}
                </button>
              </div>

              @if (precioIa(); as ia) {
                <div class="ia-card">
                  <div class="ia-top">
                    <div>
                      <span class="tc-pill green"><mat-icon>auto_awesome</mat-icon> Recomendacion IA TextilClear (-{{ ia.porcentajeDescuentoSugerido }}%)</span>
                      <h2>S/ {{ ia.precioSugeridoUnitario | number:'1.2-2' }} <small>/ unidad</small></h2>
                      <p class="usd-eq">Equivalente en vivo: <strong>US$ {{ ia.precioSugeridoUsd | number:'1.2-2' }}</strong> ({{ ia.fuenteTipoCambio }})</p>
                    </div>
                    <div class="range-box">
                      <small>Rango optimo de liquidacion</small>
                      <strong>S/ {{ ia.rangoMinimo }} – S/ {{ ia.rangoMaximo }}</strong>
                      <button mat-flat-button class="tc-btn-green" type="button" (click)="aplicarPrecioIa()">
                        <mat-icon>check</mat-icon> Aplicar Precio IA
                      </button>
                    </div>
                  </div>
                  <p class="ia-exp">{{ ia.explicacion }}</p>
                </div>
              }

              <div class="row-2" style="margin-top:16px;">
                <mat-form-field appearance="outline">
                  <mat-label>Precio unitario final de publicacion (S/)</mat-label>
                  <input matInput type="number" [(ngModel)]="precioFinal" min="0.5" step="0.5" required>
                  <mat-hint>Puedes aceptar el precio sugerido por IA o ajustarlo manualmente</mat-hint>
                </mat-form-field>

                <div class="total-box">
                  <small>Valor Total Estimado del Lote</small>
                  <strong>S/ {{ ((precioFinal || 0) * (paso1Form.value.cantidad || 0)) | number:'1.2-2' }}</strong>
                </div>
              </div>

              <div class="flash-opt">
                <mat-slide-toggle [(ngModel)]="activarRelampago" color="warn">
                  <span class="tc-inline-row"><mat-icon class="tc-inline-ico" style="color:#e96840;">bolt</mat-icon> Publicar tambien como <strong>Oferta Relampago</strong> (notifica a compradores suscritos)</span>
                </mat-slide-toggle>
                @if (activarRelampago) {
                  <div class="row-2" style="margin-top:12px;">
                    <mat-form-field appearance="outline">
                      <mat-label>% Descuento Relampago</mat-label>
                      <input matInput type="number" [(ngModel)]="descuentoRelampago" min="5" max="60">
                    </mat-form-field>
                    <mat-form-field appearance="outline">
                      <mat-label>Duracion (max 72 horas)</mat-label>
                      <input matInput type="number" [(ngModel)]="horasRelampago" min="6" max="72">
                    </mat-form-field>
                  </div>
                }
              </div>

              <div class="step-actions">
                <button mat-stroked-button matStepperPrevious>← Atras</button>
                <button mat-flat-button class="tc-btn-primary" (click)="publicar()" [disabled]="guardando()">
                  <mat-icon>publish</mat-icon>
                  {{ guardando() ? 'Publicando...' : 'Confirmar y Publicar Lote' }}
                </button>
              </div>
            </div>
          </mat-step>
        </mat-stepper>
      </mat-card>
    </div>
  `,
  styles: [`
    .step-form { padding-top: 18px; display: flex; flex-direction: column; gap: 12px; }
    .full-w { width: 100%; }
    .row-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
    .step-actions { display: flex; justify-content: flex-end; gap: 12px; margin-top: 14px; }
    .hint { margin: 0; color: var(--tc-muted); font-size: 13px; }
    .photo-input-row { display: flex; gap: 12px; align-items: flex-start; }
    .presets { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
    .preview-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 12px; margin-top: 8px; }
    .preview-item { position: relative; height: 120px; border-radius: 10px; overflow: hidden; border: 1px solid var(--tc-border); }
    .preview-item img { width: 100%; height: 100%; object-fit: cover; }
    .rm-btn { position: absolute; top: 4px; right: 4px; background: rgba(255,255,255,0.9); }
    .ia-card {
      padding: 20px; border-radius: 14px;
      background: linear-gradient(135deg, #eef1fb 0%, #e7f5ec 100%);
      border: 1px solid #b6d6c3;
    }
    .ia-top { display: flex; justify-content: space-between; flex-wrap: wrap; gap: 16px; align-items: center; }
    .ia-top h2 { margin: 8px 0 4px; font-size: 28px; color: var(--tc-indigo); }
    .usd-eq { margin: 0; font-size: 12.5px; color: #1f5c3b; }
    .range-box { display: flex; flex-direction: column; gap: 6px; align-items: flex-end; }
    .range-box strong { font-size: 18px; color: var(--tc-indigo); }
    .ia-exp { margin: 12px 0 0; font-size: 13px; color: var(--tc-text); }
    .total-box {
      display: flex; flex-direction: column; justify-content: center;
      padding: 12px 16px; border-radius: 10px; background: var(--tc-indigo-soft);
    }
    .total-box small { color: var(--tc-muted); font-size: 12px; }
    .total-box strong { font-family: 'Poppins', sans-serif; font-size: 22px; color: var(--tc-indigo); }
    .flash-opt { padding: 14px; border-radius: 10px; background: #fff7f4; border: 1px solid #f7c7b7; }
    @media (max-width: 640px) { .row-2, .photo-input-row { grid-template-columns: 1fr; flex-direction: column; } }
  `]
})
export class PublicarLoteComponent implements OnInit {
  readonly auth = inject(AuthService);
  readonly i18n = inject(I18nService);
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(ApiService);
  private readonly snack = inject(MatSnackBar);
  private readonly router = inject(Router);

  readonly materiales = ['Algodon Pima', 'Denim Stretch', 'Drill Algodon', 'French Terry', 'Algodon Perchado', 'Algodon Oxford', 'Poliester Taslan', 'Polar Sintetico'];
  readonly photoPresets = [
    { label: 'Prendas TextilClear', url: '/images/prendas.png' },
    { label: 'Rollos de Tela', url: '/images/rollos-colores.png' },
    { label: 'Fardos de Tela', url: '/images/tela.png' },
    { label: 'Jeans Denim', url: 'https://images.unsplash.com/photo-1542272604-780c96856592?w=800' },
    { label: 'Poleras Terry', url: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=800' }
  ];

  readonly fabricantes = signal<Fabricante[]>([]);
  readonly imagenes = signal<string[]>(['/images/prendas.png']);
  readonly precioIa = signal<PrecioIaResponse | null>(null);
  readonly calculandoIa = signal(false);
  readonly guardando = signal(false);

  nuevaImagenUrl = '';
  precioFinal = 20;
  activarRelampago = false;
  descuentoRelampago = 15;
  horasRelampago = 48;

  readonly paso1Form = this.fb.nonNullable.group({
    idFabricante: [this.auth.userId() || '', Validators.required],
    titulo: ['', [Validators.required, Validators.minLength(5)]],
    tipoProducto: ['PRENDA_CONFECCIONADA', Validators.required],
    material: ['Algodon Pima', Validators.required],
    cantidad: [150, [Validators.required, Validators.min(1)]],
    precioBase: [24, [Validators.required, Validators.min(1)]]
  });

  ngOnInit(): void {
    if (this.auth.role() === 'ADMIN') {
      this.api.listarFabricantes().subscribe({
        next: (fabs) => {
          this.fabricantes.set(fabs);
          if (fabs.length > 0) this.paso1Form.patchValue({ idFabricante: fabs[0].idUsuario });
        }
      });
    }
  }

  agregarImagen(): void {
    const url = this.nuevaImagenUrl.trim();
    if (!url || this.imagenes().length >= 5) return;
    this.imagenes.set([...this.imagenes(), url]);
    this.nuevaImagenUrl = '';
  }

  agregarPreset(url: string): void {
    if (this.imagenes().length >= 5 || this.imagenes().includes(url)) return;
    this.imagenes.set([...this.imagenes(), url]);
  }

  quitarImagen(idx: number): void {
    this.imagenes.set(this.imagenes().filter((_, i) => i !== idx));
  }

  calcularIa(): void {
    const v = this.paso1Form.getRawValue();
    this.calculandoIa.set(true);
    this.api.calcularPrecioIa({
      tipoProducto: v.tipoProducto,
      material: v.material,
      cantidad: Number(v.cantidad),
      precioBase: Number(v.precioBase)
    }).subscribe({
      next: (res) => {
        this.precioIa.set(res);
        this.precioFinal = res.precioSugeridoUnitario;
        this.calculandoIa.set(false);
      },
      error: () => this.calculandoIa.set(false)
    });
  }

  aplicarPrecioIa(): void {
    const ia = this.precioIa();
    if (ia) {
      this.precioFinal = ia.precioSugeridoUnitario;
      this.snack.open(`Precio IA S/ ${ia.precioSugeridoUnitario} aplicado`, 'OK', { duration: 2500 });
    }
  }

  publicar(): void {
    if (this.paso1Form.invalid || this.imagenes().length === 0) {
      this.snack.open('Completa los datos del lote y agrega al menos una fotografia', 'OK', { duration: 3500 });
      return;
    }
    const v = this.paso1Form.getRawValue();
    this.guardando.set(true);

    this.api.publicarLote({
      idFabricante: v.idFabricante,
      titulo: v.titulo,
      tipoProducto: v.tipoProducto,
      material: v.material,
      cantidad: Number(v.cantidad),
      precioUnitario: Number(this.precioFinal || v.precioBase),
      precioSugeridoIa: this.precioIa()?.precioSugeridoUnitario,
      imagenesUrls: this.imagenes()
    }).subscribe({
      next: (lote) => {
        if (this.activarRelampago) {
          this.api.activarOferta(lote.id, this.descuentoRelampago, this.horasRelampago).subscribe({
            next: () => this.finalizar('¡Lote publicado con Oferta Relampago activa y alertas enviadas!'),
            error: () => this.finalizar('Lote publicado correctamente.')
          });
        } else {
          this.finalizar('¡Lote publicado exitosamente en el catalogo TextilClear!');
        }
      },
      error: (err) => {
        this.guardando.set(false);
        this.snack.open(err.error?.message || 'Error al publicar el lote', 'Cerrar', { duration: 4000 });
      }
    });
  }

  private finalizar(msg: string): void {
    this.guardando.set(false);
    this.snack.open(msg, 'OK', { duration: 4000 });
    this.router.navigate(['/mis-lotes']);
  }
}

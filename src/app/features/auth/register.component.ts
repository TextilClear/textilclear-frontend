import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from '../../core/services/auth.service';
import { RegisterRequest } from '../../core/models/textilclear.models';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatSnackBarModule,
    MatProgressSpinnerModule
  ],
  template: `
    <div class="auth-shell">
      <!-- MISMO PANEL IZQUIERDO ARQUITECTONICO QUE EL LOGIN -->
      <section class="auth-left">
        <div class="deco-circle c1"></div>
        <div class="deco-circle c2"></div>
        <div class="deco-arc a1"></div>
        <div class="deco-arc a2"></div>

        <div class="left-inner">
          <a routerLink="/" class="auth-brand">
            <span class="brand-mark"><mat-icon>checkroom</mat-icon></span>
            <span>Textil<span class="accent">Clear</span></span>
          </a>

          <div class="logo-symbol" aria-hidden="true">
            <span></span><span></span><span></span>
            <span></span><span></span><span></span>
          </div>

          <h1>Unete a<br>TextilClear</h1>

          <p class="left-desc">
            Crea tu cuenta gratuita en menos de un minuto y empieza a liquidar o adquirir
            lotes de sobrestock textil con total transparencia.
          </p>

          <div class="left-benefits">
            <div class="benefit-row">
              <span class="b-ico"><mat-icon>verified</mat-icon></span>
              <div>
                <strong>Talleres verificados con RUC</strong>
                <small>Validacion de identidad para operaciones seguras en Gamarra y Lima.</small>
              </div>
            </div>
            <div class="benefit-row">
              <span class="b-ico"><mat-icon>shield</mat-icon></span>
              <div>
                <strong>Custodia Escrow incluida</strong>
                <small>Protegemos el pago del comprador y garantizamos el cobro del fabricante.</small>
              </div>
            </div>
            <div class="benefit-row">
              <span class="b-ico"><mat-icon>bolt</mat-icon></span>
              <div>
                <strong>Alertas de ofertas relampago</strong>
                <small>Recibe avisos automaticos de remates de tus telas favoritas.</small>
              </div>
            </div>
          </div>
        </div>

        <div class="left-footer">
          <span>© 2026 TextilClear · Lima, Peru</span>
          <a routerLink="/">← Volver al Inicio</a>
        </div>
      </section>

      <!-- PANEL DERECHO BLANCO LIMPIO (MISMO ESTILO QUE LOGIN, ADAPTADO A REGISTRO) -->
      <section class="auth-right">
        <div class="form-wrap">
          <a routerLink="/" class="mobile-brand">Textil<span>Clear</span></a>

          <h2>Crear cuenta gratis</h2>
          <p class="auth-intro">
            ¿Ya tienes una cuenta en TextilClear?
            <a routerLink="/auth/login">Inicia sesion aqui</a>
          </p>

          <form [formGroup]="form" (ngSubmit)="submit()" class="auth-form" autocomplete="off">
            <!-- SELECTOR VISUAL DE ROL -->
            <div class="role-label">¿Como utilizaras TextilClear?</div>
            <div class="role-cards" role="radiogroup" aria-label="Tipo de cuenta">
              <button type="button" class="role-card" [class.active]="form.value.rol === 'FABRICANTE'" (click)="setRol('FABRICANTE')">
                <mat-icon>precision_manufacturing</mat-icon>
                <strong>Fabricante</strong>
                <small>Vender lotes</small>
              </button>
              <button type="button" class="role-card" [class.active]="form.value.rol === 'COMPRADOR'" (click)="setRol('COMPRADOR')">
                <mat-icon>shopping_bag</mat-icon>
                <strong>Comprador</strong>
                <small>Comprar lotes</small>
              </button>
              <button type="button" class="role-card" [class.active]="form.value.rol === 'CONDUCTOR'" (click)="setRol('CONDUCTOR')">
                <mat-icon>local_shipping</mat-icon>
                <strong>Conductor</strong>
                <small>Rutas Lima</small>
              </button>
            </div>

            <!-- CREDENCIALES PRINCIPALES -->
            <div class="row-2">
              <mat-form-field appearance="outline" subscriptSizing="dynamic">
                <mat-label>Correo electronico</mat-label>
                <mat-icon matPrefix>mail_outline</mat-icon>
                <input matInput type="email" name="reg_email" autocomplete="off" formControlName="correo" placeholder="taller@empresa.pe">
              </mat-form-field>

              <mat-form-field appearance="outline" subscriptSizing="dynamic">
                <mat-label>Telefono (9 digitos)</mat-label>
                <mat-icon matPrefix>phone</mat-icon>
                <input matInput type="tel" inputmode="numeric" name="reg_phone" autocomplete="off" formControlName="telefono" maxlength="9" placeholder="987654321">
              </mat-form-field>
            </div>

            <mat-form-field appearance="outline" subscriptSizing="dynamic" class="full-w">
              <mat-label>Contraseña (min. 6 caracteres)</mat-label>
              <mat-icon matPrefix>lock_outline</mat-icon>
              <input matInput [type]="hidePass() ? 'password' : 'text'" name="reg_new_password" autocomplete="new-password" formControlName="contrasena" placeholder="Crea una contraseña segura">
              <button mat-icon-button matSuffix type="button" (click)="hidePass.set(!hidePass())" aria-label="Mostrar contraseña">
                <mat-icon>{{ hidePass() ? 'visibility' : 'visibility_off' }}</mat-icon>
              </button>
            </mat-form-field>

            <!-- CAMPOS DINAMICOS FABRICANTE -->
            @if (form.value.rol === 'FABRICANTE') {
              <div class="dynamic-group">
                <span class="group-tag">Datos del Taller Textil</span>
                <div class="row-2">
                  <mat-form-field appearance="outline" subscriptSizing="dynamic">
                    <mat-label>RUC (11 digitos)</mat-label>
                    <input matInput name="reg_ruc" autocomplete="off" formControlName="ruc" maxlength="11" placeholder="20601234999">
                  </mat-form-field>
                  <mat-form-field appearance="outline" subscriptSizing="dynamic">
                    <mat-label>Distrito Lima</mat-label>
                    <mat-select formControlName="distrito">
                      @for (d of distritos; track d) {
                        <mat-option [value]="d">{{ d }}</mat-option>
                      }
                    </mat-select>
                  </mat-form-field>
                </div>
                <div class="row-2">
                  <mat-form-field appearance="outline" subscriptSizing="dynamic">
                    <mat-label>Razon Social</mat-label>
                    <input matInput name="reg_razon" autocomplete="off" formControlName="razonSocial" placeholder="Confecciones Gamarra S.A.C.">
                  </mat-form-field>
                  <mat-form-field appearance="outline" subscriptSizing="dynamic">
                    <mat-label>Direccion del Taller</mat-label>
                    <input matInput name="reg_dir_taller" autocomplete="off" formControlName="direccionTaller" placeholder="Jr. Gamarra 1120">
                  </mat-form-field>
                </div>
              </div>
            }

            <!-- CAMPOS DINAMICOS COMPRADOR -->
            @if (form.value.rol === 'COMPRADOR') {
              <div class="dynamic-group">
                <span class="group-tag">Datos del Comprador / Revendedor</span>
                <div class="row-2">
                  <mat-form-field appearance="outline" subscriptSizing="dynamic">
                    <mat-label>Nombre Completo</mat-label>
                    <input matInput name="reg_nombre" autocomplete="off" formControlName="nombreCompleto" placeholder="Luis Ramirez">
                  </mat-form-field>
                  <mat-form-field appearance="outline" subscriptSizing="dynamic">
                    <mat-label>DNI o RUC</mat-label>
                    <input matInput name="reg_dni" autocomplete="off" formControlName="dniORuc" maxlength="11" placeholder="74859612">
                  </mat-form-field>
                </div>
                <mat-form-field appearance="outline" subscriptSizing="dynamic" class="full-w">
                  <mat-label>Direccion de Entrega en Lima</mat-label>
                  <input matInput name="reg_dir_entrega" autocomplete="off" formControlName="direccionEntrega" placeholder="Av. Larco 450, Miraflores">
                </mat-form-field>
              </div>
            }

            <button mat-flat-button class="tc-btn-primary submit-btn" type="submit" [disabled]="loading()">
              @if (loading()) {
                <mat-spinner diameter="20"></mat-spinner>
              } @else {
                Crear cuenta ahora
              }
            </button>
          </form>

          <a routerLink="/" class="back-home">← Volver a la pagina principal de TextilClear</a>
        </div>
      </section>
    </div>
  `,
  styles: [`
    .auth-shell {
      display: grid;
      grid-template-columns: 52% 48%;
      min-height: 100vh;
      background: #ffffff;
    }
    .auth-left {
      position: relative;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      padding: 48px 8%;
      color: #ffffff;
      background:
        radial-gradient(circle at 14% 12%, rgba(116, 131, 216, 0.42) 0%, transparent 34%),
        linear-gradient(140deg, #1b2554 0%, #26367a 52%, #202e68 100%);
    }
    .deco-circle { position: absolute; border-radius: 50%; pointer-events: none; }
    .c1 { width: 460px; height: 460px; top: -240px; right: -160px; background: rgba(255,255,255,0.04); }
    .c2 { width: 360px; height: 360px; bottom: -180px; left: -140px; background: rgba(233,104,64,0.14); }
    .deco-arc {
      position: absolute; width: 680px; height: 820px; border-radius: 50%;
      border: 1px solid rgba(255,255,255,0.08); transform: rotate(-22deg); pointer-events: none;
    }
    .a1 { top: 90px; left: -340px; }
    .a2 { top: 150px; left: -280px; }

    .left-inner { position: relative; z-index: 2; max-width: 520px; margin: auto 0; }
    .auth-brand {
      display: inline-flex; align-items: center; gap: 10px;
      color: #fff; text-decoration: none; font-family: 'Poppins', sans-serif;
      font-size: 24px; font-weight: 800; letter-spacing: -0.6px; margin-bottom: 40px;
    }
    .brand-mark {
      width: 36px; height: 36px; border-radius: 10px;
      background: linear-gradient(135deg, #e96840 0%, #f3825c 100%);
      display: grid; place-items: center; color: #fff;
    }
    .auth-brand .accent { color: #f58059; }

    .logo-symbol { position: relative; width: 54px; height: 54px; margin-bottom: 24px; }
    .logo-symbol span {
      position: absolute; top: 50%; left: 50%; width: 8px; height: 50px;
      border-radius: 8px; background: rgba(255,255,255,0.92); transform-origin: center;
    }
    .logo-symbol span:nth-child(1) { transform: translate(-50%,-50%) rotate(0deg); }
    .logo-symbol span:nth-child(2) { transform: translate(-50%,-50%) rotate(60deg); }
    .logo-symbol span:nth-child(3) { transform: translate(-50%,-50%) rotate(120deg); }
    .logo-symbol span:nth-child(4) { transform: translate(-50%,-50%) rotate(180deg); }
    .logo-symbol span:nth-child(5) { transform: translate(-50%,-50%) rotate(240deg); background: #f07048; }
    .logo-symbol span:nth-child(6) { transform: translate(-50%,-50%) rotate(300deg); }

    .auth-left h1 {
      color: #ffffff !important; font-size: clamp(36px, 4vw, 52px);
      line-height: 1.06; letter-spacing: -1.5px; margin: 0 0 16px;
    }
    .left-desc { margin: 0 0 32px; color: rgba(232, 238, 255, 0.88); font-size: 15.5px; line-height: 1.6; }
    .left-benefits { display: flex; flex-direction: column; gap: 16px; }
    .benefit-row { display: flex; align-items: center; gap: 14px; }
    .b-ico {
      width: 38px; height: 38px; border-radius: 50%; background: var(--tc-orange);
      display: grid; place-items: center; flex-shrink: 0; color: #fff;
      box-shadow: 0 6px 14px rgba(233,104,64,0.35);
    }
    .b-ico mat-icon { font-size: 19px; width: 19px; height: 19px; }
    .benefit-row strong { display: block; font-size: 13.5px; color: #fff; }
    .benefit-row small { display: block; font-size: 12px; color: rgba(220,228,250,0.75); }

    .left-footer {
      position: relative; z-index: 2; display: flex; justify-content: space-between;
      align-items: center; font-size: 12px; color: rgba(255,255,255,0.62); padding-top: 24px;
    }
    .left-footer a { color: #ffd7c9; font-weight: 600; text-decoration: none; }

    /* PANEL DERECHO IDENTICO AL LOGIN */
    .auth-right {
      display: flex; align-items: center; justify-content: center;
      padding: 36px clamp(22px, 4.5vw, 52px); background: #ffffff;
    }
    .form-wrap { width: min(490px, 100%); }
    .mobile-brand {
      display: none; margin-bottom: 20px; font-family: 'Poppins', sans-serif;
      font-size: 24px; font-weight: 800; color: var(--tc-indigo-deep); text-decoration: none;
    }
    .mobile-brand span { color: var(--tc-orange); }
    .form-wrap h2 { margin: 0 0 6px; font-size: 29px; letter-spacing: -0.8px; color: var(--tc-indigo-deep); }
    .auth-intro { margin: 0 0 22px; color: var(--tc-muted); font-size: 13.5px; }
    .auth-intro a { color: var(--tc-orange); font-weight: 700; text-decoration: none; }
    .auth-intro a:hover { text-decoration: underline; }

    .auth-form { display: flex; flex-direction: column; gap: 14px; }
    .role-label { font-size: 12px; font-weight: 700; color: var(--tc-indigo-deep); margin-bottom: -6px; }
    .role-cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
    .role-card {
      display: flex; flex-direction: column; align-items: center; gap: 3px;
      padding: 12px 8px; border-radius: 12px; border: 1.5px solid #dfe4f0;
      background: #fafbfe; cursor: pointer; transition: all 0.18s ease;
    }
    .role-card mat-icon { color: var(--tc-indigo); font-size: 22px; width: 22px; height: 22px; margin-bottom: 2px; }
    .role-card strong { font-size: 12.5px; color: var(--tc-indigo-deep); }
    .role-card small { font-size: 10.5px; color: var(--tc-muted); }
    .role-card:hover { border-color: var(--tc-indigo); }
    .role-card.active {
      border-color: var(--tc-orange);
      background: #fff5f1;
      box-shadow: 0 4px 12px rgba(233, 104, 64, 0.15);
    }
    .role-card.active mat-icon { color: var(--tc-orange); }

    .row-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .full-w { width: 100%; }
    .dynamic-group {
      display: flex; flex-direction: column; gap: 12px;
      padding: 14px; border-radius: 12px; background: #f6f8fd; border: 1px solid var(--tc-border);
    }
    .group-tag {
      font-size: 11px; font-weight: 700; letter-spacing: 0.5px;
      text-transform: uppercase; color: var(--tc-indigo);
    }
    .submit-btn { width: 100%; height: 48px !important; font-size: 14.5px !important; margin-top: 4px; }

    .back-home {
      display: block; text-align: center; margin-top: 20px;
      font-size: 12.5px; font-weight: 600; color: var(--tc-indigo); text-decoration: none;
    }
    .back-home:hover { color: var(--tc-orange); }

    @media (max-width: 960px) {
      .auth-shell { grid-template-columns: 1fr; }
      .auth-left { display: none; }
      .mobile-brand { display: inline-block; }
    }
    @media (max-width: 560px) {
      .row-2, .role-cards { grid-template-columns: 1fr; }
    }
  `]
})
export class RegisterComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly snack = inject(MatSnackBar);

  readonly loading = signal(false);
  readonly hidePass = signal(true);
  readonly distritos = ['La Victoria', 'San Juan de Lurigancho', 'Los Olivos', 'San Borja', 'San Isidro', 'Miraflores', 'Santiago de Surco', 'Chorrillos', 'Ate', 'Cercado de Lima'];

  readonly form = this.fb.nonNullable.group({
    rol: ['FABRICANTE' as 'FABRICANTE' | 'COMPRADOR' | 'CONDUCTOR', Validators.required],
    correo: ['', [Validators.required, Validators.email]],
    contrasena: ['', [Validators.required, Validators.minLength(6)]],
    telefono: ['', [Validators.required, Validators.pattern(/^[0-9]{9}$/)]],
    ruc: [''],
    razonSocial: [''],
    direccionTaller: [''],
    distrito: ['La Victoria'],
    nombreCompleto: [''],
    dniORuc: [''],
    direccionEntrega: ['']
  });

  setRol(rol: 'FABRICANTE' | 'COMPRADOR' | 'CONDUCTOR'): void {
    this.form.patchValue({ rol });
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.snack.open('Verifica los campos obligatorios (correo valido, contraseña min. 6 y telefono de 9 digitos)', 'OK', { duration: 3500 });
      return;
    }
    this.loading.set(true);
    const val = this.form.getRawValue() as RegisterRequest;
    this.auth.register(val).subscribe({
      next: () => {
        this.loading.set(false);
        this.snack.open('¡Cuenta creada exitosamente! Bienvenido a TextilClear.', 'OK', { duration: 3000 });
        this.router.navigate([val.rol === 'CONDUCTOR' ? '/logistica' : '/dashboard']);
      },
      error: (err) => {
        this.loading.set(false);
        this.snack.open(err.error?.message || 'Error al registrar cuenta', 'Cerrar', { duration: 4000 });
      }
    });
  }
}

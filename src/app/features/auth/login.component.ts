import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatSnackBarModule,
    MatProgressSpinnerModule
  ],
  template: `
    <div class="auth-shell">
      <!-- PANEL IZQUIERDO ARQUITECTONICO -->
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

          <h1>Hola,<br>TextilClear</h1>

          <p class="left-desc">
            Convierte tu sobrestock textil en liquidez inmediata y abastece tu negocio
            directamente desde talleres verificados en Lima.
          </p>

          <div class="left-benefits">
            <div class="benefit-row">
              <span class="b-ico"><mat-icon>auto_awesome</mat-icon></span>
              <div>
                <strong>Precio sugerido con IA</strong>
                <small>Rango optimo segun material, volumen y tipo de cambio en vivo.</small>
              </div>
            </div>
            <div class="benefit-row">
              <span class="b-ico"><mat-icon>shield</mat-icon></span>
              <div>
                <strong>Pago protegido en custodia (Escrow)</strong>
                <small>El dinero se libera solo al confirmar la entrega conforme.</small>
              </div>
            </div>
            <div class="benefit-row">
              <span class="b-ico"><mat-icon>route</mat-icon></span>
              <div>
                <strong>Despacho optimizado en Lima</strong>
                <small>Rutas inteligentes desde Gamarra y seguimiento en mapa.</small>
              </div>
            </div>
          </div>
        </div>

        <div class="left-footer">
          <span>© 2026 TextilClear · Lima, Peru</span>
          <a routerLink="/">← Volver al Inicio</a>
        </div>
      </section>

      <!-- PANEL DERECHO BLANCO LIMPIO -->
      <section class="auth-right">
        <div class="form-wrap">
          <a routerLink="/" class="mobile-brand">Textil<span>Clear</span></a>

          <h2>¡Bienvenido de nuevo!</h2>
          <p class="auth-intro">
            ¿Aun no tienes una cuenta?
            <a routerLink="/auth/register">Crea una cuenta ahora</a>
          </p>

          <form [formGroup]="form" (ngSubmit)="submit()" class="auth-form">
            <mat-form-field appearance="outline" subscriptSizing="dynamic" class="full-w">
              <mat-label>Correo electronico</mat-label>
              <mat-icon matPrefix>mail_outline</mat-icon>
              <input matInput type="email" formControlName="correo" autocomplete="email" placeholder="nombre@empresa.pe">
              @if (form.get('correo')?.hasError('required')) {
                <mat-error>El correo es obligatorio</mat-error>
              }
              @if (form.get('correo')?.hasError('email')) {
                <mat-error>Formato de correo invalido</mat-error>
              }
            </mat-form-field>

            <mat-form-field appearance="outline" subscriptSizing="dynamic" class="full-w">
              <mat-label>Contraseña</mat-label>
              <mat-icon matPrefix>lock_outline</mat-icon>
              <input matInput [type]="hidePass() ? 'password' : 'text'" formControlName="contrasena" autocomplete="current-password" placeholder="Ingresa tu contraseña">
              <button mat-icon-button matSuffix type="button" (click)="hidePass.set(!hidePass())" aria-label="Mostrar contraseña">
                <mat-icon>{{ hidePass() ? 'visibility' : 'visibility_off' }}</mat-icon>
              </button>
              @if (form.get('contrasena')?.hasError('required')) {
                <mat-error>Ingresa tu contraseña</mat-error>
              }
            </mat-form-field>

            <button mat-flat-button class="tc-btn-primary submit-btn" type="submit" [disabled]="loading()">
              @if (loading()) {
                <mat-spinner diameter="20"></mat-spinner>
              } @else {
                Iniciar sesion
              }
            </button>
          </form>

          <div class="trust-strip">
            <mat-icon>verified_user</mat-icon>
            <span>Conexion cifrada y proteccion de pagos en custodia Escrow</span>
          </div>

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

    /* PANEL DERECHO */
    .auth-right {
      display: flex; align-items: center; justify-content: center;
      padding: 40px clamp(24px, 5vw, 56px); background: #ffffff;
    }
    .form-wrap { width: min(440px, 100%); }
    .mobile-brand {
      display: none; margin-bottom: 24px; font-family: 'Poppins', sans-serif;
      font-size: 24px; font-weight: 800; color: var(--tc-indigo-deep); text-decoration: none;
    }
    .mobile-brand span { color: var(--tc-orange); }
    .form-wrap h2 { margin: 0 0 6px; font-size: 30px; letter-spacing: -0.8px; color: var(--tc-indigo-deep); }
    .auth-intro { margin: 0 0 28px; color: var(--tc-muted); font-size: 13.5px; }
    .auth-intro a { color: var(--tc-orange); font-weight: 700; text-decoration: none; }
    .auth-intro a:hover { text-decoration: underline; }

    .auth-form { display: flex; flex-direction: column; gap: 16px; }
    .full-w { width: 100%; }
    .submit-btn { width: 100%; height: 48px !important; font-size: 14.5px !important; margin-top: 4px; }

    .trust-strip {
      display: flex; align-items: center; justify-content: center; gap: 8px;
      margin-top: 24px; padding: 11px 14px; border-radius: 10px;
      background: #f5f7fc; border: 1px solid var(--tc-border);
      color: var(--tc-muted); font-size: 12px; font-weight: 500;
    }
    .trust-strip mat-icon { color: var(--tc-green); font-size: 18px; width: 18px; height: 18px; }

    .back-home {
      display: block; text-align: center; margin-top: 22px;
      font-size: 12.5px; font-weight: 600; color: var(--tc-indigo); text-decoration: none;
    }
    .back-home:hover { color: var(--tc-orange); }

    @media (max-width: 960px) {
      .auth-shell { grid-template-columns: 1fr; }
      .auth-left { display: none; }
      .mobile-brand { display: inline-block; }
    }
  `]
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly snack = inject(MatSnackBar);

  readonly hidePass = signal(true);
  readonly loading = signal(false);

  readonly form = this.fb.nonNullable.group({
    correo: ['', [Validators.required, Validators.email]],
    contrasena: ['', Validators.required]
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    this.auth.login(this.form.getRawValue()).subscribe({
      next: (res) => {
        this.loading.set(false);
        this.snack.open(`Bienvenido, ${res.nombreVisible || res.correo} (${res.rol})`, 'OK', { duration: 3000 });
        this.router.navigate([res.rol === 'CONDUCTOR' ? '/logistica' : '/dashboard']);
      },
      error: (err) => {
        this.loading.set(false);
        this.snack.open(err.error?.message || 'Correo o contraseña incorrectos. Verifica tus datos.', 'Cerrar', { duration: 4000 });
      }
    });
  }
}

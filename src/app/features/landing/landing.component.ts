import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ApiService } from '../../core/services/api.service';
import { API_URL, AuthService } from '../../core/services/auth.service';
import { I18nService } from '../../core/services/i18n.service';
import { Lote } from '../../core/models/textilclear.models';
import { TermsDialogComponent } from '../../layout/terms-dialog/terms-dialog.component';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, MatButtonModule, MatIconModule, MatDialogModule, MatSnackBarModule],
  template: `
    <div class="lp-root">
      <!-- HEADER STICKY -->
      <header class="lp-header" role="banner">
        <div class="lp-container lp-header-inner">
          <a routerLink="/" class="lp-brand" aria-label="TextilClear Inicio">
            <span class="lp-brand-mark"><mat-icon>checkroom</mat-icon></span>
            <span>Textil<span class="accent">Clear</span></span>
          </a>

          <button type="button" class="lp-menu-btn" (click)="menuOpen.set(!menuOpen())" aria-label="Abrir menu">
            <mat-icon>{{ menuOpen() ? 'close' : 'menu' }}</mat-icon>
          </button>

          <nav class="lp-nav" [class.open]="menuOpen()" aria-label="Navegacion principal">
            <a href="#inicio" (click)="menuOpen.set(false)">{{ isEn() ? 'Home' : 'Inicio' }}</a>
            <a href="#como-funciona" (click)="menuOpen.set(false)">{{ isEn() ? 'How it works' : 'Como funciona' }}</a>
            <a href="#lotes-vivo" (click)="menuOpen.set(false)">{{ isEn() ? 'Live Catalog' : 'Lotes en vivo' }}</a>
            <a href="#confeccionistas" (click)="menuOpen.set(false)">{{ isEn() ? 'Manufacturers' : 'Confeccionistas' }}</a>
            <a href="#compradores" (click)="menuOpen.set(false)">{{ isEn() ? 'Buyers' : 'Compradores' }}</a>
            <a href="#contacto" (click)="menuOpen.set(false)">{{ isEn() ? 'Contact' : 'Contacto' }}</a>
          </nav>

          <div class="lp-actions">
            <button type="button" class="lp-chip-btn" (click)="i18n.toggleCurrency()" title="PEN / USD">
              <mat-icon>currency_exchange</mat-icon> {{ i18n.currency() }}
            </button>
            <button type="button" class="lp-chip-btn" (click)="i18n.toggleLang()" title="Idioma">
              <mat-icon>translate</mat-icon> {{ i18n.lang().toUpperCase() }}
            </button>

            @if (auth.isAuthenticated()) {
              <a mat-flat-button class="tc-btn-primary" routerLink="/dashboard">
                <mat-icon>dashboard</mat-icon> {{ isEn() ? 'Open Dashboard' : 'Ir a mi Panel' }}
              </a>
            } @else {
              <a mat-stroked-button class="lp-login-btn" routerLink="/auth/login">
                {{ isEn() ? 'Sign in' : 'Ingresar' }}
              </a>
              <a mat-flat-button class="tc-btn-primary" routerLink="/auth/register">
                {{ isEn() ? 'Sign up free' : 'Registrate gratis' }}
              </a>
            }
          </div>
        </div>
      </header>

      <!-- HERO ARQUITECTONICO -->
      <section class="lp-hero" id="inicio">
        <div class="lp-glow lp-glow-1"></div>
        <div class="lp-glow lp-glow-2"></div>
        <div class="lp-arc lp-arc-1"></div>
        <div class="lp-arc lp-arc-2"></div>

        <div class="lp-container lp-hero-grid">
          <div class="lp-hero-copy">
            <span class="lp-eyebrow">
              <mat-icon>bolt</mat-icon>
              {{ isEn() ? 'Daily flash deals in Lima & Gamarra' : 'Ofertas relampago todos los dias en Lima y Gamarra' }}
            </span>

            <h1>
              {{ isEn() ? 'Turn your textile overstock into immediate cash flow' : 'Convierte tu sobrestock textil en liquidez inmediata' }}
            </h1>

            <p class="lp-hero-lead">
              {{ isEn()
                ? 'Connect directly with verified workshops and wholesale resellers. AI-suggested liquidation prices, protected Escrow payments, and optimized delivery routes in Lima.'
                : 'Conecta talleres de confeccion con revendedores verificados a precio de fabrica. Precio sugerido con IA, custodia segura Escrow y rutas optimizadas en Lima Metropolitana.' }}
            </p>

            <div class="lp-hero-ctas">
              <a mat-flat-button class="tc-btn-primary lp-cta-lg" routerLink="/catalogo">
                <mat-icon>storefront</mat-icon>
                {{ isEn() ? 'Explore Live Catalog' : 'Explorar Catalogo en Vivo' }}
              </a>
              <a mat-stroked-button class="lp-cta-ghost lp-cta-lg" routerLink="/auth/register">
                <mat-icon>rocket_launch</mat-icon>
                {{ isEn() ? 'Create Free Account' : 'Crear Cuenta Gratis' }}
              </a>
            </div>

            <div class="lp-hero-stats">
              <div class="lp-stat">
                <strong>{{ lotes().length || 8 }}+</strong>
                <span>{{ isEn() ? 'Active verified lots' : 'Lotes activos verificados' }}</span>
              </div>
              <div class="lp-stat">
                <strong>100%</strong>
                <span>{{ isEn() ? 'Escrow protected' : 'Custodia Escrow' }}</span>
              </div>
              <div class="lp-stat">
                <strong>S/ {{ penPerUsd() }}</strong>
                <span>{{ isEn() ? 'Live USD rate' : 'Tipo de cambio USD' }}</span>
              </div>
            </div>
          </div>

          <div class="lp-hero-visual">
            <div class="lp-showcase-card">
              <div class="lp-showcase-head">
                <span class="tc-pill orange"><mat-icon>bolt</mat-icon> -20% RELAMPAGO</span>
                <span class="tc-pill green"><mat-icon>verified</mat-icon> Taller Verificado</span>
              </div>

              <div class="lp-showcase-art">
                <img src="/images/tela.png" alt="Saldos de telas y prendas TextilClear" class="lp-art-img">
                <div class="lp-floating-tag">
                  <small>Lote Algodon Pima · 200 u.</small>
                  <strong>{{ i18n.formatMoney(3700) }}</strong>
                  <span class="tc-inline-row"><mat-icon class="tc-inline-ico">auto_awesome</mat-icon> Precio IA: -15% vs mercado</span>
                </div>
              </div>

              <div class="lp-showcase-foot">
                <div>
                  <mat-icon>shield</mat-icon>
                  <span>Dinero retenido hasta entrega conforme</span>
                </div>
                <a routerLink="/catalogo">Ver lote →</a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- COMO FUNCIONA -->
      <section class="lp-section lp-bg-white" id="como-funciona">
        <div class="lp-container">
          <div class="lp-section-head">
            <span class="lp-kicker">PROCESO SIMPLE</span>
            <h2>{{ isEn() ? 'How TextilClear Works' : '¿Como funciona TextilClear?' }}</h2>
            <p>{{ isEn() ? 'Sell or buy surplus textile lots in Lima in three verified steps' : 'Vende o compra saldos textiles en Lima Metropolitana en tres simples pasos' }}</p>
          </div>

          <div class="lp-steps-grid">
            <article class="lp-step">
              <div class="lp-step-num">01</div>
              <div class="lp-step-icon indigo"><mat-icon>add_business</mat-icon></div>
              <h3>Publica tu lote verificado</h3>
              <p>Valida tu taller con ficha RUC, sube fotos de tus prendas o rollos de tela y define cantidad y distrito.</p>
            </article>

            <article class="lp-step">
              <div class="lp-step-num">02</div>
              <div class="lp-step-icon orange"><mat-icon>auto_awesome</mat-icon></div>
              <h3>Recibe precio sugerido por IA</h3>
              <p>Nuestro modelo analiza material, volumen y tipo de cambio en vivo para recomendarte el rango ideal de liquidacion.</p>
            </article>

            <article class="lp-step">
              <div class="lp-step-num">03</div>
              <div class="lp-step-icon green"><mat-icon>verified_user</mat-icon></div>
              <h3>Despacha y cobra con Escrow</h3>
              <p>El pago queda en custodia protegida y se libera automaticamente al fabricante cuando el comprador confirma la recepcion.</p>
            </article>
          </div>
        </div>
      </section>

      <!-- LOTES EN VIVO DESDE POSTGRESQL -->
      <section class="lp-section lp-bg-soft" id="lotes-vivo">
        <div class="lp-container">
          <div class="lp-section-head">
            <span class="lp-kicker">CATALOGO EN TIEMPO REAL</span>
            <h2>{{ isEn() ? 'Featured Overstock Lots' : 'Lotes de Sobrestock Destacados' }}</h2>
            <p>{{ isEn() ? 'Live verified inventory directly from workshops in Lima and Gamarra' : 'Inventario actualizado en tiempo real desde talleres verificados de Lima y Gamarra' }}</p>
          </div>

          <div class="lp-lots-grid">
            @for (lot of lotes().slice(0, 3); track lot.id) {
              <article class="lp-lot-card">
                <div class="lp-lot-media">
                  <img [src]="lot.imagenes[0] || '/images/prendas.png'" (error)="onImgError($event)" [alt]="lot.titulo">
                  @if (lot.ofertaActiva && !lot.ofertaActiva.estaExpirada) {
                    <span class="tc-pill orange lp-badge-l"><mat-icon>bolt</mat-icon> -{{ lot.ofertaActiva.porcentajeDescuento }}%</span>
                  }
                  @if (lot.fabricanteVerificado) {
                    <span class="tc-pill green lp-badge-r"><mat-icon>verified</mat-icon> Verificado</span>
                  }
                </div>
                <div class="lp-lot-body">
                  <div class="lp-lot-meta">
                    <span>{{ lot.material }} · {{ lot.cantidad }} u.</span>
                    <span class="tc-inline-row"><mat-icon class="tc-inline-ico">location_on</mat-icon> {{ lot.distritoFabricante }}</span>
                  </div>
                  <h3>{{ lot.titulo }}</h3>
                  <small class="lp-seller">{{ lot.razonSocialFabricante }}</small>
                  <div class="lp-lot-bottom">
                    <div>
                      <strong class="lp-price">{{ i18n.formatMoney(lot.precioUnitario) }}</strong>
                      <small> / unidad</small>
                    </div>
                    <a mat-flat-button class="tc-btn-indigo" routerLink="/catalogo">Ver detalle</a>
                  </div>
                </div>
              </article>
            }
          </div>

          <div class="lp-center-cta">
            <a mat-flat-button class="tc-btn-primary lp-cta-lg" routerLink="/catalogo">
              <mat-icon>grid_view</mat-icon> Ver todo el catalogo ({{ lotes().length }} lotes disponibles)
            </a>
          </div>
        </div>
      </section>

      <!-- PARA CONFECCIONISTAS -->
      <section class="lp-section lp-bg-white" id="confeccionistas">
        <div class="lp-container lp-split-grid">
          <div class="lp-visual-panel indigo-tint">
            <img src="/images/rollos-colores.png" alt="Rollos de tela sobrestock" class="lp-panel-img">
          </div>

          <div class="lp-copy-col">
            <span class="lp-kicker">PARA TALLERES Y PYMES</span>
            <h2>Liquida tu sobrestock en hasta 72 horas sin regalar tu margen</h2>
            <p>
              Activa ofertas relampago que notifican automaticamente a compradores interesados en tus telas,
              recibe sugerencias inteligentes de precio con IA y descarga reportes ejecutivos en PDF y Excel.
            </p>

            <div class="lp-ai-widget">
              <div class="lp-ai-top">
                <div>
                  <small>Simulador IA · Algodon Pima (200 u.)</small>
                  <strong>S/ 16.50 – 19.20 / u.</strong>
                </div>
                <button mat-flat-button class="tc-btn-green" type="button" (click)="aiApplied.set(true)">
                  <mat-icon>{{ aiApplied() ? 'check' : 'auto_awesome' }}</mat-icon>
                  {{ aiApplied() ? 'Aplicado' : 'Usar precio IA' }}
                </button>
              </div>
              <svg viewBox="0 0 420 90" class="lp-spark" aria-hidden="true">
                <polyline points="8,76 68,58 128,64 188,38 248,44 308,20 364,12 412,5"
                  fill="none" stroke="#e96840" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
              @if (aiApplied()) {
                <p class="lp-ai-msg tc-inline-row"><mat-icon class="tc-inline-ico">check_circle</mat-icon> Rango optimo seleccionado. <a routerLink="/publicar-lote">Publicar lote ahora &rarr;</a></p>
              }
            </div>
          </div>
        </div>
      </section>

      <!-- PARA COMPRADORES -->
      <section class="lp-section lp-bg-soft" id="compradores">
        <div class="lp-container">
          <div class="lp-split-grid">
            <div class="lp-copy-col">
              <span class="lp-kicker">PARA REVENDEDORES Y COMERCIANTES</span>
              <h2>Abastece tu negocio directo de talleres verificados en Lima</h2>
              <p>
                Filtra por tipo de tela, distrito, cantidad minima y ofertas relampago. Revisa reputacion en estrellas
                de compras verificadas y haz seguimiento en mapa en tiempo real hasta tu puerta.
              </p>

              <div class="lp-escrow-card">
                <div class="lp-shield"><mat-icon>verified_user</mat-icon></div>
                <div>
                  <strong>Pago Protegido en Custodia (Escrow)</strong>
                  <p>Tu dinero permanece retenido de forma segura y solo se libera cuando confirmas que recibiste el lote conforme.</p>
                </div>
              </div>
            </div>

            <div class="lp-visual-panel coral-tint">
              <img src="/images/prendas.png" alt="Prendas textiles por lote" class="lp-panel-img">
            </div>
          </div>
        </div>
      </section>

      <!-- CONTACTO CONECTADO A POSTGRESQL -->
      <section class="lp-section lp-bg-white" id="contacto">
        <div class="lp-container lp-contact-wrap">
          <div class="lp-section-head">
            <span class="lp-kicker">SOPORTE DIRECTO</span>
            <h2>¿Tienes consultas sobre TextilClear?</h2>
            <p>Escribenos y nuestro equipo de asesoria textil B2B te respondera a la brevedad</p>
          </div>

          <form class="lp-contact-form" (ngSubmit)="enviarContacto()">
            <div class="lp-form-row">
              <input type="text" [(ngModel)]="contact.nombre" name="nombre" placeholder="Nombre completo" required>
              <input type="email" [(ngModel)]="contact.correo" name="correo" placeholder="Correo electronico" required>
            </div>
            <input type="text" [(ngModel)]="contact.asunto" name="asunto" placeholder="Asunto" required>
            <textarea [(ngModel)]="contact.mensaje" name="mensaje" rows="4" placeholder="Cuentanos sobre tu taller o compra de lotes..." required></textarea>
            <button mat-flat-button class="tc-btn-primary lp-cta-lg" type="submit" [disabled]="sendingContact()">
              <mat-icon>send</mat-icon>
              {{ sendingContact() ? 'Enviando...' : 'Enviar mensaje' }}
            </button>
          </form>
        </div>
      </section>

      <!-- FOOTER -->
      <footer class="lp-footer" role="contentinfo">
        <div class="lp-container lp-footer-inner">
          <a routerLink="/" class="lp-brand lp-brand-white">
            <span class="lp-brand-mark"><mat-icon>checkroom</mat-icon></span>
            <span>Textil<span class="accent">Clear</span></span>
          </a>

          <nav class="lp-footer-nav">
            <a routerLink="/catalogo">Catalogo</a>
            <span>·</span>
            <a routerLink="/ofertas-relampago">Ofertas</a>
            <span>·</span>
            <a routerLink="/resenas">Reseñas</a>
            <span>·</span>
            <button type="button" class="lp-terms-btn" (click)="openTerms()">Terminos y Condiciones</button>
          </nav>

          <small>© 2026 TextilClear · Todos los derechos reservados</small>
        </div>
      </footer>
    </div>
  `,
  styles: [`
    .lp-root { min-height: 100vh; background: #fff; color: var(--tc-text); }
    .lp-container { max-width: 1240px; margin: 0 auto; padding: 0 clamp(18px, 4vw, 40px); }

    /* HEADER */
    .lp-header {
      position: sticky; top: 0; z-index: 100;
      background: rgba(255, 255, 255, 0.94);
      backdrop-filter: blur(12px);
      border-bottom: 1px solid var(--tc-border);
    }
    .lp-header-inner {
      min-height: 72px; display: flex; align-items: center; justify-content: space-between; gap: 16px;
    }
    .lp-brand {
      display: inline-flex; align-items: center; gap: 10px;
      font-family: 'Poppins', sans-serif; font-weight: 800; font-size: 21px;
      color: var(--tc-indigo-deep); text-decoration: none; letter-spacing: -0.5px;
    }
    .lp-brand-white { color: #fff; }
    .lp-brand-mark {
      width: 34px; height: 34px; border-radius: 10px;
      background: linear-gradient(135deg, #e96840 0%, #f3825c 100%);
      display: grid; place-items: center; color: #fff;
    }
    .lp-brand-mark mat-icon { font-size: 19px; width: 19px; height: 19px; }
    .lp-brand .accent { color: var(--tc-orange); }
    .lp-nav { display: flex; align-items: center; gap: 18px; }
    .lp-nav a {
      text-decoration: none; color: var(--tc-text); font-size: 13.5px; font-weight: 500;
      transition: color 0.2s; white-space: nowrap;
    }
    .lp-nav a:hover { color: var(--tc-orange); }
    .lp-actions { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }
    .lp-actions a, .lp-actions button { white-space: nowrap; }
    .lp-chip-btn {
      display: inline-flex; align-items: center; gap: 4px;
      height: 36px; padding: 0 11px; border-radius: 9px;
      border: 1px solid var(--tc-border); background: #f8f9fd;
      color: var(--tc-indigo-deep); font-size: 12px; font-weight: 700; cursor: pointer;
    }
    .lp-chip-btn mat-icon { font-size: 16px; width: 16px; height: 16px; }
    .lp-login-btn { border-color: var(--tc-indigo) !important; color: var(--tc-indigo) !important; border-radius: 10px !important; }
    .lp-menu-btn {
      display: none; border: 1px solid var(--tc-border); border-radius: 8px;
      background: #f8f9fd; width: 40px; height: 40px; cursor: pointer; color: var(--tc-indigo);
    }

    /* HERO */
    .lp-hero {
      position: relative; overflow: hidden;
      padding: 76px 0 84px;
      background: linear-gradient(135deg, #18224f 0%, #263574 52%, #31438f 100%);
      color: #fff;
    }
    .lp-glow { position: absolute; border-radius: 50%; pointer-events: none; }
    .lp-glow-1 { width: 520px; height: 520px; top: -240px; left: -120px; background: radial-gradient(circle, rgba(116,131,216,0.35), transparent 65%); }
    .lp-glow-2 { width: 420px; height: 420px; bottom: -210px; right: -100px; background: radial-gradient(circle, rgba(233,104,64,0.28), transparent 65%); }
    .lp-arc {
      position: absolute; border-radius: 50%; border: 1px solid rgba(255,255,255,0.08); pointer-events: none;
    }
    .lp-arc-1 { width: 680px; height: 680px; top: -180px; right: -220px; }
    .lp-arc-2 { width: 480px; height: 480px; bottom: -260px; left: 20%; }

    .lp-hero-grid {
      position: relative; z-index: 2;
      display: grid; grid-template-columns: 1.12fr 0.88fr; gap: 48px; align-items: center;
    }
    .lp-eyebrow {
      display: inline-flex; align-items: center; gap: 6px;
      padding: 6px 14px; border-radius: 999px;
      background: rgba(233, 104, 64, 0.22); border: 1px solid rgba(233, 104, 64, 0.55);
      color: #ffd7c9; font-size: 12px; font-weight: 700; margin-bottom: 18px;
    }
    .lp-eyebrow mat-icon { font-size: 16px; width: 16px; height: 16px; color: #ff8e6b; }
    .lp-hero h1 {
      color: #fff !important; font-size: clamp(34px, 3.9vw, 50px);
      line-height: 1.1; letter-spacing: -1px; margin: 0 0 18px;
    }
    .lp-hero-lead {
      margin: 0 0 28px; font-size: 15.5px; line-height: 1.65; color: #d5ddf5; max-width: 560px;
    }
    .lp-hero-ctas { display: flex; flex-wrap: wrap; gap: 14px; margin-bottom: 32px; }
    .lp-cta-lg { height: 48px !important; padding: 0 24px !important; font-size: 14px !important; }
    .lp-cta-ghost {
      color: #fff !important; border-color: rgba(255,255,255,0.45) !important;
      border-radius: 10px !important; font-family: 'Poppins', sans-serif !important; font-weight: 600 !important;
    }
    .lp-hero-stats { display: flex; flex-wrap: wrap; gap: 16px; }
    .lp-stat {
      padding: 12px 18px; border-radius: 12px;
      background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.14);
    }
    .lp-stat strong { display: block; font-family: 'Poppins', sans-serif; font-size: 20px; color: #fff; }
    .lp-stat span { font-size: 11.5px; color: #c7d1ef; }

    /* HERO CARD */
    .lp-showcase-card {
      background: #fff; border-radius: 20px; padding: 20px;
      box-shadow: 0 24px 60px rgba(10, 15, 40, 0.38); color: var(--tc-text);
    }
    .lp-showcase-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; }
    .lp-showcase-art {
      position: relative; border-radius: 14px; background: #eef1fa; overflow: hidden;
      height: 260px;
    }
    .lp-art-img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .lp-floating-tag {
      position: absolute; bottom: 14px; right: 14px;
      background: #fff; border: 1px solid var(--tc-border); border-radius: 12px;
      padding: 10px 14px; box-shadow: 0 10px 24px rgba(27,37,84,0.14);
    }
    .lp-floating-tag small { display: block; font-size: 10.5px; color: var(--tc-muted); }
    .lp-floating-tag strong { display: block; font-family: 'Poppins', sans-serif; font-size: 20px; color: var(--tc-indigo-deep); }
    .lp-floating-tag span { font-size: 11px; color: var(--tc-green); font-weight: 700; }
    .lp-showcase-foot {
      display: flex; justify-content: space-between; align-items: center;
      margin-top: 14px; padding-top: 12px; border-top: 1px solid var(--tc-border); font-size: 12.5px;
    }
    .lp-showcase-foot div { display: flex; align-items: center; gap: 6px; color: var(--tc-green); font-weight: 600; }
    .lp-showcase-foot mat-icon { font-size: 18px; width: 18px; height: 18px; }
    .lp-showcase-foot a { color: var(--tc-orange); font-weight: 700; text-decoration: none; }

    /* SECTIONS */
    .lp-section { padding: 76px 0; }
    .lp-bg-white { background: #ffffff; }
    .lp-bg-soft { background: var(--tc-bg); }
    .lp-section-head { text-align: center; max-width: 680px; margin: 0 auto 44px; }
    .lp-kicker {
      display: inline-block; font-size: 11px; font-weight: 800; letter-spacing: 1.5px;
      color: var(--tc-orange); margin-bottom: 8px;
    }
    .lp-section-head h2 { margin: 0 0 10px; font-size: clamp(25px, 2.7vw, 34px); letter-spacing: -0.6px; }
    .lp-section-head p { margin: 0; color: var(--tc-muted); font-size: 14.5px; }

    /* STEPS */
    .lp-steps-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; }
    .lp-step {
      position: relative; padding: 28px; border-radius: 18px;
      background: #fff; border: 1px solid var(--tc-border); box-shadow: var(--tc-shadow);
      transition: transform 0.2s, box-shadow 0.2s;
    }
    .lp-step:hover { transform: translateY(-4px); box-shadow: var(--tc-shadow-hover); }
    .lp-step-num {
      position: absolute; top: 20px; right: 22px;
      font-family: 'Poppins', sans-serif; font-size: 28px; font-weight: 800; color: #eef1fb;
    }
    .lp-step-icon {
      width: 50px; height: 50px; border-radius: 14px; display: grid; place-items: center; margin-bottom: 16px;
    }
    .lp-step-icon.indigo { background: var(--tc-indigo-soft); color: var(--tc-indigo); }
    .lp-step-icon.orange { background: var(--tc-orange-soft); color: var(--tc-orange); }
    .lp-step-icon.green { background: var(--tc-green-soft); color: var(--tc-green); }
    .lp-step h3 { margin: 0 0 8px; font-size: 17px; }
    .lp-step p { margin: 0; color: var(--tc-muted); font-size: 13.5px; line-height: 1.6; }

    /* LIVE LOTS */
    .lp-lots-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; }
    .lp-lot-card {
      background: #fff; border: 1px solid var(--tc-border); border-radius: 18px;
      overflow: hidden; display: flex; flex-direction: column; box-shadow: var(--tc-shadow);
      transition: transform 0.2s, box-shadow 0.2s;
    }
    .lp-lot-card:hover { transform: translateY(-4px); box-shadow: var(--tc-shadow-hover); }
    .lp-lot-media {
      position: relative; height: 210px; background: #eef1fa; overflow: hidden;
    }
    .lp-lot-media img { width: 100%; height: 100%; object-fit: cover; display: block; transition: transform 0.35s ease; }
    .lp-lot-card:hover .lp-lot-media img { transform: scale(1.03); }
    .lp-badge-l { position: absolute; top: 12px; left: 12px; }
    .lp-badge-r { position: absolute; top: 12px; right: 12px; }
    .lp-lot-body { padding: 18px; display: flex; flex-direction: column; flex: 1; }
    .lp-lot-meta { display: flex; justify-content: space-between; font-size: 11.5px; color: var(--tc-muted); font-weight: 600; margin-bottom: 6px; }
    .lp-lot-body h3 { margin: 0 0 4px; font-size: 15.5px; line-height: 1.35; }
    .lp-seller { color: var(--tc-muted); font-size: 12px; margin-bottom: 14px; }
    .lp-lot-bottom {
      margin-top: auto; padding-top: 12px; border-top: 1px dashed var(--tc-border);
      display: flex; justify-content: space-between; align-items: center;
    }
    .lp-price { font-family: 'Poppins', sans-serif; font-size: 19px; color: var(--tc-indigo-deep); }
    .lp-center-cta { text-align: center; margin-top: 34px; }

    /* SPLIT FEATURE SECTIONS */
    .lp-split-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 48px; align-items: center; }
    .lp-visual-panel {
      border-radius: 20px; overflow: hidden;
      height: 340px; box-shadow: 0 18px 40px rgba(27, 37, 84, 0.12);
    }
    .indigo-tint { border: 1px solid #d9e0f5; }
    .coral-tint { border: 1px solid #f7d3c6; }
    .lp-panel-img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .lp-copy-col h2 { margin: 0 0 14px; font-size: clamp(23px, 2.5vw, 31px); line-height: 1.2; }
    .lp-copy-col p { margin: 0 0 22px; color: var(--tc-muted); font-size: 14.5px; line-height: 1.65; }
    .lp-ai-widget {
      background: #fff; border: 1px solid var(--tc-border); border-radius: 16px; padding: 20px;
      box-shadow: var(--tc-shadow);
    }
    .lp-ai-top { display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; }
    .lp-ai-top small { display: block; color: var(--tc-muted); font-size: 11.5px; }
    .lp-ai-top strong { font-family: 'Poppins', sans-serif; font-size: 22px; color: var(--tc-indigo-deep); }
    .lp-spark { width: 100%; height: 85px; margin-top: 10px; }
    .lp-ai-msg { margin: 8px 0 0 !important; font-size: 13px !important; color: var(--tc-green) !important; font-weight: 600; }
    .lp-ai-msg a { color: var(--tc-orange); font-weight: 700; }

    .lp-escrow-card {
      display: flex; align-items: center; gap: 16px;
      padding: 18px 20px; border-radius: 14px;
      background: #e7f5ec; border: 1px solid #9bd1b2; color: #165b36;
    }
    .lp-shield {
      width: 46px; height: 46px; border-radius: 12px; background: var(--tc-green); color: #fff;
      display: grid; place-items: center; flex-shrink: 0;
    }
    .lp-escrow-card strong { display: block; font-size: 15px; margin-bottom: 3px; }
    .lp-escrow-card p { margin: 0 !important; color: #246342 !important; font-size: 13px !important; }

    /* CONTACT */
    .lp-contact-wrap { max-width: 720px; }
    .lp-contact-form { display: grid; gap: 14px; }
    .lp-form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
    .lp-contact-form input, .lp-contact-form textarea {
      width: 100%; padding: 13px 15px; border: 1.5px solid #d7dce9; border-radius: 10px;
      font: inherit; font-size: 14px; color: var(--tc-text); background: #fafbfe; outline: none;
      transition: border-color 0.2s, background 0.2s;
    }
    .lp-contact-form input:focus, .lp-contact-form textarea:focus {
      border-color: var(--tc-indigo); background: #fff;
    }

    /* FOOTER */
    .lp-footer { background: #161f42; color: #c7d0e8; padding: 30px 0; }
    .lp-footer-inner {
      display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 16px;
    }
    .lp-footer-nav { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; font-size: 12.5px; }
    .lp-footer-nav a { color: #dbe2f5; text-decoration: none; }
    .lp-footer-nav a:hover, .lp-terms-btn:hover { color: #ff8c66; }
    .lp-terms-btn {
      background: none; border: 0; padding: 0; color: #ff8c66;
      font: inherit; font-weight: 600; cursor: pointer; text-decoration: underline;
    }

    @media (max-width: 980px) {
      .lp-menu-btn { display: inline-grid; place-items: center; }
      .lp-nav {
        display: none; position: absolute; top: 72px; left: 0; right: 0;
        flex-direction: column; align-items: flex-start; gap: 0;
        background: #fff; border-bottom: 1px solid var(--tc-border); padding: 10px 24px;
      }
      .lp-nav.open { display: flex; }
      .lp-nav a { width: 100%; padding: 10px 0; }
      .lp-hero-grid, .lp-split-grid, .lp-steps-grid, .lp-lots-grid { grid-template-columns: 1fr; }
    }
    @media (max-width: 640px) {
      .lp-actions .lp-login-btn { display: none; }
      .lp-form-row { grid-template-columns: 1fr; }
    }
  `]
})
export class LandingComponent implements OnInit {
  readonly auth = inject(AuthService);
  readonly i18n = inject(I18nService);
  private readonly api = inject(ApiService);
  private readonly http = inject(HttpClient);
  private readonly dialog = inject(MatDialog);
  private readonly snack = inject(MatSnackBar);

  readonly menuOpen = signal(false);
  readonly aiApplied = signal(false);
  readonly sendingContact = signal(false);
  readonly lotes = signal<Lote[]>([]);
  readonly penPerUsd = signal('3.73');

  contact = { nombre: '', correo: '', asunto: '', mensaje: '' };

  isEn(): boolean {
    return this.i18n.lang() === 'en';
  }

  ngOnInit(): void {
    this.api.listarLotesDisponibles().subscribe({
      next: (data) => this.lotes.set(data),
      error: () => {}
    });

    this.api.obtenerTipoCambio().subscribe({
      next: (fx) => {
        this.i18n.setUsdRate(fx.tasaUsd);
        if (fx.tasaUsd > 0) {
          this.penPerUsd.set((1 / fx.tasaUsd).toFixed(2));
        }
      },
      error: () => {}
    });
  }

  isLocalAsset(url?: string): boolean {
    return !url || url.startsWith('/images/');
  }

  onImgError(ev: Event): void {
    const img = ev.target as HTMLImageElement;
    img.src = '/images/tela.png';
    img.style.objectFit = 'contain';
  }

  enviarContacto(): void {
    if (!this.contact.nombre || !this.contact.correo || !this.contact.asunto || !this.contact.mensaje) {
      this.snack.open('Completa todos los campos del formulario de contacto', 'OK', { duration: 3000 });
      return;
    }
    this.sendingContact.set(true);
    this.http.post(`${API_URL}/contacto`, this.contact).subscribe({
      next: () => {
        this.sendingContact.set(false);
        this.snack.open('Mensaje enviado correctamente. Nuestro equipo te respondera pronto.', 'OK', { duration: 4000 });
        this.contact = { nombre: '', correo: '', asunto: '', mensaje: '' };
      },
      error: () => {
        this.sendingContact.set(false);
        this.snack.open('No se pudo enviar el mensaje en este momento. Intenta nuevamente.', 'OK', { duration: 4000 });
      }
    });
  }

  openTerms(): void {
    this.dialog.open(TermsDialogComponent, {
      width: '680px',
      maxWidth: '94vw',
      panelClass: 'tc-legal-dialog-panel'
    });
  }
}

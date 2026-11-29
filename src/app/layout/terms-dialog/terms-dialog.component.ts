import { Component } from '@angular/core';
import { MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-terms-dialog',
  standalone: true,
  imports: [MatDialogModule, MatButtonModule, MatIconModule],
  template: `
    <div class="legal-modal">
      <header class="legal-header">
        <div class="header-left">
          <span class="header-badge"><mat-icon>gavel</mat-icon></span>
          <div>
            <h2>Terminos, Condiciones y Compromiso Etico</h2>
            <p>Marco operativo, custodia Escrow y estandares de etica profesional de TextilClear</p>
          </div>
        </div>
        <button mat-icon-button mat-dialog-close class="close-btn" aria-label="Cerrar ventana">
          <mat-icon>close</mat-icon>
        </button>
      </header>

      <mat-dialog-content class="legal-body">
        <div class="clause-list">
          <article class="clause-item">
            <span class="clause-ico indigo"><mat-icon>storefront</mat-icon></span>
            <div>
              <h3>1. Proposito de la Plataforma</h3>
              <p>
                TextilClear conecta talleres de confeccion y PYMEs textiles de Lima Metropolitana con
                compradores y revendedores formales para liquidar sobrestock y saldos de produccion con
                transparencia comercial.
              </p>
            </div>
          </article>

          <article class="clause-item">
            <span class="clause-ico green"><mat-icon>verified_user</mat-icon></span>
            <div>
              <h3>2. Sistema de Pago Protegido en Custodia (Escrow)</h3>
              <p>
                Todos los pagos permanecen retenidos en garantia hasta que el comprador confirma la
                recepcion conforme del lote. Ante cualquier incidencia, los fondos se congelan mediante
                un proceso de disputa verificable.
              </p>
            </div>
          </article>

          <article class="clause-item">
            <span class="clause-ico orange"><mat-icon>policy</mat-icon></span>
            <div>
              <h3>3. Codigo de Etica Profesional (ACM / IEEE y CIP)</h3>
              <p>
                La plataforma opera bajo principios de integridad, confidencialidad y trazabilidad:
                autenticacion segura mediante tokens cifrados, proteccion criptografica de credenciales,
                registro inmutable de auditoria y control estricto de acceso por roles.
              </p>
            </div>
          </article>

          <article class="clause-item">
            <span class="clause-ico indigo"><mat-icon>lock</mat-icon></span>
            <div>
              <h3>4. Privacidad y Ley N° 29733 (Peru)</h3>
              <p>
                Los documentos RUC/DNI, datos de contacto y direcciones de despacho se utilizan
                exclusivamente para validacion de identidad comercial, facturacion y optimizacion
                logistica de entregas.
              </p>
            </div>
          </article>

          <article class="clause-item">
            <span class="clause-ico green"><mat-icon>public</mat-icon></span>
            <div>
              <h3>5. Accesibilidad, Idioma e Inclusion</h3>
              <p>
                Interfaz adaptable a dispositivos moviles y de escritorio, soporte bilingue
                (Español / Ingles), conversion multimoneda en tiempo real y compatibilidad con
                navegacion por teclado y lectores de pantalla.
              </p>
            </div>
          </article>
        </div>
      </mat-dialog-content>

      <footer class="legal-footer">
        <span class="legal-meta">
          <mat-icon>shield</mat-icon> TextilClear · Version vigente 2026 · Lima, Peru
        </span>
        <button mat-flat-button mat-dialog-close class="tc-btn-primary accept-btn">
          <mat-icon>check</mat-icon> Entendido y Aceptar
        </button>
      </footer>
    </div>
  `,
  styles: [`
    .legal-modal {
      display: flex;
      flex-direction: column;
      background: #ffffff;
      border-radius: 18px;
      overflow: hidden;
    }
    .legal-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      padding: 22px 24px;
      background: linear-gradient(135deg, #1b2554 0%, #29366f 65%, #32438f 100%);
      color: #ffffff;
    }
    .header-left {
      display: flex;
      align-items: center;
      gap: 14px;
    }
    .header-badge {
      width: 44px;
      height: 44px;
      border-radius: 12px;
      background: linear-gradient(135deg, #e96840 0%, #f3825c 100%);
      display: grid;
      place-items: center;
      color: #ffffff;
      flex-shrink: 0;
      box-shadow: 0 6px 16px rgba(233, 104, 64, 0.35);
    }
    .legal-header h2 {
      margin: 0;
      font-size: 18.5px;
      font-weight: 700;
      color: #ffffff !important;
      line-height: 1.25;
    }
    .legal-header p {
      margin: 3px 0 0;
      font-size: 12.5px;
      color: rgba(226, 232, 250, 0.85);
    }
    .close-btn {
      color: rgba(255, 255, 255, 0.85) !important;
      flex-shrink: 0;
    }
    .legal-body {
      padding: 20px 24px !important;
      margin: 0 !important;
      max-height: 62vh !important;
      background: #f6f8fd;
    }
    .clause-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .clause-item {
      display: flex;
      align-items: flex-start;
      gap: 14px;
      padding: 14px 16px;
      border-radius: 12px;
      background: #ffffff;
      border: 1px solid #e3e7f2;
      box-shadow: 0 1px 4px rgba(27, 37, 84, 0.04);
    }
    .clause-ico {
      width: 38px;
      height: 38px;
      border-radius: 10px;
      display: grid;
      place-items: center;
      flex-shrink: 0;
      margin-top: 2px;
    }
    .clause-ico mat-icon {
      font-size: 20px;
      width: 20px;
      height: 20px;
    }
    .clause-ico.indigo { background: #eef1fb; color: #29366f; }
    .clause-ico.green  { background: #e7f5ec; color: #2f9d61; }
    .clause-ico.orange { background: #fdeee8; color: #e96840; }
    .clause-item h3 {
      margin: 0 0 4px;
      font-size: 14px;
      font-weight: 700;
      color: #1b2554;
    }
    .clause-item p {
      margin: 0;
      font-size: 12.8px;
      line-height: 1.55;
      color: #4f5870;
    }
    .legal-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 12px;
      padding: 14px 24px;
      background: #ffffff;
      border-top: 1px solid #e3e7f2;
    }
    .legal-meta {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 12px;
      font-weight: 600;
      color: #646e87;
    }
    .legal-meta mat-icon {
      font-size: 16px;
      width: 16px;
      height: 16px;
      color: #2f9d61;
    }
    .accept-btn {
      height: 42px !important;
      padding: 0 22px !important;
    }
  `]
})
export class TermsDialogComponent {}

import { Injectable, signal } from '@angular/core';

export type LangCode = 'es' | 'en';

const DICT: Record<LangCode, Record<string, string>> = {
  es: {
    'nav.home': 'Inicio',
    'nav.dashboard': 'Panel Ejecutivo',
    'nav.catalog': 'Catalogo de Lotes',
    'nav.flash': 'Ofertas Relampago',
    'nav.publish': 'Publicar Lote',
    'nav.myLots': 'Mis Lotes',
    'nav.orders': 'Pedidos y Escrow',
    'nav.logistics': 'Logistica Lima',
    'nav.verification': 'Verificacion RUC',
    'nav.reviews': 'Reseñas',
    'nav.reports': 'Reportes PDF/CSV',
    'nav.notifications': 'Notificaciones',
    'nav.audit': 'Auditoria',
    'nav.integrations': 'Servicios en Vivo',
    'nav.logout': 'Cerrar sesion',
    'nav.login': 'Ingresar',
    'nav.register': 'Crear cuenta',
    'footer.terms': 'Terminos y Condiciones',
    'footer.rights': '© 2026 TextilClear · Marketplace B2B de Sobrestock Textil',
    'common.loading': 'Cargando informacion...',
    'common.search': 'Buscar',
    'common.clear': 'Limpiar',
    'common.save': 'Guardar cambios',
    'common.cancel': 'Cancelar',
    'common.verified': 'Vendedor Verificado'
  },
  en: {
    'nav.home': 'Home',
    'nav.dashboard': 'Executive Dashboard',
    'nav.catalog': 'Overstock Catalog',
    'nav.flash': 'Flash Deals',
    'nav.publish': 'Publish Lot',
    'nav.myLots': 'My Lots',
    'nav.orders': 'Orders & Escrow',
    'nav.logistics': 'Lima Logistics',
    'nav.verification': 'RUC Verification',
    'nav.reviews': 'Reviews',
    'nav.reports': 'PDF/CSV Reports',
    'nav.notifications': 'Notifications',
    'nav.audit': 'Audit Logs',
    'nav.integrations': 'Live Services',
    'nav.logout': 'Sign out',
    'nav.login': 'Sign in',
    'nav.register': 'Create account',
    'footer.terms': 'Terms & Conditions',
    'footer.rights': '© 2026 TextilClear · B2B Textile Overstock Marketplace',
    'common.loading': 'Loading data...',
    'common.search': 'Search',
    'common.clear': 'Clear',
    'common.save': 'Save changes',
    'common.cancel': 'Cancel',
    'common.verified': 'Verified Workshop'
  }
};

@Injectable({ providedIn: 'root' })
export class I18nService {
  readonly lang = signal<LangCode>((localStorage.getItem('textilclear_lang') as LangCode) || 'es');
  readonly currency = signal<'PEN' | 'USD'>('PEN');
  readonly usdRate = signal<number>(0.268);

  toggleLang(): void {
    const next: LangCode = this.lang() === 'es' ? 'en' : 'es';
    this.lang.set(next);
    localStorage.setItem('textilclear_lang', next);
    document.documentElement.lang = next === 'en' ? 'en-US' : 'es-419';
  }

  toggleCurrency(): void {
    this.currency.set(this.currency() === 'PEN' ? 'USD' : 'PEN');
  }

  setUsdRate(rate: number): void {
    if (rate > 0) this.usdRate.set(rate);
  }

  t(key: string): string {
    return DICT[this.lang()][key] ?? key;
  }

  formatMoney(penAmount: number | undefined | null): string {
    const val = Number(penAmount || 0);
    if (this.currency() === 'USD') {
      const usd = val * this.usdRate();
      return `US$ ${usd.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    }
    return `S/ ${val.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
}

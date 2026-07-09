const ADS_SEND_TO = 'AW-824780487/68QoCPeiz4sYEMfNpIkD';

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
    gtag?: (...args: unknown[]) => void;
  }
}

type TrackPayload = Record<string, unknown>;

export type LeadUserData = {
  nome?: string;
  telefone?: string;
};

export type EnhancedUserData = {
  phone_number?: string;
  address?: {
    first_name?: string;
    last_name?: string;
  };
};

export function pushDataLayer(payload: TrackPayload): void {
  if (typeof window === 'undefined') return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push(payload);
}

/** Evento custom para triggers no GTM (GA4 / tags). */
export function trackEvent(event: string, params: TrackPayload = {}): void {
  pushDataLayer({
    event,
    page_path: typeof window !== 'undefined' ? window.location.pathname : undefined,
    ...params,
  });
}

/** Telefone BR → E.164 (+55…). */
export function toE164BR(phone: string): string | undefined {
  const digits = phone.replace(/\D/g, '');
  if (!digits) return undefined;
  if (digits.startsWith('55') && digits.length >= 12) return `+${digits}`;
  if (digits.length >= 10 && digits.length <= 11) return `+55${digits}`;
  return undefined;
}

export function buildEnhancedUserData(lead: LeadUserData): EnhancedUserData | undefined {
  const phone_number = lead.telefone ? toE164BR(lead.telefone) : undefined;
  const parts = (lead.nome ?? '').trim().split(/\s+/).filter(Boolean);
  const first_name = parts[0];
  const last_name = parts.length > 1 ? parts.slice(1).join(' ') : undefined;

  if (!phone_number && !first_name) return undefined;

  const userData: EnhancedUserData = {};
  if (phone_number) userData.phone_number = phone_number;
  if (first_name) {
    userData.address = { first_name };
    if (last_name) userData.address.last_name = last_name;
  }
  return userData;
}

function setGtagUserData(userData: EnhancedUserData): void {
  if (typeof window.gtag !== 'function') return;
  window.gtag('set', 'user_data', userData);
}

export function trackFormStart(formId = 'analise_gratuita'): void {
  trackEvent('form_start', { form_id: formId });
}

/**
 * Lead gerado: dataLayer + user_data (Enhanced Conversions) + conversão Google Ads.
 * O gtag hasheia os dados no cliente quando allow_enhanced_conversions está ativo.
 */
export function trackGenerateLead(
  formId = 'analise_gratuita',
  lead: LeadUserData = {},
  options: { onDone?: () => void } = {}
): void {
  const { onDone } = options;
  const userData = buildEnhancedUserData(lead);

  trackEvent('generate_lead', {
    form_id: formId,
    currency: 'BRL',
    value: 0,
    ...(userData ? { user_data: userData } : {}),
  });

  if (userData) {
    setGtagUserData(userData);
  }

  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    onDone?.();
  };

  if (typeof window.gtag === 'function') {
    window.gtag('event', 'conversion', {
      send_to: ADS_SEND_TO,
      allow_enhanced_conversions: true,
      ...(userData ? { user_data: userData } : {}),
      ...(onDone ? { event_callback: finish } : {}),
    });
    if (onDone) {
      window.setTimeout(finish, 1200);
    }
  } else if (onDone) {
    finish();
  }
}

export function trackFormSubmitError(
  formId = 'analise_gratuita',
  errorType = 'submit_failed'
): void {
  trackEvent('form_submit_error', { form_id: formId, error_type: errorType });
}

/**
 * Clique WhatsApp: dataLayer para GTM.
 * Por padrão também dispara conversão Ads; use skipAdsConversion no fluxo do form
 * (já convertida em generate_lead) para não duplicar.
 */
export function trackWhatsAppClick(
  url: string,
  options: {
    label?: string;
    location?: string;
    onDone?: () => void;
    skipAdsConversion?: boolean;
  } = {}
): void {
  const { label, location, onDone, skipAdsConversion = false } = options;

  trackEvent('whatsapp_click', {
    link_url: url,
    click_text: label,
    cta_location: location,
  });

  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    onDone?.();
  };

  if (skipAdsConversion || typeof window.gtag !== 'function') {
    finish();
    return;
  }

  window.gtag('event', 'conversion', {
    send_to: ADS_SEND_TO,
    event_callback: finish,
    allow_enhanced_conversions: true,
  });
  window.setTimeout(finish, 1200);
}

export { ADS_SEND_TO };

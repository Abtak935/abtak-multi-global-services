export const WHATSAPP_NUMBER = '2348108709280';
export const WHATSAPP_DISPLAY = '+2348108709280';
export const BUSINESS_EMAIL = 'olamipoayomide935@gmail.com';
export const FLYER_LOCAL_PATH = '/src/assets/images/abtak-flyer.png';
export const FLYER_FALLBACK_PATH = FLYER_LOCAL_PATH;

let activeCurrencySymbol = '₦';

export function setActiveCurrencySymbol(symbol?: string): void {
  const clean = (symbol || '').trim();
  activeCurrencySymbol = clean || '₦';
}

export function formatNaira(amount: number): string {
  return `${activeCurrencySymbol}${Math.round(amount).toLocaleString('en-NG')}`;
}

export function buildWhatsAppUrl(message: string, numberOverride?: string): string {
  const digits = (numberOverride || WHATSAPP_NUMBER).replace(/\D/g, '') || WHATSAPP_NUMBER;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function buildMailtoUrl(subject: string, body: string, recipient: string = BUSINESS_EMAIL): string {
  return `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function buildGmailComposeUrl(
  subject: string,
  body: string,
  recipient: string = BUSINESS_EMAIL
): string {
  return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(recipient)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function openEmailApp(mailtoUrl: string): void {
  if (typeof document === 'undefined') return;
  const link = document.createElement('a');
  link.href = mailtoUrl;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export const DEFAULT_WHATSAPP_URL = buildWhatsAppUrl(
  'Hello ABTAK MULTI GLOBAL SERVICES, I am interested in your gadgets and accessories. Please assist me.'
);

export const NIGERIAN_STATES = [
  'Lagos',
  'FCT Abuja',
  'Ogun',
  'Oyo',
  'Rivers',
  'Kano',
  'Enugu',
  'Anambra',
  'Delta',
  'Edo',
  'Kaduna',
  'Ondo',
  'Osun',
  'Kwara',
  'Akwa Ibom',
  'Cross River',
  'Abia',
  'Imo',
  'Ekiti',
  'Kogi',
  'Benue',
  'Plateau',
  'Niger',
  'Nasarawa',
  'Adamawa',
  'Bauchi',
  'Bayelsa',
  'Borno',
  'Ebonyi',
  'Gombe',
  'Jigawa',
  'Katsina',
  'Kebbi',
  'Sokoto',
  'Taraba',
  'Yobe',
  'Zamfara',
];

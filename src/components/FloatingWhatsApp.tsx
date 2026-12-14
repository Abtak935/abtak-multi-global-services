import React from 'react';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppUrl } from '../utils/format';
import { WhatsAppIcon } from './Icons';

export function FloatingWhatsApp() {
  const { siteCms } = useStore();
  const settings = siteCms.settings;

  if (settings.floatingWhatsAppEnabled === false) return null;

  const waUrl = buildWhatsAppUrl(
    settings.whatsappWelcomeMessage ||
      'Hello ABTAK MULTI GLOBAL SERVICES, I am interested in your gadgets and accessories. Please assist me.',
    settings.whatsappNumber
  );

  return (
    <a
      href={waUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with ABTAK MULTI GLOBAL SERVICES on WhatsApp"
      className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 inline-flex items-center gap-2.5 bg-[#128C7E] hover:bg-[#075E54] text-white font-bold text-sm px-4 py-3 rounded-full shadow-[0_10px_28px_-6px_rgba(7,94,84,0.55)] transition-transform duration-200 hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F6C300]"
    >
      <WhatsAppIcon className="w-5 h-5 shrink-0" />
      <span className="hidden sm:inline whitespace-nowrap">Chat on WhatsApp</span>
    </a>
  );
}

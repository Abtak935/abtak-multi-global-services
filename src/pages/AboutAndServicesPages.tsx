import React from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Headphones,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { sanitizeRichHtml } from '../../shared/sanitize';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppUrl } from '../utils/format';

export function AboutPage() {
  const { navigate, siteCms } = useStore();
  const about = siteCms.about;

  const whyIcons = [ShieldCheck, Award, Headphones, CheckCircle2];

  return (
    <div className="bg-white">
      <section
        className="bg-gradient-to-br from-[#03174E] via-[#062575] to-[#0B38A4] text-white py-14"
        style={
          about.heroBgColor && about.heroBgColor !== '#03174E'
            ? { background: about.heroBgColor }
            : undefined
        }
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-4">
            <p className="text-xs font-bold uppercase tracking-widest text-[#F6C300]">
              {about.eyebrow}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold leading-tight">
              {about.headline}
            </h1>
            <p className="text-sm sm:text-base text-white/90 leading-relaxed">{about.intro}</p>
          </div>
          <div className="lg:col-span-6">
            <div className="rounded-2xl overflow-hidden border-2 border-[#F6C300]/50 shadow-2xl aspect-[16/10]">
              <img
                src={about.heroImage}
                alt="ABTAK MULTI GLOBAL SERVICES curated technology ecosystem"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="py-14 bg-[#F7F9FC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl border border-[#E3E9F4] p-7 space-y-3">
            <h2 className="font-display text-xl font-extrabold text-[#041B58]">
              {about.whoWeAreHeading}
            </h2>
            <p className="text-sm text-[#51607F] leading-relaxed">{about.whoWeAreText}</p>
          </div>

          <div className="bg-white rounded-2xl border border-[#E3E9F4] p-7 space-y-3">
            <h2 className="font-display text-xl font-extrabold text-[#041B58]">
              {about.whatWeOfferHeading}
            </h2>
            <p className="text-sm text-[#51607F] leading-relaxed">{about.whatWeOfferText}</p>
          </div>

          <div className="bg-white rounded-2xl border border-[#E3E9F4] p-7 space-y-3">
            <h2 className="font-display text-xl font-extrabold text-[#041B58]">
              {about.missionHeading}
            </h2>
            <p className="text-sm text-[#51607F] leading-relaxed">{about.missionText}</p>
          </div>

          <div className="bg-white rounded-2xl border border-[#E3E9F4] p-7 space-y-3">
            <h2 className="font-display text-xl font-extrabold text-[#041B58]">
              {about.visionHeading}
            </h2>
            <p className="text-sm text-[#51607F] leading-relaxed">{about.visionText}</p>
          </div>

          {about.historyText && (
            <div className="bg-white rounded-2xl border border-[#E3E9F4] p-7 space-y-3">
              <h2 className="font-display text-xl font-extrabold text-[#041B58]">
                {about.historyHeading}
              </h2>
              <p className="text-sm text-[#51607F] leading-relaxed">{about.historyText}</p>
            </div>
          )}

          {about.valuesText && (
            <div className="bg-white rounded-2xl border border-[#E3E9F4] p-7 space-y-3">
              <h2 className="font-display text-xl font-extrabold text-[#041B58]">
                {about.valuesHeading}
              </h2>
              <p className="text-sm text-[#51607F] leading-relaxed">{about.valuesText}</p>
            </div>
          )}
        </div>
      </section>

      <section className="py-14 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-8">
            <p className="text-xs font-bold uppercase tracking-widest text-[#062575]">
              {about.whyChooseKicker}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#041B58] mt-1">
              {about.whyChooseHeading}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {(about.whyChooseItems || []).map((item, idx) => {
              const Icon = whyIcons[idx % whyIcons.length];
              return (
                <div
                  key={idx}
                  className="p-6 rounded-2xl bg-[#F7F9FC] border border-[#E3E9F4] space-y-2.5"
                >
                  <div className="w-10 h-10 rounded-lg bg-[#062575] text-[#F6C300] flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-display font-bold text-base text-[#041B58]">{item.title}</h3>
                  <p className="text-sm text-[#51607F] leading-relaxed">{item.text}</p>
                </div>
              );
            })}
          </div>

          {about.extraHtml && (
            <div
              className="mt-10 p-6 rounded-2xl bg-[#F7F9FC] border border-[#E3E9F4] text-sm text-[#233256] leading-relaxed space-y-2 [&_h2]:font-display [&_h2]:text-lg [&_h2]:font-bold [&_h2]:text-[#041B58]"
              dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(about.extraHtml) }}
            />
          )}

          <div className="mt-10 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate(about.ctaPrimaryPath || '/shop')}
              className="bg-[#F6C300] hover:bg-[#FFD21F] text-[#041B58] font-extrabold text-sm px-6 py-3 rounded-lg"
            >
              {about.ctaPrimaryLabel || 'Shop Our Gadgets'}
            </button>
            <button
              type="button"
              onClick={() => navigate(about.ctaSecondaryPath || '/contact')}
              className="border border-[#062575] text-[#062575] hover:bg-[#EEF3FF] font-bold text-sm px-6 py-3 rounded-lg"
            >
              {about.ctaSecondaryLabel || 'Contact Us'}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

export function ServicesPage() {
  const { navigate, siteCms } = useStore();
  const services = siteCms.services;
  const settings = siteCms.settings;

  const visibleServices = (services.items || [])
    .filter((s) => s.visible !== false)
    .sort((a, b) => (a.displayOrder ?? 1) - (b.displayOrder ?? 1));

  const mainWhatsAppUrl = buildWhatsAppUrl(
    settings.whatsappWelcomeMessage ||
      'Hello ABTAK MULTI GLOBAL SERVICES, I would like information about your gadget services.',
    settings.whatsappNumber
  );

  return (
    <div className="bg-[#F7F9FC] pb-16">
      <section className="bg-gradient-to-r from-[#03174E] via-[#062575] to-[#0B38A4] text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl space-y-2.5">
            <p className="text-xs font-bold uppercase tracking-widest text-[#F6C300]">
              {services.eyebrow}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold">
              {services.headline}
            </h1>
            <p className="text-sm sm:text-base text-white/85">{services.intro}</p>
          </div>
          <a
            href={mainWhatsAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center bg-[#F6C300] hover:bg-[#FFD21F] text-[#041B58] font-extrabold text-sm px-6 py-3.5 rounded-lg shrink-0"
          >
            {services.heroCtaLabel || 'Speak With Our Team'}
          </a>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {visibleServices.map((srv) => (
          <div
            key={srv.id}
            className="bg-white rounded-2xl border border-[#E3E9F4] overflow-hidden flex flex-col hover:shadow-md transition-shadow"
          >
            <div className="aspect-[16/10] bg-[#EEF3FF] overflow-hidden relative">
              <img
                src={srv.image}
                alt={srv.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              {srv.priceLabel && (
                <span className="absolute top-3 right-3 bg-[#041B58]/90 text-[#F6C300] text-xs font-bold px-2.5 py-1 rounded-md">
                  {srv.priceLabel}
                </span>
              )}
            </div>
            <div className="p-6 flex-1 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-[#062575]">
                  <Zap className="w-5 h-5 text-[#D9A400] shrink-0" />
                  <h2 className="font-display text-lg font-extrabold text-[#041B58]">
                    {srv.title}
                  </h2>
                </div>
                <p className="text-sm text-[#51607F] leading-relaxed">{srv.description}</p>
                {srv.features && srv.features.length > 0 && (
                  <ul className="pt-1 space-y-1 text-xs text-[#233256]">
                    {srv.features.map((ft, idx) => (
                      <li key={idx} className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#062575] shrink-0" />
                        <span>{ft}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="mt-5 pt-4 border-t border-[#F0F4FA] flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => navigate(srv.ctaPath || '/shop')}
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-[#062575] hover:underline"
                >
                  <span>{srv.ctaLabel}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <a
                  href={buildWhatsAppUrl(
                    `Hello ABTAK MULTI GLOBAL SERVICES, I would like information about ${srv.title}.`,
                    settings.whatsappNumber
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-bold bg-[#F6C300] hover:bg-[#FFD21F] text-[#041B58] px-3 py-1.5 rounded-md"
                >
                  WhatsApp
                </a>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

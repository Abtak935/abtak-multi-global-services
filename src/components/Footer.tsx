import React from 'react';
import { Mail, MapPin, Phone } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppUrl } from '../utils/format';
import { AbtakLogo, WhatsAppIcon } from './Icons';

export function Footer() {
  const { navigate, siteCms, categories } = useStore();
  const footer = siteCms.footer;
  const contact = siteCms.contact;
  const settings = siteCms.settings;

  const go = (e: React.MouseEvent, path: string) => {
    e.preventDefault();
    navigate(path);
  };

  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappWelcomeMessage ||
      'Hello ABTAK MULTI GLOBAL SERVICES, I am interested in your gadgets and accessories.',
    settings.whatsappNumber
  );

  const visibleCategories = categories.filter((c) => c.visible !== false).slice(0, 8);
  const customSupportPages = (siteCms.pages || []).filter((p) => !p.isSystem && p.published);

  const customFooterText =
    footer.textColor && footer.textColor.trim().toLowerCase() !== '#ffffff'
      ? footer.textColor.trim()
      : undefined;
  const footerPhone = contact.phone || contact.whatsappDisplay || settings.whatsappDisplay;

  return (
    <footer
      className="text-white border-t-4 border-[#F6C300]"
      style={{
        backgroundColor: footer.bgColor || '#03174E',
        color: footer.textColor || '#FFFFFF',
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Column */}
          <div className="space-y-4">
            <AbtakLogo
              inverted
              logoUrl={footer.logoUrl || siteCms.header.logoUrl}
              brandName={siteCms.header.brandName}
              brandSubtext={siteCms.header.brandSubtext}
              textColor={customFooterText}
            />
            <p
              className={`text-sm leading-relaxed ${customFooterText ? 'opacity-85' : 'text-white/80'}`}
            >
              {footer.description}
            </p>
            <div
              className={`space-y-2 text-sm pt-1 ${customFooterText ? 'opacity-90' : 'text-white/85'}`}
            >
              <a
                href={`tel:${footerPhone}`}
                className="flex items-center gap-2 hover:text-[#F6C300] transition-colors tabular-nums"
              >
                <Phone className="w-4 h-4 text-[#F6C300] shrink-0" />
                <span>{footerPhone}</span>
              </a>
              <a
                href={`mailto:${contact.email || settings.businessEmail}`}
                className="flex items-center gap-2 hover:text-[#F6C300] transition-colors break-all"
              >
                <Mail className="w-4 h-4 text-[#F6C300] shrink-0" />
                <span>{contact.email || settings.businessEmail}</span>
              </a>
              <p className={`flex items-center gap-2 ${customFooterText ? 'opacity-80' : 'text-white/75'}`}>
                <MapPin className="w-4 h-4 text-[#F6C300] shrink-0" />
                <span>{contact.address}</span>
              </p>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3
              className="font-display text-sm font-bold uppercase tracking-wider mb-4"
              style={{ color: footer.accentColor || '#F6C300' }}
            >
              Quick Links
            </h3>
            <ul className={`space-y-2.5 text-sm ${customFooterText ? 'opacity-90' : 'text-white/85'}`}>
              {(footer.quickLinks || []).filter((l) => l.visible !== false).map((item) => (
                <li key={item.id}>
                  <a
                    href={item.path}
                    onClick={(e) => go(e, item.path)}
                    className="hover:text-[#F6C300] transition-colors"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Product Categories */}
          {footer.showCategories !== false && (
            <div>
              <h3
                className="font-display text-sm font-bold uppercase tracking-wider mb-4"
                style={{ color: footer.accentColor || '#F6C300' }}
              >
                Product Categories
              </h3>
              <ul className={`space-y-2.5 text-sm ${customFooterText ? 'opacity-90' : 'text-white/85'}`}>
                {visibleCategories.map((cat) => (
                  <li key={cat.slug}>
                    <a
                      href={`/category/${cat.slug}`}
                      onClick={(e) => go(e, `/category/${cat.slug}`)}
                      className="hover:text-[#F6C300] transition-colors"
                    >
                      {cat.shortName || cat.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Customer Support & Social Media */}
          <div>
            <h3
              className="font-display text-sm font-bold uppercase tracking-wider mb-4"
              style={{ color: footer.accentColor || '#F6C300' }}
            >
              Customer Support
            </h3>
            <ul className={`space-y-2.5 text-sm mb-6 ${customFooterText ? 'opacity-90' : 'text-white/85'}`}>
              {(footer.supportLinks || []).filter((l) => l.visible !== false).map((item) => (
                <li key={item.id}>
                  <a
                    href={item.path}
                    onClick={(e) => go(e, item.path)}
                    className="hover:text-[#F6C300] transition-colors"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
              {customSupportPages.map((pg) => (
                <li key={pg.slug}>
                  <a
                    href={`/page/${pg.slug}`}
                    onClick={(e) => go(e, `/page/${pg.slug}`)}
                    className="hover:text-[#F6C300] transition-colors"
                  >
                    {pg.title}
                  </a>
                </li>
              ))}
            </ul>

            <p
              className="text-xs font-bold uppercase tracking-wider mb-2.5"
              style={{ color: footer.accentColor || '#F6C300' }}
            >
              Connect With Us
            </p>
            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#062575] hover:bg-[#0B38A4] text-white transition-colors"
              >
                <WhatsAppIcon className="w-4 h-4 text-[#F6C300]" />
                <span>WhatsApp</span>
              </a>
              {contact.socialLinks.xUrl && (
                <a
                  href={contact.socialLinks.xUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#062575] hover:bg-[#0B38A4] text-white transition-colors"
                >
                  <span className="font-bold text-[#F6C300]">X</span>
                  <span>{contact.socialLinks.xHandle || '@ABTAKMULTIGLOBALSERVICES'}</span>
                </a>
              )}
              {contact.socialLinks.facebookUrl && (
                <a
                  href={contact.socialLinks.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-2 rounded-lg bg-[#062575] hover:bg-[#0B38A4] text-white transition-colors"
                >
                  Facebook
                </a>
              )}
              {contact.socialLinks.instagramUrl && (
                <a
                  href={contact.socialLinks.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-2 rounded-lg bg-[#062575] hover:bg-[#0B38A4] text-white transition-colors"
                >
                  Instagram
                </a>
              )}
              {contact.socialLinks.tiktokUrl && (
                <a
                  href={contact.socialLinks.tiktokUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-2 rounded-lg bg-[#062575] hover:bg-[#0B38A4] text-white transition-colors"
                >
                  TikTok
                </a>
              )}
            </div>
          </div>
        </div>

        <div
          className={`mt-10 pt-6 border-t border-white/15 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs ${
            customFooterText ? 'opacity-80' : 'text-white/75'
          }`}
        >
          <p>{footer.copyrightText}</p>
          <p className="font-semibold" style={{ color: footer.accentColor || '#F6C300' }}>
            {footer.taglineText}
          </p>
        </div>
      </div>
    </footer>
  );
}

import React, { useState } from 'react';
import { ArrowRight, Mail, MapPin } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { validateEmail } from '../utils/validation';
import { BrandLogo } from './BrandLogo';

export const Footer: React.FC = () => {
  const { openCategory, navigate, setCartOpen, currentUser, openAuthModal, pushToast, settings } =
    useStore();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    const err = validateEmail(email);
    if (err) {
      setError(err);
      return;
    }
    setError(undefined);
    setSubscribed(true);
    setEmail('');
    pushToast({
      title: 'Subscribed to updates',
      description: 'You will hear about new Handmade Bliss launches.',
      variant: 'success',
    });
  };

  return (
    <footer className="relative overflow-hidden bg-[#561c24] text-[#E8d8c4] linen-texture linen-texture-dark">
      <div className="h-px w-full bg-gradient-to-r from-transparent via-[#c7b7a3]/50 to-transparent" />

      <div className="mx-auto max-w-7xl px-5 pt-12 pb-10 sm:px-8 sm:pt-16 lg:pt-20 lg:pb-12">
        <div className="grid gap-10 sm:grid-cols-3 lg:grid-cols-12 lg:gap-12">
          {/* Brand Column */}
          <div className="sm:col-span-3 lg:col-span-5">
            <button
              onClick={() => navigate({ name: 'home' })}
              className="group inline-flex items-center text-left focus:outline-none"
              aria-label="Handmade Bliss Home"
            >
              <BrandLogo variant="dark" size="lg" showQuote />
            </button>

            <p className="mt-6 max-w-md text-sm leading-relaxed text-[#c7b7a3]">
              Handcrafted models, customised hampers, digital creative services, poured
              resin keepsakes, and traditional Lippan mirror art — shipped across India.
            </p>

            {/* Newsletter with validation */}
            <form onSubmit={handleSubscribe} noValidate className="mt-7 max-w-md">
              <label
                htmlFor="footer-newsletter"
                className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#c7b7a3]"
              >
                Updates &amp; Custom Drops
              </label>
              <div className="mt-2.5 flex flex-col gap-2 min-[380px]:flex-row">
                <input
                  id="footer-newsletter"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError(undefined);
                    if (subscribed) setSubscribed(false);
                  }}
                  placeholder="your@email.com"
                  className="min-w-0 flex-1 rounded-full border border-[#c7b7a3]/40 bg-[#6d2932]/65 px-4 py-2.5 text-base sm:text-sm text-[#E8d8c4] placeholder:text-[#c7b7a3]/60 outline-none transition focus:border-[#E8d8c4] focus:bg-[#6d2932]"
                />
                <button
                  type="submit"
                  className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#E8d8c4] px-5 py-2.5 text-xs font-semibold tracking-[0.14em] uppercase text-[#561c24] transition hover:bg-[#f3e8d8] active:scale-95"
                >
                  Join <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
              {error && <p className="mt-2 text-xs text-[#E8d8c4] opacity-90">{error}</p>}
              {subscribed && (
                <p className="mt-2 text-xs text-[#c7b7a3]">
                  Thank you for subscribing to Handmade Bliss updates.
                </p>
              )}
            </form>
          </div>

          {/* Categories */}
          <div className="sm:col-span-1 lg:col-span-2">
            <h4 className="text-xs font-semibold tracking-[0.2em] uppercase text-[#E8d8c4]">
              Categories
            </h4>
            <ul className="mt-5 space-y-3 text-sm text-[#c7b7a3]">
              <li>
                <button
                  onClick={() => openCategory('handmade')}
                  className="editorial-link hover:text-[#E8d8c4] transition-colors"
                >
                  Handmade Products
                </button>
              </li>
              <li>
                <button
                  onClick={() => openCategory('digital')}
                  className="editorial-link hover:text-[#E8d8c4] transition-colors"
                >
                  Digital Products
                </button>
              </li>
              <li>
                <button
                  onClick={() => openCategory('resin')}
                  className="editorial-link hover:text-[#E8d8c4] transition-colors"
                >
                  Resin Products
                </button>
              </li>
              <li>
                <button
                  onClick={() => openCategory('lippan')}
                  className="editorial-link hover:text-[#E8d8c4] transition-colors"
                >
                  Lippan Design Products
                </button>
              </li>
              <li>
                <button
                  onClick={() => openCategory('all')}
                  className="editorial-link hover:text-[#E8d8c4] transition-colors"
                >
                  All Products
                </button>
              </li>
            </ul>
          </div>

          {/* Account & Orders */}
          <div className="sm:col-span-1 lg:col-span-2">
            <h4 className="text-xs font-semibold tracking-[0.2em] uppercase text-[#E8d8c4]">
              Your Account
            </h4>
            <ul className="mt-5 space-y-3 text-sm text-[#c7b7a3]">
              <li>
                <button
                  onClick={() =>
                    currentUser
                      ? navigate({ name: 'profile', tab: 'profile' })
                      : openAuthModal('login', 'Sign in to view your profile.', {
                          name: 'profile',
                          tab: 'profile',
                        })
                  }
                  className="editorial-link hover:text-[#E8d8c4] transition-colors"
                >
                  Profile Details
                </button>
              </li>
              <li>
                <button
                  onClick={() =>
                    currentUser
                      ? navigate({ name: 'profile', tab: 'placed' })
                      : openAuthModal('login', 'Sign in to view your placed orders.', {
                          name: 'profile',
                          tab: 'placed',
                        })
                  }
                  className="editorial-link hover:text-[#E8d8c4] transition-colors"
                >
                  Placed Orders
                </button>
              </li>
              <li>
                <button
                  onClick={() =>
                    currentUser
                      ? navigate({ name: 'profile', tab: 'completed' })
                      : openAuthModal('login', 'Sign in to view your completed orders.', {
                          name: 'profile',
                          tab: 'completed',
                        })
                  }
                  className="editorial-link hover:text-[#E8d8c4] transition-colors"
                >
                  Completed Orders
                </button>
              </li>
              <li>
                <button
                  onClick={() => setCartOpen(true)}
                  className="editorial-link hover:text-[#E8d8c4] transition-colors"
                >
                  Request Bag
                </button>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="sm:col-span-1 lg:col-span-3">
            <h4 className="text-xs font-semibold tracking-[0.2em] uppercase text-[#E8d8c4]">
              Shipping &amp; Care
            </h4>
            <ul className="mt-5 space-y-3.5 text-sm text-[#c7b7a3]">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#E8d8c4]/70" />
                <span>{settings.announcement}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#E8d8c4]/70" />
                <span>{settings.contactEmail}</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 sm:mt-14 flex flex-col items-center justify-between gap-3 border-t border-[#c7b7a3]/20 pt-7 sm:pt-8 text-center text-xs text-[#c7b7a3] sm:flex-row sm:text-left">
          <p>&copy; {new Date().getFullYear()} {settings.studioName}. All rights reserved.</p>
          <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#c7b7a3]/75">
            Handmade &bull; Digital &bull; Resin &bull; Lippan
          </span>
        </div>
      </div>
    </footer>
  );
};

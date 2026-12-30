import React, { useEffect, useState } from 'react';
import {
  Database,
  Download,
  IndianRupee,
  RotateCcw,
  Save,
  Trash2,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { FormField, inputBaseClasses } from '../../components/ui/FormField';
import { downloadFile } from './shared';

export const SettingsTab: React.FC = () => {
  const {
    settings,
    updateSettings,
    allOrders,
    products,
    users,
    hasSampleData,
    loadDemoData,
    clearDemoData,
    resetProducts,
  } = useStore();

  const [studioName, setStudioName] = useState(settings.studioName);
  const [tagline, setTagline] = useState(settings.tagline);
  const [contactEmail, setContactEmail] = useState(settings.contactEmail);
  const [defaultShippingFee, setDefaultShippingFee] = useState(
    String(settings.defaultShippingFee)
  );
  const [physicalLeadTime, setPhysicalLeadTime] = useState(settings.physicalLeadTime);
  const [digitalLeadTime, setDigitalLeadTime] = useState(settings.digitalLeadTime);
  const [announcement, setAnnouncement] = useState(settings.announcement);
  const [acceptingOrders, setAcceptingOrders] = useState(settings.acceptingOrders);
  const [streakEnabled, setStreakEnabled] = useState(settings.streakEnabled);
  const [streakTargetOrders, setStreakTargetOrders] = useState(
    String(settings.streakTargetOrders)
  );

  useEffect(() => {
    setStudioName(settings.studioName);
    setTagline(settings.tagline);
    setContactEmail(settings.contactEmail);
    setDefaultShippingFee(String(settings.defaultShippingFee));
    setPhysicalLeadTime(settings.physicalLeadTime);
    setDigitalLeadTime(settings.digitalLeadTime);
    setAnnouncement(settings.announcement);
    setAcceptingOrders(settings.acceptingOrders);
    setStreakEnabled(settings.streakEnabled);
    setStreakTargetOrders(String(settings.streakTargetOrders));
  }, [settings]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const fee = Number(defaultShippingFee);
    const target = Number(streakTargetOrders);
    updateSettings({
      studioName: studioName.trim() || 'Handmade Bliss',
      tagline: tagline.trim() || 'Our Service Is All That You Need',
      contactEmail: contactEmail.trim() || 'care@handmadebliss.in',
      defaultShippingFee: Number.isFinite(fee) && fee >= 0 ? Math.round(fee) : 0,
      physicalLeadTime: physicalLeadTime.trim() || '5–7 business days after confirmation',
      digitalLeadTime: digitalLeadTime.trim() || '2–3 days after confirmation',
      announcement: announcement.trim(),
      acceptingOrders,
      streakEnabled,
      streakTargetOrders:
        Number.isFinite(target) && target >= 1 ? Math.round(target) : 5,
    });
  };

  const handleExportBackup = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      settings,
      products,
      orders: allOrders,
      customerCount: users.length,
    };
    downloadFile(
      `handmade-bliss-backup-${new Date().toISOString().slice(0, 10)}.json`,
      JSON.stringify(payload, null, 2),
      'application/json'
    );
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Studio Configuration Form */}
      <form
        onSubmit={handleSave}
        className="lg:col-span-8 space-y-5 rounded-3xl border border-[#c7b7a3] bg-[#f3e8d8] p-4 sm:p-6"
      >
        <div className="border-b border-[#c7b7a3]/70 pb-4">
          <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#6d2932]">
            Configuration
          </p>
          <h3 className="mt-1 font-display text-2xl font-semibold text-[#561c24]">
            Studio &amp; Quote Defaults
          </h3>
          <p className="mt-1 text-xs text-[#6d2932]">
            Default shipping fees and timelines pre-fill whenever you quote a custom order.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Studio Name">
            <input
              type="text"
              value={studioName}
              onChange={(e) => setStudioName(e.target.value)}
              className={inputBaseClasses(false)}
            />
          </FormField>

          <FormField label="Contact Email">
            <input
              type="email"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              className={inputBaseClasses(false)}
            />
          </FormField>
        </div>

        <FormField label="Brand Tagline">
          <input
            type="text"
            value={tagline}
            onChange={(e) => setTagline(e.target.value)}
            className={inputBaseClasses(false)}
          />
        </FormField>

        <div className="grid gap-4 sm:grid-cols-3">
          <FormField label="Default Shipping (₹)">
            <div className="relative">
              <IndianRupee className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6d2932]" />
              <input
                type="number"
                min="0"
                step="1"
                value={defaultShippingFee}
                onChange={(e) => setDefaultShippingFee(e.target.value)}
                className={`${inputBaseClasses(false)} pl-8 font-mono`}
              />
            </div>
          </FormField>

          <FormField label="Physical Lead Time">
            <input
              type="text"
              value={physicalLeadTime}
              onChange={(e) => setPhysicalLeadTime(e.target.value)}
              className={inputBaseClasses(false)}
            />
          </FormField>

          <FormField label="Digital Lead Time">
            <input
              type="text"
              value={digitalLeadTime}
              onChange={(e) => setDigitalLeadTime(e.target.value)}
              className={inputBaseClasses(false)}
            />
          </FormField>
        </div>

        <FormField label="Shipping / Storefront Note">
          <input
            type="text"
            value={announcement}
            onChange={(e) => setAnnouncement(e.target.value)}
            className={inputBaseClasses(false)}
          />
        </FormField>

        <label className="flex items-center justify-between gap-4 rounded-2xl border border-[#c7b7a3] bg-[#E8d8c4]/60 p-4 cursor-pointer">
          <div>
            <p className="text-sm font-semibold text-[#561c24]">
              Accepting Custom Orders
            </p>
            <p className="text-xs text-[#6d2932]">
              Toggle off temporarily when your studio calendar is fully booked.
            </p>
          </div>
          <input
            type="checkbox"
            checked={acceptingOrders}
            onChange={(e) => setAcceptingOrders(e.target.checked)}
            className="h-5 w-5 accent-[#561c24]"
          />
        </label>

        {/* Lucky Spin Streak Reward Configuration */}
        <div className="rounded-2xl border border-[#c7b7a3] bg-[#E8d8c4]/60 p-4 space-y-3">
          <label className="flex items-center justify-between gap-4 cursor-pointer">
            <div>
              <p className="text-sm font-semibold text-[#561c24]">
                Lucky Spin Discount Reward (5%–50% OFF)
              </p>
              <p className="text-xs text-[#6d2932]">
                After completing the target number of orders (any type), customers unlock
                a Lucky Spin wheel awarding a random 5%–50% discount off their next
                order&rsquo;s item price.
              </p>
            </div>
            <input
              type="checkbox"
              checked={streakEnabled}
              onChange={(e) => setStreakEnabled(e.target.checked)}
              className="h-5 w-5 accent-[#561c24]"
            />
          </label>
          {streakEnabled && (
            <div className="max-w-xs pt-1">
              <FormField
                label="Orders Required Before Lucky Spin"
                hint={`With ${streakTargetOrders || 5}, completing order #${Number(streakTargetOrders) || 5} unlocks a 5%–50% spin.`}
              >
                <input
                  type="number"
                  min="1"
                  max="50"
                  step="1"
                  value={streakTargetOrders}
                  onChange={(e) => setStreakTargetOrders(e.target.value)}
                  className={`${inputBaseClasses(false)} font-mono`}
                />
              </FormField>
            </div>
          )}
        </div>

        <button
          type="submit"
          className="w-full sm:w-auto justify-center inline-flex items-center gap-2 rounded-full bg-[#561c24] px-6 py-3 text-xs font-semibold tracking-[0.14em] uppercase text-[#E8d8c4] transition hover:bg-[#6d2932]"
        >
          <Save className="h-3.5 w-3.5" /> Save Studio Settings
        </button>
      </form>

      {/* Data & Backup Panel */}
      <div className="lg:col-span-4 space-y-5">
        <div className="rounded-3xl border border-[#c7b7a3] bg-[#f3e8d8] p-4 sm:p-6 space-y-4">
          <div>
            <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#6d2932]">
              Workspace Data
            </p>
            <h3 className="mt-1 font-display text-2xl font-semibold text-[#561c24]">
              Backups &amp; Demo Data
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#6d2932]">
              Data is stored locally in your browser. Export a JSON snapshot anytime or
              populate demo orders to preview the console.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2 rounded-2xl border border-[#c7b7a3] bg-[#E8d8c4]/60 p-3 text-center text-xs">
            <div>
              <p className="font-mono text-base font-bold text-[#561c24]">
                {allOrders.length}
              </p>
              <p className="text-[10px] uppercase tracking-[0.08em] text-[#6d2932]">
                Orders
              </p>
            </div>
            <div>
              <p className="font-mono text-base font-bold text-[#561c24]">
                {products.length}
              </p>
              <p className="text-[10px] uppercase tracking-[0.08em] text-[#6d2932]">
                Products
              </p>
            </div>
            <div>
              <p className="font-mono text-base font-bold text-[#561c24]">
                {users.length}
              </p>
              <p className="text-[10px] uppercase tracking-[0.08em] text-[#6d2932]">
                Customers
              </p>
            </div>
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={handleExportBackup}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#561c24] px-4 py-2.5 text-xs font-semibold tracking-[0.12em] uppercase text-[#E8d8c4] hover:bg-[#6d2932]"
            >
              <Download className="h-3.5 w-3.5" /> Export JSON Backup
            </button>

            <button
              type="button"
              onClick={loadDemoData}
              className="flex w-full items-center justify-center gap-2 rounded-full border border-[#561c24]/40 bg-[#E8d8c4] px-4 py-2.5 text-xs font-semibold tracking-[0.12em] uppercase text-[#561c24] hover:bg-[#c7b7a3]/60"
            >
              <Database className="h-3.5 w-3.5" /> Load Demo Orders
            </button>

            {hasSampleData && (
              <button
                type="button"
                onClick={clearDemoData}
                className="flex w-full items-center justify-center gap-2 rounded-full border border-[#3d1218]/40 px-4 py-2.5 text-xs font-semibold tracking-[0.12em] uppercase text-[#3d1218] hover:bg-[#3d1218] hover:text-[#E8d8c4]"
              >
                <Trash2 className="h-3.5 w-3.5" /> Clear Demo Data
              </button>
            )}

            <button
              type="button"
              onClick={resetProducts}
              className="flex w-full items-center justify-center gap-2 rounded-full border border-[#c7b7a3] px-4 py-2.5 text-xs font-semibold tracking-[0.12em] uppercase text-[#6d2932] hover:border-[#561c24] hover:text-[#561c24]"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset Product Catalog
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

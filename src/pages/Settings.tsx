import { useState } from 'react';
import { Store, Languages, UserCircle, Check, ChevronDown } from 'lucide-react';
import { useApp } from '@/store/AppContext';

export default function Settings() {
  const { settings, updateSettings } = useApp();
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="p-4 sm:p-6 max-w-3xl mx-auto space-y-6">
      <form onSubmit={handleSave} className="space-y-6">
        {/* Business */}
        <section className="card p-5 sm:p-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl bg-navy-50 text-navy-700 flex items-center justify-center">
              <Store size={20} />
            </div>
            <h2 className="font-bold text-navy-900">Business Details</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="biz-name" className="text-sm font-semibold text-navy-700">
                Business Name
              </label>
              <input
                id="biz-name"
                value={settings.businessName}
                onChange={(e) => updateSettings({ businessName: e.target.value })}
                className="mt-2 w-full rounded-xl border border-navy-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-transparent"
              />
            </div>
            <div>
              <label htmlFor="owner-name" className="text-sm font-semibold text-navy-700">
                Owner Name
              </label>
              <input
                id="owner-name"
                value={settings.ownerName}
                onChange={(e) => updateSettings({ ownerName: e.target.value })}
                className="mt-2 w-full rounded-xl border border-navy-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-transparent"
              />
            </div>
          </div>
        </section>

        {/* Language */}
        <section className="card p-5 sm:p-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl bg-accent-50 text-accent-600 flex items-center justify-center">
              <Languages size={20} />
            </div>
            <div>
              <h2 className="font-bold text-navy-900">Language Preference</h2>
              <p className="text-xs text-navy-400">Choose the language for your app</p>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {(['English', 'हिंदी', 'मराठी', 'தமிழ்'] as const).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => updateSettings({ language: lang })}
                className={`relative rounded-xl border px-4 py-3 text-sm font-semibold transition-all ${
                  settings.language === lang
                    ? 'border-accent-600 bg-accent-50 text-accent-700'
                    : 'border-navy-200 text-navy-600 hover:border-navy-300'
                }`}
              >
                {lang}
                {settings.language === lang && (
                  <Check size={15} className="absolute top-1.5 right-1.5 text-accent-600" />
                )}
              </button>
            ))}
          </div>
        </section>

        {/* Account */}
        <section className="card p-5 sm:p-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <UserCircle size={20} />
            </div>
            <h2 className="font-bold text-navy-900">Account Settings</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="email" className="text-sm font-semibold text-navy-700">
                Email
              </label>
              <input
                id="email"
                type="email"
                value={settings.email}
                onChange={(e) => updateSettings({ email: e.target.value })}
                className="mt-2 w-full rounded-xl border border-navy-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-transparent"
              />
            </div>
            <div>
              <label htmlFor="phone" className="text-sm font-semibold text-navy-700">
                Phone
              </label>
              <input
                id="phone"
                value={settings.phone}
                onChange={(e) => updateSettings({ phone: e.target.value })}
                className="mt-2 w-full rounded-xl border border-navy-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-transparent"
              />
            </div>
            <div>
              <label htmlFor="currency" className="text-sm font-semibold text-navy-700">
                Currency
              </label>
              <div className="relative mt-2">
                <select
                  id="currency"
                  value={settings.currency}
                  onChange={(e) => updateSettings({ currency: e.target.value })}
                  className="w-full appearance-none rounded-xl border border-navy-200 px-4 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-transparent"
                >
                  <option>INR (₹)</option>
                </select>
                <ChevronDown
                  size={16}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-navy-300 pointer-events-none"
                />
              </div>
            </div>
          </div>
        </section>

        <button
          type="submit"
          className="w-full sm:w-auto flex items-center justify-center gap-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-semibold px-8 py-3 transition-colors"
        >
          {saved && <Check size={18} />}
          {saved ? 'Saved' : 'Save Changes'}
        </button>
      </form>
    </div>
  );
}

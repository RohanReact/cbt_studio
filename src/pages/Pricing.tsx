import { PlanPicker } from '../components/PlanPicker';
import { usePrefs } from '../lib/prefs';

export default function Pricing() {
  const { t } = usePrefs();
  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="text-3xl font-semibold tracking-tight text-slate-950">{t('plansPageTitle')}</h1>
      <p className="mt-2 max-w-2xl text-slate-600">{t('plansPageBody')}</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {(
          [
            ['chipFree', 'chipFreePrice', 'chipFreeBody'],
            ['chipWeek', 'chipWeekPrice', 'chipWeekBody'],
            ['chipQuarter', 'chipQuarterPrice', 'chipQuarterBody'],
          ] as const
        ).map(([title, price, copy]) => (
          <div key={title} className="rounded-xl border border-slate-200 bg-white px-4 py-3">
            <p className="text-sm font-medium text-slate-900">{t(title)}</p>
            <p className="text-sm text-slate-500">{t(price)}</p>
            <p className="mt-1 text-sm text-slate-600">{t(copy)}</p>
          </div>
        ))}
      </div>
      <div className="mt-8">
        <PlanPicker />
      </div>
    </div>
  );
}

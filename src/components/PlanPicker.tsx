import { useState } from 'react';
import { Check } from 'lucide-react';
import { PLANS, formatInr, type PlanId } from '../../shared/plans';
import { WaitlistForm } from './WaitlistForm';
import { usePrefs } from '../lib/prefs';

const PLAN_HI = {
  weekly: { name: 'साप्ताहिक', period: 'सप्ताह', tagline: 'अंतिम सप्ताह की दोहराई', detail: 'परीक्षा से पहले वाले सप्ताह के लिए असीमित प्रश्नपत्र।' },
  monthly: { name: 'मासिक', period: 'महीना', tagline: 'मॉक का महीना', detail: 'समयबद्ध पत्रों का एक स्थिर महीना, इतिहास आपके खाते में।' },
  quarterly: { name: 'त्रैमासिक', period: '3 महीने', tagline: 'पूरा मौसम', detail: 'तीन महीनों के लिए असीमित प्रश्नपत्र।' },
} as const;

export function PlanPicker() {
  const { lang, t } = usePrefs();
  const [waitPlan, setWaitPlan] = useState<PlanId | null>(null);

  return (
    <div>
      <div className="grid gap-4 lg:grid-cols-3">
        {PLANS.map((plan) => {
          return (
            <article key={plan.id} className="card flex h-full flex-col p-5">
              <p className="text-sm font-medium text-indigo-700">{lang === 'hi' ? PLAN_HI[plan.id].tagline : plan.tagline}</p>
              <h3 className="mt-1 text-lg font-semibold text-slate-900">{lang === 'hi' ? PLAN_HI[plan.id].name : plan.name}</h3>
              <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">
                {formatInr(plan.pricePaise)}
                <span className="text-base font-medium text-slate-500"> / {lang === 'hi' ? PLAN_HI[plan.id].period : plan.period}</span>
              </p>
              <p className="mt-2 flex-1 text-sm text-slate-600">{lang === 'hi' ? PLAN_HI[plan.id].detail : plan.detail}</p>
              <div className="mt-5">
                <button className="btn-secondary w-full" onClick={() => setWaitPlan(plan.id)}>
                  {t('joinWaitlist')}
                </button>
              </div>
            </article>
          );
        })}
      </div>
      <div className="mt-5 rounded-xl border border-slate-200 px-4 py-4">
        <p className="text-sm font-medium text-slate-900">{lang === 'hi' ? 'हर सशुल्क योजना में एक ही पूरा टेस्ट है। फ़र्क केवल समय का है।' : 'Every paid plan includes the same full test. The only difference is how long it lasts.'}</p>
        <ul className="mt-3 grid gap-2 text-sm text-slate-700 sm:grid-cols-3">
          {(['unlimitedPapers', 'savedScores', 'timerPalette'] as const).map((item) => (
            <li key={item} className="flex gap-2">
              <Check size={16} className="mt-0.5 shrink-0 text-emerald-600" /> {t(item)}
            </li>
          ))}
        </ul>
      </div>
      {waitPlan && <WaitlistForm planId={waitPlan} onClose={() => setWaitPlan(null)} />}
    </div>
  );
}

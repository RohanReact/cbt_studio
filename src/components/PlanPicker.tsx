import { useState } from 'react';
import { Check } from 'lucide-react';
import { PLANS, formatInr, quarterlySavingsPaise, type PlanId } from '../../shared/plans';
import { WaitlistForm } from './WaitlistForm';
import { usePrefs } from '../lib/prefs';

function pitch(id: PlanId, lang: 'en' | 'hi', perDay: string, savings: string) {
  if (lang === 'hi') {
    if (id === 'weekly') return `लगभग ${perDay} प्रति दिन। इसे केवल अंतिम सप्ताह में लें।`;
    if (id === 'monthly') return `लगभग ${perDay} प्रति दिन। परीक्षा एक महीने दूर हो तो यही सामान्य योजना है।`;
    return `लगभग ${perDay} प्रति दिन। तीन मासिक भुगतानों से ${savings} बचते हैं।`;
  }
  if (id === 'weekly') return `About ${perDay} a day. Buy this only for the last week.`;
  if (id === 'monthly') return `About ${perDay} a day. The normal plan when the exam is a month away.`;
  return `About ${perDay} a day. Saves ${savings} against paying monthly three times.`;
}

const PLAN_HI = {
  weekly: { name: 'साप्ताहिक', period: 'सप्ताह', tagline: 'अंतिम सप्ताह की दोहराई', detail: 'परीक्षा से पहले वाले सप्ताह के लिए असीमित प्रश्नपत्र।' },
  monthly: { name: 'मासिक', period: 'महीना', tagline: 'मॉक का महीना', detail: 'समयबद्ध पत्रों का एक स्थिर महीना, इतिहास आपके खाते में।' },
  quarterly: { name: 'त्रैमासिक', period: '3 महीने', tagline: 'परीक्षा के मौसम के लिए', detail: 'तीन महीने का अभ्यास, लगभग दो मासिक योजनाओं की कीमत में।' },
} as const;

export function PlanPicker() {
  const { lang, t } = usePrefs();
  const [waitPlan, setWaitPlan] = useState<PlanId | null>(null);
  const savings = formatInr(quarterlySavingsPaise());

  return (
    <div>
      <div className="grid gap-4 lg:grid-cols-3">
        {PLANS.map((plan) => {
          const highlight = 'best' in plan && plan.best;
          return (
            <article
              key={plan.id}
              className={`card relative flex flex-col p-5 ${highlight ? 'border-indigo-600 ring-2 ring-indigo-600' : ''}`}
            >
              {highlight && (
                <span className="absolute -top-3 left-5 rounded-full bg-indigo-600 px-2.5 py-0.5 text-xs font-semibold text-white">
                  {t('bestValue')}
                </span>
              )}
              <p className="text-sm font-medium text-indigo-700">{lang === 'hi' ? PLAN_HI[plan.id].tagline : plan.tagline}</p>
              <h3 className="mt-1 text-lg font-semibold text-slate-900">{lang === 'hi' ? PLAN_HI[plan.id].name : plan.name}</h3>
              <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">
                {formatInr(plan.pricePaise)}
                <span className="text-base font-medium text-slate-500"> / {lang === 'hi' ? PLAN_HI[plan.id].period : plan.period}</span>
              </p>
              <p className="mt-2 text-sm text-slate-600">{lang === 'hi' ? PLAN_HI[plan.id].detail : plan.detail}</p>
              <p className="mt-3 text-sm font-medium text-slate-800">{pitch(plan.id, lang, formatInr(Math.round(plan.pricePaise / plan.days)), savings)}</p>
              <div className="mt-5">
                <button className={highlight ? 'btn-primary w-full' : 'btn-secondary w-full'} onClick={() => setWaitPlan(plan.id)}>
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
      <p className="mt-4 text-sm text-slate-500">
        {lang === 'hi'
          ? `कीमत में कर शामिल है। त्रैमासिक योजना ${formatInr(Math.round(59900 / 3))} प्रति माह बनती है और तीन मासिक भुगतानों से ${savings} बचती है। साप्ताहिक योजना अंतिम सात दिनों के लिए है।`
          : `Prices include taxes. Quarterly works out to ${formatInr(Math.round(59900 / 3))} a month and saves ${savings} compared with three monthly payments. Weekly is the right plan for the last seven days, not for a full month.`}
      </p>
      {waitPlan && <WaitlistForm planId={waitPlan} onClose={() => setWaitPlan(null)} />}
    </div>
  );
}

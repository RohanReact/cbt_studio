import { Link } from 'react-router-dom';
import { planById } from '../../shared/plans';
import { usePrefs } from '../lib/prefs';
import { useAuth } from '../lib/session';

export function UsageBanner() {
  const { billing } = useAuth();
  const { t } = usePrefs();
  if (!billing) return null;

  if (billing.status === 'active' && billing.endsAt) {
    const plan = planById(billing.planId);
    const until = new Date(billing.endsAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
    return (
      <p className="mb-4 text-sm text-slate-500">
        {plan?.name ?? 'Paid'} {t('planUntil')} {until}. {t('savedNote')}{' '}
        <Link to="/account" className="font-medium text-indigo-700">
          {t('account')}
        </Link>
      </p>
    );
  }

  const limit = billing.paperLimit ?? 1;
  const full = !billing.canUpload;
  return (
    <div className={`mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${full ? 'border-amber-200 bg-amber-50 text-amber-950' : 'border-slate-200 bg-white text-slate-700'}`}>
      <p>
        {t('freeUsage')} · {billing.paperCount} {t('ofPapers')} {limit} {t('paperSavedShort')}
        {full ? ` ${t('upgradeMore')}` : ` ${t('importOne')}`}
      </p>
      <Link to="/pricing" className="btn-primary py-1.5">
        {t('viewPlans')}
      </Link>
    </div>
  );
}

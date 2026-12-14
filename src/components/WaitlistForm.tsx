import { useState, type FormEvent } from 'react';
import { Loader2 } from 'lucide-react';
import { planById, type PlanId } from '../../shared/plans';
import { ApiError, api } from '../lib/api';
import { usePrefs } from '../lib/prefs';
import { useAuth } from '../lib/session';

export function WaitlistForm({ planId, onClose }: { planId?: PlanId; onClose: () => void }) {
  const { user } = useAuth();
  const { t, lang } = usePrefs();
  const [name, setName] = useState(user?.name ?? '');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState(user?.email ?? '');
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const plan = planId ? planById(planId) : undefined;
  const planName = plan ? (lang === 'hi' ? { weekly: 'साप्ताहिक', monthly: 'मासिक', quarterly: 'त्रैमासिक' }[plan.id] : plan.name) : '';

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api.joinWaitlist({ name, phone, email, planId });
      setDone(true);
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : t('waitlistFail'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/40 p-4">
      <form className="card w-full max-w-md p-6" onSubmit={submit}>
        <h3 className="text-lg font-semibold text-slate-900">{t('joinWaitlist')}</h3>
        <p className="mt-1 text-sm text-slate-500">
          {planName ? `${t('waitlistFor')} ${planName}. ` : ''}
          {t('waitlistBody')}
        </p>
        {done ? (
          <p className="mt-4 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">{t('waitlistSent')}</p>
        ) : (
          <div className="mt-4 space-y-3">
            <label className="block text-sm">
              <span className="mb-1 block font-medium text-slate-700">{t('name')}</span>
              <input className="input w-full px-3 py-2" value={name} onChange={(event) => setName(event.target.value)} required />
            </label>
            <label className="block text-sm">
              <span className="mb-1 block font-medium text-slate-700">{t('phone')}</span>
              <input className="input w-full px-3 py-2" value={phone} onChange={(event) => setPhone(event.target.value)} inputMode="tel" placeholder="9876543210" required />
            </label>
            <label className="block text-sm">
              <span className="mb-1 block font-medium text-slate-700">{t('email')}</span>
              <input className="input w-full px-3 py-2" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
            </label>
            {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
          </div>
        )}
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" className="btn-secondary" onClick={onClose}>
            {done ? t('close') : t('cancel')}
          </button>
          {!done && (
            <button className="btn-primary" disabled={busy}>
              {busy ? <Loader2 className="animate-spin" size={16} /> : null}
              {t('joinWaitlist')}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

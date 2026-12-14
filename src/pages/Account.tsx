import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { ExamPicker } from '../components/ExamPicker';
import { formatInr, planById } from '../../shared/plans';
import { api, type PaymentRecord } from '../lib/api';
import { usePrefs } from '../lib/prefs';
import { useAuth } from '../lib/session';
import { useAsync } from '../lib/useAsync';

export default function Account() {
  const { user, billing, logout, updateExams } = useAuth();
  const { t } = usePrefs();
  const navigate = useNavigate();
  const { data: payments } = useAsync(() => api.payments(), []);
  if (!user || !billing) return null;

  const plan = billing.status === 'active' ? planById(billing.planId) : null;
  const until = billing.endsAt ? new Date(billing.endsAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : null;

  const signOut = async () => {
    await logout();
    navigate('/', { replace: true });
  };

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-semibold text-slate-900">{t('accountTitle')}</h1>
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <section className="card p-5">
          <div className="flex items-center gap-3">
            <span className="grid h-14 w-14 place-items-center rounded-full bg-indigo-600 text-lg font-semibold text-white">
              {user.name
                .trim()
                .split(/\s+/)
                .slice(0, 2)
                .map((part) => part[0]?.toUpperCase() ?? '')
                .join('')}
            </span>
            <div>
              <h2 className="font-medium text-slate-900">{t('profile')}</h2>
              <p className="mt-1 text-sm text-slate-800">{user.name}</p>
              <p className="text-sm text-slate-500">{user.email}</p>
            </div>
          </div>
          <button onClick={signOut} className="btn-secondary mt-5">
            <LogOut size={16} /> {t('signOut')}
          </button>
        </section>
        <section className="card p-5">
          <h2 className="font-medium text-slate-900">{t('plan')}</h2>
          {plan && until ? (
            <p className="mt-3 text-sm text-slate-700">
              {plan.name} {t('planActive')} {until}. {t('planExtend')}
            </p>
          ) : (
            <p className="mt-3 text-sm text-slate-700">
              {t('freePlan')} · {billing.paperCount} of {billing.paperLimit ?? 1} {t('paperSaved')}
              {billing.status === 'expired' && until ? ` ${until}.` : ''}
            </p>
          )}
          <Link to="/pricing" className="btn-primary mt-5">
            {billing.status === 'active' ? t('changePlan') : t('upgrade')}
          </Link>
        </section>
      </div>

      <section className="card mt-4 p-5">
        <h2 className="font-medium text-slate-900">{t('exams')}</h2>
        <p className="mt-1 text-sm text-slate-500">{t('examsHelp')}</p>
        <ExamEditor initial={user.exams} onSave={updateExams} />
      </section>

      <section className="card mt-4 p-5">
        <h2 className="font-medium text-slate-900">{t('payments')}</h2>
        {!payments?.length ? (
          <p className="mt-3 text-sm text-slate-500">{t('noPayments')}</p>
        ) : (
          <ul className="mt-3 divide-y divide-slate-100">
            {payments.map((payment) => (
              <PaymentLine key={payment.id} payment={payment} />
            ))}
          </ul>
        )}
        {billing.provider === 'test' && (
          <p className="mt-4 text-xs text-slate-500">{t('testCheckout')}</p>
        )}
      </section>
    </div>
  );
}

function ExamEditor({ initial, onSave }: { initial: string[]; onSave: (exams: string[]) => Promise<void> }) {
  const [exams, setExams] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  useEffect(() => setExams(initial), [initial]);
  const save = async () => {
    if (!exams.length) {
      setNote('Choose at least one exam.');
      return;
    }
    setBusy(true);
    setNote('');
    try {
      await onSave(exams);
      setNote('Saved.');
    } catch (cause) {
      setNote(cause instanceof Error ? cause.message : 'Could not save.');
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="mt-4">
      <ExamPicker value={exams} onChange={setExams} />
      <div className="mt-4 flex items-center gap-3">
        <button className="btn-secondary" onClick={save} disabled={busy}>
          Save exams
        </button>
        {note && <p className="text-sm text-slate-600">{note}</p>}
      </div>
    </div>
  );
}

function PaymentLine({ payment }: { payment: PaymentRecord }) {
  const plan = planById(payment.planId);
  const when = new Date(payment.createdAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  return (
    <li className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
      <div>
        <p className="font-medium text-slate-800">
          {plan?.name ?? payment.planId} · {formatInr(payment.amountPaise)}
        </p>
        <p className="text-slate-500">{when}</p>
      </div>
      <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${payment.status === 'paid' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
        {payment.status === 'paid' ? (payment.provider === 'test' ? 'Test · active' : 'Paid') : payment.status}
      </span>
    </li>
  );
}

import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { PLANS } from '../../shared/plans';
import { api, ApiError, type ManagedUser } from '../lib/api';
import { usePrefs } from '../lib/prefs';
import { useAsync } from '../lib/useAsync';

export default function Admin() {
  const { t } = usePrefs();
  const { data, loading, error, reload } = useAsync(() => api.adminOverview(), []);
  const [editing, setEditing] = useState<string | null>(null);

  if (loading && !data) return <p className="text-slate-500">{t('loadingShort')}</p>;
  if (error || !data) return <p className="text-sm text-red-600">{error?.message ?? t('adminDenied')}</p>;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">{t('adminTitle')}</h1>
        <p className="mt-1 max-w-3xl text-sm text-slate-500">{t('adminLead')}</p>
      </div>

      <section>
        <h2 className="text-lg font-semibold text-slate-900">{t('users')}</h2>
        <div className="card mt-3 divide-y divide-slate-100">
          {data.users.map((user) => (
            <div key={user.id} className="p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-medium text-slate-900">
                    {user.name} {user.role === 'admin' && <span className="ml-2 rounded-full bg-indigo-50 px-2 py-0.5 text-xs text-indigo-700">{t('admin')}</span>}
                  </p>
                  <p className="text-sm text-slate-500">{user.email}</p>
                  <p className="mt-1 text-sm text-slate-600">
                    {user.planId} · {user.status}
                    {user.endsAt ? ` · ${new Date(user.endsAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}` : ''} · {user.papers} {user.papers === 1 ? t('papersUnit') : t('papersWord')}
                  </p>
                </div>
                <button className="btn-secondary py-1.5" onClick={() => setEditing(editing === user.id ? null : user.id)}>
                  {t('edit')}
                </button>
              </div>
              {editing === user.id && <UserEditor user={user} onSaved={() => { setEditing(null); reload(); }} />}
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-lg font-semibold text-slate-900">{t('waitlist')}</h2>
        {data.waitlist.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">{t('waitlistEmpty')}</p>
        ) : (
          <div className="card mt-3 overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-xs text-slate-500">
                <tr>
                  <th className="px-4 py-2 font-medium">{t('name')}</th>
                  <th className="px-4 py-2 font-medium">{t('phone')}</th>
                  <th className="px-4 py-2 font-medium">{t('email')}</th>
                  <th className="px-4 py-2 font-medium">{t('plan')}</th>
                  <th className="px-4 py-2 font-medium">{t('joined')}</th>
                </tr>
              </thead>
              <tbody>
                {data.waitlist.map((entry) => (
                  <tr key={entry.id} className="border-t border-slate-100">
                    <td className="px-4 py-2">{entry.name}</td>
                    <td className="px-4 py-2">{entry.phone}</td>
                    <td className="px-4 py-2">{entry.email}</td>
                    <td className="px-4 py-2">{entry.planId ?? '—'}</td>
                    <td className="px-4 py-2">{new Date(entry.createdAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

function UserEditor({ user, onSaved }: { user: ManagedUser; onSaved: () => void }) {
  const { t } = usePrefs();
  const [name, setName] = useState(user.name);
  const [planId, setPlanId] = useState(user.planId);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const save = async () => {
    setBusy(true);
    setError('');
    try {
      await api.adminUpdateUser(user.id, { name, planId, password: password || undefined });
      onSaved();
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : t('waitlistFail'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-4 grid gap-3 rounded-lg bg-slate-50 p-3 sm:grid-cols-2">
      <label className="text-sm">
        <span className="mb-1 block text-slate-500">{t('name')}</span>
        <input className="input w-full px-3 py-2" value={name} onChange={(event) => setName(event.target.value)} />
      </label>
      <label className="text-sm">
        <span className="mb-1 block text-slate-500">{t('plan')}</span>
        <select className="input w-full px-3 py-2" value={planId} onChange={(event) => setPlanId(event.target.value)}>
          <option value="free">{t('freePlan')}</option>
          {PLANS.map((plan) => (
            <option key={plan.id} value={plan.id}>
              {plan.name}
            </option>
          ))}
        </select>
      </label>
      <label className="text-sm sm:col-span-2">
        <span className="mb-1 block text-slate-500">{t('newPassword')}</span>
        <input className="input w-full px-3 py-2" type="text" value={password} onChange={(event) => setPassword(event.target.value)} placeholder={t('passwordStay')} autoComplete="off" />
      </label>
      {error && <p className="text-sm text-red-600 sm:col-span-2">{error}</p>}
      <div>
        <button className="btn-primary" disabled={busy} onClick={save}>
          {busy ? <Loader2 className="animate-spin" size={16} /> : null}
          {t('save')}
        </button>
      </div>
    </div>
  );
}

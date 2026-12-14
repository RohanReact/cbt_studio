import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { AuthFrame, Field, safeNext } from '../components/AuthFrame';
import { ExamPicker } from '../components/ExamPicker';
import { ApiError } from '../lib/api';
import { usePrefs } from '../lib/prefs';
import { useAuth } from '../lib/session';

export default function Signup() {
  const { user, loading, signup } = useAuth();
  const { t } = usePrefs();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = safeNext(params.get('next'));
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [exams, setExams] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (!loading && user) return <Navigate to={next} replace />;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    if (password.length < 8) {
      setError('Use a password of at least 8 characters.');
      setBusy(false);
      return;
    }
    if (!exams.length) {
      setError('Choose at least one exam. Pick "Any other PDF" if yours is not listed.');
      setBusy(false);
      return;
    }
    try {
      await signup(name, email, password, exams);
      navigate(next, { replace: true });
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : 'Could not create the account.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthFrame
      title={t('createTitle')}
      subtitle={t('createSub')}
      footer={
        <>
          {t('haveAccount')}{' '}
          <Link to={`/login?next=${encodeURIComponent(next)}`} className="font-medium text-indigo-700">
            {t('signIn')}
          </Link>
        </>
      }
    >
      <form onSubmit={submit}>
        <Field label={t('name')} type="text" value={name} onChange={setName} autoComplete="name" />
        <Field label={t('email')} type="email" value={email} onChange={setEmail} autoComplete="email" />
        <Field label={t('password')} type="password" value={password} onChange={setPassword} autoComplete="new-password" />
        <p className="mb-3 text-xs text-slate-500">{t('passwordHint')}</p>
        <p className="mb-2 text-sm font-medium text-slate-800">{t('examsQuestion')}</p>
        <p className="mb-2 text-xs text-slate-500">{t('examsHint')}</p>
        <div className="mb-4 max-h-64 overflow-auto rounded-lg border border-slate-200 p-3">
          <ExamPicker value={exams} onChange={setExams} />
        </div>
        {error && <p className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
        <button className="btn-primary w-full py-2.5" disabled={busy}>
          {busy ? <Loader2 className="animate-spin" size={16} /> : null}
          {t('createAccount')}
        </button>
      </form>
    </AuthFrame>
  );
}

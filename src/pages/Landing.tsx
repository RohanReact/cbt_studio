import { Link } from 'react-router-dom';
import { Clock, FileUp, KeyRound, MonitorCheck } from 'lucide-react';
import { PlanPicker } from '../components/PlanPicker';
import { usePrefs } from '../lib/prefs';
import type { CopyKey } from '../lib/i18n';

const steps: [CopyKey, CopyKey][] = [
  ['stepImport', 'stepImportBody'],
  ['stepReview', 'stepReviewBody'],
  ['stepAttempt', 'stepAttemptBody'],
  ['stepScore', 'stepScoreBody'],
];

export default function Landing() {
  const { t } = usePrefs();
  const highlights: { icon: typeof FileUp; title: CopyKey; copy: CopyKey }[] = [
    { icon: FileUp, title: 'manyPdfs', copy: 'manyPdfsBody' },
    { icon: KeyRound, title: 'keyOptional', copy: 'keyOptionalBody' },
    { icon: MonitorCheck, title: 'sameScreen', copy: 'sameScreenBody' },
  ];
  return (
    <div>
      <section className="mx-auto grid max-w-6xl items-center gap-10 py-6 lg:grid-cols-[1.15fr_0.85fr] lg:py-12">
        <div>
          <p className="text-sm font-semibold tracking-wide text-indigo-700 uppercase">{t('heroKicker')}</p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl">{t('heroTitle')}</h1>
          <p className="mt-4 max-w-xl text-lg text-slate-600">{t('heroBody')}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/signup" className="btn-primary px-4 py-2.5">
              {t('createAccount')}
            </Link>
            <Link to="/pricing" className="btn-secondary px-4 py-2.5">
              {t('seePlans')}
            </Link>
          </div>
          <p className="mt-3 text-sm text-slate-500">{t('heroFree')}</p>
        </div>
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between bg-ion-blue px-4 py-3 text-white">
            <span className="text-sm font-semibold">GATE CS · Mock</span>
            <span className="inline-flex items-center gap-1 text-sm">
              <Clock size={14} /> 02:41:18
            </span>
          </div>
          <div className="grid grid-cols-[1fr_148px]">
            <div className="p-4">
              <p className="text-xs font-medium text-slate-500">Question 12 · MCQ · +2 / −0.66</p>
              <p className="mt-2 text-sm leading-6 text-slate-800">
                A question from your PDF sits here, with the original options. Diagrams stay on the page image beside the answer panel.
              </p>
              <div className="mt-4 space-y-2 text-sm">
                {['Option A', 'Option B', 'Option C', 'Option D'].map((label, index) => (
                  <div key={label} className={`rounded-lg border px-3 py-2 ${index === 1 ? 'border-indigo-600 bg-indigo-50' : 'border-slate-200'}`}>
                    {label}
                  </div>
                ))}
              </div>
            </div>
            <div className="border-l border-slate-200 bg-slate-50 p-3">
              <p className="mb-2 text-xs font-medium text-slate-500">Palette</p>
              <div className="grid grid-cols-3 gap-1.5">
                {Array.from({ length: 9 }, (_, i) => (
                  <span key={i} className={`qbadge qbadge-${['answered', 'notAnswered', 'marked', 'notVisited'][i % 4]} text-xs`}>
                    {i + 1}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl py-8">
        <h2 className="text-2xl font-semibold text-slate-900">{t('howTitle')}</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-4">
          {steps.map(([title, copy], index) => (
            <div key={title} className="card p-4">
              <div className="mb-3 grid h-8 w-8 place-items-center rounded-full bg-indigo-600 text-sm font-semibold text-white">{index + 1}</div>
              <h3 className="font-medium text-slate-900">{t(title)}</h3>
              <p className="mt-1 text-sm text-slate-600">{t(copy)}</p>
            </div>
          ))}
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {highlights.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="flex gap-3 rounded-xl border border-slate-200 bg-white p-4">
                <Icon className="text-indigo-600" size={18} />
                <div>
                  <h3 className="text-sm font-medium text-slate-900">{t(item.title)}</h3>
                  <p className="mt-1 text-sm text-slate-600">{t(item.copy)}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="mx-auto max-w-6xl py-4">
            <h2 className="text-2xl font-semibold text-slate-900">{t('examsTitle')}</h2>
        <p className="mt-2 max-w-3xl text-sm text-slate-600">{t('examsBody')}</p>
      </section>

      <section className="mx-auto max-w-6xl py-10">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-semibold text-slate-900">{t('plansTitle')}</h2>
            <p className="mt-1 text-sm text-slate-600">{t('plansBody')}</p>
          </div>
        </div>
        <PlanPicker />
      </section>
    </div>
  );
}

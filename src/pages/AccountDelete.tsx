import { useEffect, useState } from 'react';
import { deleteAccount, getMe, type Me } from '../api';
import { APP } from '../appConfig';
import { useT } from '../i18n';

type Phase = 'loading' | 'signedOut' | 'ready' | 'deleting' | 'done' | 'failed';

/**
 * /account/delete (SEC-006): Google Play wants account deletion reachable outside the app, so this
 * page works on its own for anyone signed in on the web, the app's Google accounts included.
 */
export function AccountDelete() {
  const t = useT();
  const [me, setMe] = useState<Me | null>(null);
  const [phase, setPhase] = useState<Phase>('loading');
  const [sure, setSure] = useState(false);

  useEffect(() => {
    void getMe()
      .then((u) => {
        setMe(u);
        setPhase(u ? 'ready' : 'signedOut');
      })
      .catch(() => setPhase('signedOut'));
  }, []);

  const remove = async () => {
    setPhase('deleting');
    setPhase((await deleteAccount()) ? 'done' : 'failed');
  };

  return (
    <main className="account">
      <section className="account-card" aria-busy={phase === 'loading' || phase === 'deleting'}>
        <p className="account-brand">{APP.name}</p>
        <h1>{t.deleteTitle}</h1>

        {phase === 'loading' && <p className="account-muted">{t.loading}</p>}

        {phase === 'signedOut' && (
          <>
            <p>{t.deleteSignedOut}</p>
            <div className="actions">
              <a className="btn-google" href="/auth/google">
                {t.signIn}
              </a>
            </div>
          </>
        )}

        {(phase === 'ready' || phase === 'deleting' || phase === 'failed') && me && (
          <>
            <dl className="account-who">
              <dt>{t.deleteAccountOf}</dt>
              <dd>
                {me.guest ? t.guestName : me.name}
                {me.email && <span className="account-muted"> · {me.email}</span>}
              </dd>
            </dl>
            <p>{t.deleteWhat}</p>
            <label className="account-check">
              <input type="checkbox" checked={sure} disabled={phase === 'deleting'} onChange={(e) => setSure(e.target.checked)} />
              <span>{t.deleteCheck}</span>
            </label>
            <button className="btn-danger" disabled={!sure || phase === 'deleting'} onClick={() => void remove()}>
              {t.deleteButton}
            </button>
            {phase === 'failed' && (
              <p className="notice" role="alert">
                {t.deleteFailed}
              </p>
            )}
          </>
        )}

        {phase === 'done' && (
          <p className="account-done" role="status">
            {t.deleteDone}
          </p>
        )}

        <a className="btn-ghost account-home" href="/">
          {t.backHome}
        </a>
      </section>
    </main>
  );
}

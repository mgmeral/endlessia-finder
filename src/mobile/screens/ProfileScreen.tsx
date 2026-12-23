import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { deleteAccount, getMe, type Me } from '../../api';
import { useChapter } from '../chapter/useChapter';
import { BottomSheet } from '../components/BottomSheet';
import { saveSettings, settings, tapHaptic } from '../settings';
import type { MobileStrings } from '../strings';

/**
 * Profile (MOB-002.1/.2): who is signed in, the player's settings, and deleting the account inside
 * the app (SEC-006; Apple 5.1.1(v), Google Play). Sign-in itself arrives with AUTH-004/006.
 */
export function ProfileScreen({ s, active }: { s: MobileStrings; active: boolean }) {
  const [me, setMe] = useState<Me | null | undefined>(undefined);
  const [haptics, setHaptics] = useState(settings().haptics);
  const [asking, setAsking] = useState(false);
  const [sure, setSure] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [restart, setRestart] = useState(false);
  const { reset } = useChapter();
  const nav = useNavigate();

  // the account may change while the tab is away (a guest session in the dev build), so look again
  useEffect(() => {
    if (!active) return;
    void getMe()
      .then(setMe)
      .catch(() => setMe(null));
  }, [active]);

  const toggleHaptics = async (on: boolean) => {
    setHaptics(on);
    await saveSettings({ ...settings(), haptics: on });
    tapHaptic(); // felt only when it was just turned on
  };

  const remove = async () => {
    setBusy(true);
    const ok = await deleteAccount();
    setBusy(false);
    setAsking(false);
    setSure(false);
    setNote(ok ? s.deleteDone : s.deleteFailed);
    if (ok) setMe(null);
  };

  return (
    <section className="m-screen">
      <h1 className="m-screen-title">{s.tabProfile}</h1>

      <h2 className="m-section">{s.account}</h2>
      {me === undefined ? (
        <p className="m-muted">{s.loading}</p>
      ) : me ? (
        <div className="m-card">
          <strong>{me.guest ? s.guestAccount : me.name}</strong>
          {me.email && <span className="m-muted">{me.email}</span>}
        </div>
      ) : (
        <p className="m-muted">{s.signedOut}</p>
      )}
      {note && (
        <p className="m-note" role="status">
          {note}
        </p>
      )}

      <h2 className="m-section">{s.progressTitle}</h2>
      <p className="m-muted">{s.localSave}</p>
      <button className="m-btn m-wide" onClick={() => setRestart(true)}>
        {s.restartChapter}
      </button>

      <h2 className="m-section">{s.settingsTitle}</h2>
      <label className="m-switch">
        <span>{s.hapticsLabel}</span>
        <input type="checkbox" role="switch" checked={haptics} onChange={(e) => void toggleHaptics(e.target.checked)} />
      </label>

      <button className="m-btn m-wide m-world-link" onClick={() => nav('/world', { replace: true })}>
        {s.worldPreview}
      </button>

      {restart && (
        <BottomSheet title={s.restartChapter} closeLabel={s.close} onClose={() => setRestart(false)}>
          <p>{s.restartWhat}</p>
          <div className="m-row m-sheet-actions">
            <button className="m-btn" onClick={() => setRestart(false)}>
              {s.cancel}
            </button>
            <button
              className="m-btn m-btn-danger"
              onClick={() => {
                setRestart(false);
                void reset();
                nav('/explore', { replace: true });
              }}
            >
              {s.restartConfirm}
            </button>
          </div>
        </BottomSheet>
      )}

      {me && (
        <button
          className="m-btn m-danger-link"
          onClick={() => {
            setNote(null);
            setAsking(true);
          }}
        >
          {s.deleteAccount}
        </button>
      )}

      {asking && (
        <BottomSheet title={s.deleteAccount} closeLabel={s.close} onClose={() => !busy && setAsking(false)}>
          <p>{s.deleteWhat}</p>
          <label className="m-check">
            <input type="checkbox" checked={sure} disabled={busy} onChange={(e) => setSure(e.target.checked)} />
            <span>{s.deleteCheck}</span>
          </label>
          <div className="m-row m-sheet-actions">
            <button className="m-btn" disabled={busy} onClick={() => setAsking(false)}>
              {s.cancel}
            </button>
            <button className="m-btn m-btn-danger" disabled={!sure || busy} onClick={() => void remove()}>
              {s.deleteConfirm}
            </button>
          </div>
        </BottomSheet>
      )}
    </section>
  );
}

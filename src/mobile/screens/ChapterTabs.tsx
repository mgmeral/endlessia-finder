import { useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { fill } from '../../i18n';
import type { ClueShow } from '../../../shared/puzzle/model';
import type { MobileStrings } from '../strings';
import { tapHaptic } from '../settings';
import { visibleRows, type ChapterRow } from '../chapter/chapters';
import { CodeRow, ColourStack, SymbolRow } from '../chapter/ChapterScreen';
import { Seal } from '../chapter/icons';
import { ItemIcon } from '../chapter/itemIcons';
import { chapterLabel, DocumentView } from '../chapter/panels';
import { useChapter } from '../chapter/useChapter';

/** Inventory, Journal and Records (04 §7–9, VS-006), filled from the chapter's progress. */

function Screen({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="m-screen">
      <h1 className="m-screen-title">{title}</h1>
      {children}
    </section>
  );
}

/** Items with "Use": the scene takes over and the next tap applies the item (04 §7). */
export function InventoryScreen({ s }: { s: MobileStrings }) {
  const { authority, state, setUsing, ct } = useChapter();
  const nav = useNavigate();
  const items = state?.items ?? [];
  const collectibles = state?.collectibles ?? [];
  return (
    <Screen title={s.tabInventory}>
      {!items.length && <p className="m-empty">{s.inventoryEmpty}</p>}
      <ul className="m-list">
        {items.map((id) => {
          const it = authority.content.items.find((x) => x.id === id);
          const used = state?.used.includes(id);
          if (!it) return null;
          return (
            <li key={id} className={used ? 'm-card m-item m-item-used' : 'm-card m-item'}>
              <ItemIcon id={id} />
              <div className="m-item-text">
                <strong>{ct(it.title)}</strong>
                <span className="m-muted">{ct(it.text)}</span>
                {used && <span className="m-muted m-small">{s.itemUsed}</span>}
              </div>
              {!used && (
                <button
                  className="m-btn m-btn-primary"
                  onClick={() => {
                    tapHaptic();
                    setUsing(id);
                    nav('/explore', { replace: true });
                  }}
                >
                  {s.use}
                </button>
              )}
            </li>
          );
        })}
      </ul>
      {!!collectibles.length && (
        <>
          <h2 className="m-section">{s.collectiblesTitle}</h2>
          <ul className="m-list">
            {collectibles.map((id) => (
              <li key={id} className="m-card">
                {ct(authority.content.collectibles.find((c) => c.id === id)?.title)}
              </li>
            ))}
          </ul>
        </>
      )}
    </Screen>
  );
}

const JOURNAL = ['journalDocs', 'journalNotes', 'journalSymbols', 'journalRecords'] as const;

/**
 * The journal never solves a puzzle (04 §8): its four tabs keep things side by side, never on one
 * screen. The symbol table is a document; the inscription is a symbol entry.
 */
export function JournalScreen({ s }: { s: MobileStrings }) {
  const { authority, state, ct } = useChapter();
  const [tab, setTab] = useState<(typeof JOURNAL)[number]>('journalDocs');
  const [doc, setDoc] = useState<string | null>(null);
  const c = authority.content;
  const clues = (kind: 'note' | 'symbol') => c.clues.filter((x) => x.kind === kind && state?.clues.includes(x.id));

  let body: React.ReactNode;
  if (tab === 'journalDocs') {
    const docs = c.documents.filter((d) => state?.documents.includes(d.id));
    body = docs.length ? (
      <ul className="m-list">
        {docs.map((d) => (
          <li key={d.id}>
            <button className="m-card m-card-btn" onClick={() => (tapHaptic(), setDoc(d.id))}>
              <strong>{ct(d.title)}</strong>
              <span className="m-muted">{ct(d.body).split('\n')[0]}</span>
            </button>
          </li>
        ))}
      </ul>
    ) : null;
  } else if (tab === 'journalNotes') {
    const notes = clues('note');
    body = notes.length ? (
      <ul className="m-list">
        {notes.map((n) => (
          <li key={n.id} className="m-card">
            {ct(n.text)}
            {n.show && <ClueFigure show={n.show} reveals={state?.reveals ?? {}} />}
          </li>
        ))}
      </ul>
    ) : null;
  } else if (tab === 'journalSymbols') {
    const syms = clues('symbol');
    body = syms.length ? (
      <ul className="m-list">
        {syms.map((n) => (
          <li key={n.id} className="m-card">
            <span>{ct(n.text)}</span>
            {n.show && <ClueFigure show={n.show} reveals={state?.reveals ?? {}} />}
          </li>
        ))}
      </ul>
    ) : null;
  } else {
    const recs = c.records.filter((r) => state?.records.includes(r.id));
    body = recs.length ? (
      <ul className="m-list">
        {recs.map((r) => (
          <li key={r.id} className="m-card">
            <strong>{ct(r.title)}</strong>
          </li>
        ))}
      </ul>
    ) : null;
  }

  return (
    <Screen title={s.tabJournal}>
      <div className="m-seg m-journal-tabs" role="tablist">
        {JOURNAL.map((k) => (
          <button
            key={k}
            className="m-btn"
            role="tab"
            aria-selected={tab === k}
            onClick={() => {
              tapHaptic();
              setTab(k);
            }}
          >
            {s[k]}
          </button>
        ))}
      </div>
      <div role="tabpanel" className="m-tabpanel">
        {body ?? <p className="m-empty">{s.journalEmpty}</p>}
      </div>
      {doc && <DocumentView s={s} doc={doc} onClose={() => setDoc(null)} />}
    </Screen>
  );
}

/** What a journal entry draws under its text: the seal, fixed glyphs, or what a reveal gave (symbols or a number). */
function ClueFigure({ show, reveals }: { show: ClueShow; reveals: Record<string, unknown> }) {
  if ('seal' in show) return <Seal size={40} />;
  if ('glyphs' in show) return <SymbolRow ids={show.glyphs} />;
  const got = reveals[show.reveal] as { symbols?: string[]; code?: string; colours?: string[] } | undefined;
  if (got?.symbols) return <SymbolRow ids={got.symbols} arrows />;
  if (got?.code) return <CodeRow code={got.code} />;
  if (got?.colours) return <ColourStack ids={got.colours} />;
  return null;
}

/** Meridian records of every chapter, and the chapter list (04 §9): an open chapter is played from here. */
/** A long list kept short: what is behind it, and how much, on one line that opens. */
const Fold = ({ label, n, children }: { label: string; n: number; children: ReactNode }) =>
  n > 0 && (
    <details className="m-fold">
      <summary>
        {label} ({n})
      </summary>
      {children}
    </details>
  );

/** The records found, the newest on top, and the chapters: what can be played now and what comes next; the finished ones fold away. */
export function RecordsScreen({ s }: { s: MobileStrings }) {
  const { chapter, chapters, choose, ct } = useChapter();
  const nav = useNavigate();
  const badge = { completed: s.chapterDone, active: s.chapterActive, new: s.chapterNew, locked: s.chapterLocked };
  const [last, ...older] = chapters
    .flatMap((r) => r.def.content.records.filter((x) => r.records.includes(x.id)))
    .reverse()
    .map((r) => (
      <div key={r.id} className="m-record-card">
        <Seal size={40} />
        <h2>{ct(r.title)}</h2>
        <blockquote>{ct(r.quote)}</blockquote>
      </div>
    ));
  const row = (r: ChapterRow) => {
    const playing = r.def === chapter;
    const before = r.def.after ? chapters.find((c) => c.def.content.id === r.def.after) : undefined;
    return (
      <li key={r.def.content.id} className={r.status === 'locked' ? 'm-card m-chapter-row m-muted' : 'm-card m-chapter-row'}>
        <div className="m-chapter-name">
          <strong>
            {chapterLabel(s, r.def)} · {ct(r.def.content.title)}
          </strong>
          {r.status === 'locked' && before && <small>{fill(s.chapterLockedWhy, { x: ct(before.def.content.title) })}</small>}
          {playing && <small>{s.chapterPlaying}</small>}
          <span className={r.status === 'completed' ? 'm-badge m-badge-done' : 'm-badge'}>{badge[r.status]}</span>
        </div>
        {!playing && r.status !== 'locked' && (
          <button
            className="m-btn"
            onClick={() => {
              tapHaptic();
              choose(r.def.content.id);
              nav('/explore', { replace: true });
            }}
          >
            {s.chapterPlay}
          </button>
        )}
      </li>
    );
  };
  const { now, done } = visibleRows(chapters, chapter);
  return (
    <Screen title={s.tabRecords}>
      {last ?? <p className="m-empty">{s.recordsEmpty}</p>}
      <Fold label={s.olderRecords} n={older.length}>
        {older}
      </Fold>
      <h2 className="m-section">{s.chaptersTitle}</h2>
      <ul className="m-list">{now.map(row)}</ul>
      <Fold label={s.doneChapters} n={done.length}>
        <ul className="m-list">{done.map(row)}</ul>
      </Fold>
    </Screen>
  );
}

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  fetchAdminContests,
  fetchAdminReports,
  fetchAdminWinners,
  saveAdminContest,
  type AdminContest,
  type AdminContestInput,
  type AdminWinner
} from '../../services/quizApi';
import { monthName, monthOfLabel } from './quizFormat';
import QuizAdminReports from './QuizAdminReports';
import QuizAdminWinner from './QuizAdminWinner';
import QuizContestCard, { QuizPrizeBanner } from './QuizContestCard';

const ROMAN_RULES = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
const DEFAULT_RULES = [
  "Le concours est gratuit et sans obligation d'achat. Il faut un compte pour y participer.",
  'Le classement du mois additionne les scores de tous les quiz du jour, du 1er au dernier jour du mois.',
  'En cas d’égalité, le joueur qui a le plus de bonnes réponses passe devant, puis le plus rapide.',
  'Le gagnant est prévenu par e-mail dans les 3 jours qui suivent la fin du mois. Le lot est envoyé gratuitement chez lui.'
].join('\n');
const IMAGE_HEIGHT = 560;

/** Concours d'un mois en cours de modification. `img` : URL enregistrée ou data URL d'une nouvelle photo. */
interface Entry {
  enabled: boolean;
  title: string;
  short: string;
  desc: string;
  alt: string;
  value: string;
  rules: string;
  img: string;
  imgChanged: boolean;
}
type Drafts = Record<string, Entry>;

const toEntry = (c: AdminContest): Entry => ({
  enabled: c.enabled,
  title: c.title,
  short: c.short,
  desc: c.desc,
  alt: c.alt,
  value: c.value,
  rules: c.rules,
  img: c.imageUrl ?? '',
  imgChanged: false
});

const shiftMonth = (month: string, n: number) => {
  const [y, m] = month.split('-').map(Number);
  const d = new Date(y, m - 1 + n, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
};
const monthTitle = (month: string) => `${monthName(month).replace(/^./, (c) => c.toUpperCase())} ${month.slice(0, 4)}`;
const splitRules = (rules: string) =>
  rules
    .split('\n')
    .map((t) => t.trim())
    .filter(Boolean);

/** Photo ramenée à 560 px de haut, sur fond blanc, en JPEG (le blanc se fond dans la niche crème). */
function toJpeg(src: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const im = new Image();
    im.crossOrigin = 'anonymous';
    im.onload = () => {
      const h = Math.min(IMAGE_HEIGHT, im.height);
      const w = Math.round((im.width * h) / im.height);
      const cv = document.createElement('canvas');
      cv.width = w;
      cv.height = h;
      const cx = cv.getContext('2d');
      if (!cx) return reject(new Error('Image illisible.'));
      cx.fillStyle = '#fff';
      cx.fillRect(0, 0, w, h);
      cx.drawImage(im, 0, 0, w, h);
      resolve(cv.toDataURL('image/jpeg', 0.85));
    };
    im.onerror = () => reject(new Error('Cette image ne peut pas être lue.'));
    im.src = src;
  });
}

const readFile = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const fr = new FileReader();
    fr.onload = () => resolve(String(fr.result));
    fr.onerror = () => reject(new Error('Cette image ne peut pas être lue.'));
    fr.readAsDataURL(file);
  });

interface Props {
  /** Mois en cours (AAAA-MM, heure de Paris). */
  currentMonth: string;
  onBack: () => void;
}

/** Page « Admin concours » : calendrier des lots du 1er du mois, publiés dans l'app sans mise à jour. */
const QuizAdmin: React.FC<Props> = ({ currentMonth, onBack }) => {
  const [saved, setSaved] = useState<Drafts | null>(null);
  const [draft, setDraft] = useState<Drafts>({});
  const [sel, setSel] = useState(currentMonth);
  const [errors, setErrors] = useState<string[]>([]);
  const [loadError, setLoadError] = useState('');
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState('');
  const [publishedAt, setPublishedAt] = useState<Date | null>(null);
  const [winners, setWinners] = useState<Record<string, AdminWinner>>({});
  const [tab, setTab] = useState<'contests' | 'reports'>('contests');
  /** Questions signalées à traiter (null : pas encore chargé). */
  const [pendingReports, setPendingReports] = useState<number | null>(null);

  const load = useCallback(async () => {
    setLoadError('');
    try {
      const [list, wins] = await Promise.all([fetchAdminContests(), fetchAdminWinners()]);
      setWinners(Object.fromEntries(wins.map((w) => [w.month, w])));
      const map: Drafts = Object.fromEntries(list.map((c) => [c.month, toEntry(c)]));
      setSaved(map);
      setDraft(map);
      const last = list.map((c) => new Date(c.updatedAt)).sort((a, b) => b.getTime() - a.getTime())[0];
      setPublishedAt(last ?? null);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Chargement impossible.');
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    fetchAdminReports('open')
      .then((r) => setPendingReports(r.pending))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!toast) return;
    // Le compte rendu d'une correction est long : il reste affiché le temps de le lire.
    const id = window.setTimeout(() => setToast(''), toast.length > 90 ? 9000 : 3000);
    return () => window.clearTimeout(id);
  }, [toast]);

  const months = useMemo(() => Array.from({ length: 12 }, (_, i) => shiftMonth(currentMonth, i - 2)), [currentMonth]);
  const entry = draft[sel] ?? null;
  const changedMonths = Object.keys(draft).filter((k) => JSON.stringify(draft[k]) !== JSON.stringify(saved?.[k]));
  const dirty = changedMonths.length > 0;
  const prevMonth =
    [...months].reverse().find((k) => k < sel && draft[k]) ?? Object.keys(draft).filter((k) => k !== sel).sort().pop();

  const setEntry = (patch: Partial<Entry>) => {
    setDraft((d) => ({ ...d, [sel]: { ...(d[sel] as Entry), ...patch } }));
    setErrors([]);
  };
  const field = (k: keyof Entry) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setEntry({ [k]: e.target.value });

  const createBlank = () =>
    setDraft((d) => ({
      ...d,
      [sel]: { enabled: true, title: '', short: '', desc: '', alt: '', value: '', rules: DEFAULT_RULES, img: '', imgChanged: true }
    }));

  const createCopy = async () => {
    if (!prevMonth) return;
    const src = draft[prevMonth];
    let img = '';
    try {
      // La photo d'un autre mois est recopiée (nouvel envoi), pas partagée.
      if (src.img) img = await toJpeg(src.img);
    } catch {
      img = '';
    }
    setDraft((d) => ({ ...d, [sel]: { ...src, enabled: true, img, imgChanged: true } }));
    setErrors([]);
  };

  const onImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      setEntry({ img: await toJpeg(await readFile(file)), imgChanged: true });
    } catch (err) {
      setErrors([err instanceof Error ? err.message : 'Cette image ne peut pas être lue.']);
    }
  };

  const validate = () => {
    const errs: string[] = [];
    for (const k of changedMonths.sort()) {
      const e = draft[k];
      if (!e.enabled || k < currentMonth) continue;
      const name = `${monthName(k)} ${k.slice(0, 4)}`;
      if (!e.title.trim()) errs.push(`${name} : le nom du lot est vide.`);
      if (!e.short.trim()) errs.push(`${name} : le nom court est vide.`);
      if (!e.img) errs.push(`${name} : il manque la photo du lot.`);
      if (!e.rules.trim()) errs.push(`${name} : le règlement est vide.`);
    }
    return errs;
  };

  const publish = async () => {
    const errs = validate();
    if (errs.length) return setErrors(errs);
    setBusy(true);
    const done: Drafts = {};
    try {
      for (const k of changedMonths) {
        const e = draft[k];
        const input: AdminContestInput = {
          enabled: e.enabled,
          title: e.title,
          short: e.short,
          desc: e.desc,
          alt: e.alt,
          value: e.value,
          rules: e.rules
        };
        if (e.imgChanged) input.image = e.img || null;
        done[k] = toEntry(await saveAdminContest(k, input));
      }
      setToast("Publié. L'app affiche les changements à sa prochaine ouverture.");
      setPublishedAt(new Date());
    } catch (err) {
      setErrors([err instanceof Error ? err.message : 'Publication impossible.']);
    } finally {
      // Les mois déjà enregistrés le restent, même si un mois suivant a échoué.
      setSaved((s) => ({ ...s, ...done }));
      setDraft((d) => ({ ...d, ...done }));
      setBusy(false);
    }
  };

  const discard = () => {
    setDraft(saved ?? {});
    setErrors([]);
  };

  const rules = entry ? splitRules(entry.rules) : [];
  const preview =
    entry && entry.enabled
      ? {
          month: sel,
          title: entry.title || 'Nom du lot',
          short: entry.short || '…',
          desc: entry.desc,
          alt: entry.alt,
          rules,
          imageUrl: entry.img || null
        }
      : null;
  const publishedLabel = `${
    publishedAt
      ? `Dernière publication le ${publishedAt.getDate()} ${monthName(
          `${publishedAt.getFullYear()}-${String(publishedAt.getMonth() + 1).padStart(2, '0')}`
        )} à ${String(publishedAt.getHours()).padStart(2, '0')}:${String(publishedAt.getMinutes()).padStart(2, '0')}. `
      : 'Pas encore publié. '
  }L'app relit cette configuration à chaque ouverture : aucune mise à jour sur les stores n'est nécessaire.`;

  return (
    <div className="qz-screen qz-admin">
      <div className="qz-admin-bar">
        <button type="button" className="qz-admin-back" aria-label="Retour" onClick={onBack}>
          ←
        </button>
        <span className="qz-admin-brand">
          <span className="qz-admin-cross" aria-hidden="true">
            †
          </span>
          Bibliae <span className="qz-admin-tag">Admin</span>
        </span>
        {dirty && tab === 'contests' && (
          <span className="qz-admin-dirty">
            <span aria-hidden="true" />
            Non publié
          </span>
        )}
      </div>
      <p className="qz-admin-subtitle">
        {tab === 'contests' ? 'Concours du quiz · lot du 1er du mois' : 'Quiz du jour · erreurs signalées par les joueurs'}
      </p>
      <div className="qz-admin-tabs" role="group" aria-label="Rubriques">
        <button type="button" aria-pressed={tab === 'contests'} className={tab === 'contests' ? 'is-on' : ''} onClick={() => setTab('contests')}>
          Concours
        </button>
        <button type="button" aria-pressed={tab === 'reports'} className={tab === 'reports' ? 'is-on' : ''} onClick={() => setTab('reports')}>
          Signalements
          {pendingReports ? <span className="qz-admin-tab-n">{pendingReports}</span> : null}
        </button>
      </div>

      <div className="qz-admin-scroll">
        {tab === 'reports' ? (
          <QuizAdminReports onToast={setToast} onPending={setPendingReports} />
        ) : loadError ? (
          <div className="qz-admin-empty" role="alert">
            <p className="qz-admin-empty-title">Chargement impossible</p>
            <p className="qz-admin-help">{loadError}</p>
            <button type="button" className="qz-admin-btn is-primary" onClick={() => void load()}>
              Réessayer
            </button>
          </div>
        ) : !saved ? (
          <p className="qz-admin-help qz-admin-loading">Chargement…</p>
        ) : (
          <>
            <p className="qz-admin-lbl qz-admin-pad">Calendrier des concours</p>
            <div className="qz-admin-months" role="group" aria-label="Mois">
              {months.map((k) => {
                const e = draft[k];
                const past = k < currentMonth;
                const status = e
                  ? e.enabled
                    ? past
                      ? 'Terminé'
                      : k === currentMonth
                        ? 'En cours'
                        : 'Programmé'
                    : 'Désactivé'
                  : 'Aucun';
                const tone = !e ? 'none' : !e.enabled ? 'off' : past ? 'past' : k === currentMonth ? 'live' : 'next';
                return (
                  <button
                    key={k}
                    type="button"
                    className={`qz-admin-month${k === sel ? ' is-on' : ''}`}
                    aria-pressed={k === sel}
                    onClick={() => {
                      setSel(k);
                      setErrors([]);
                    }}
                  >
                    <span className="qz-admin-month-name">{monthTitle(k)}</span>
                    <span className="qz-admin-month-lot">{e ? e.title || 'Sans titre' : 'Pas de concours'}</span>
                    <span className={`qz-admin-chip is-${tone}`}>{status}</span>
                  </button>
                );
              })}
            </div>

            <div className="qz-admin-form qz-admin-pad">
              <p className="qz-admin-kicker">
                {sel === currentMonth ? 'Mois en cours' : sel < currentMonth ? 'Mois passé' : 'Mois à venir'}
              </p>
              <h1 className="qz-admin-h1">Concours {monthOfLabel(sel)}</h1>

              {entry && (
                <button
                  type="button"
                  className="qz-admin-switch"
                  aria-pressed={entry.enabled}
                  onClick={() => setEntry({ enabled: !entry.enabled })}
                >
                  <span className={`qz-admin-switch-track${entry.enabled ? ' is-on' : ''}`} aria-hidden="true">
                    <span />
                  </span>
                  {entry.enabled ? 'Concours activé' : 'Concours désactivé'}
                </button>
              )}

              {errors.length > 0 && (
                <div className="qz-admin-errors" role="alert">
                  <p className="qz-admin-errors-title">Impossible de publier</p>
                  {errors.map((t) => (
                    <p key={t}>{t}</p>
                  ))}
                </div>
              )}

              {!entry ? (
                <div className="qz-admin-empty">
                  <p className="qz-admin-empty-title">Aucun concours prévu</p>
                  <p className="qz-admin-help">
                    Sans concours, le classement du mois reste visible dans l'app, mais sans lot à gagner.
                  </p>
                  <div className="qz-admin-empty-actions">
                    <button type="button" className="qz-admin-btn is-primary" onClick={createBlank}>
                      Créer un concours
                    </button>
                    {prevMonth && (
                      <button type="button" className="qz-admin-btn is-outline" onClick={() => void createCopy()}>
                        Reprendre {monthName(prevMonth)}
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <div className="qz-admin-fields">
                  <div>
                    <span className="qz-admin-lbl">Photo du lot</span>
                    <div className="qz-admin-photo">
                      <div className="qz-admin-photo-niche">
                        {entry.img ? (
                          <img src={entry.img} alt="Aperçu de la photo du lot" />
                        ) : (
                          <span className="qz-admin-photo-none">Aucune photo</span>
                        )}
                      </div>
                      <div className="qz-admin-photo-side">
                        <label className="qz-admin-btn is-dark">
                          {entry.img ? 'Remplacer la photo' : 'Choisir une photo'}
                          <input type="file" accept="image/*" onChange={(e) => void onImage(e)} />
                        </label>
                        {entry.img && (
                          <button type="button" className="qz-admin-remove" onClick={() => setEntry({ img: '', imgChanged: true })}>
                            Retirer la photo
                          </button>
                        )}
                        <p className="qz-admin-help">
                          Format portrait conseillé : la photo remplit l'arche et ses bords sont rognés. Un fond blanc se fond dans la niche crème.
                          L'image est réduite à 560 px de haut à l'envoi.
                        </p>
                      </div>
                    </div>
                  </div>
                  <div>
                    <label className="qz-admin-lbl" htmlFor="qz-ad-title">
                      Nom du lot
                    </label>
                    <input id="qz-ad-title" className="qz-admin-field" value={entry.title} onChange={field('title')} placeholder="Statue du Sacré-Cœur de Jésus" maxLength={120} />
                    <p className="qz-admin-help">Affiché dans le bandeau « Lot du mois ».</p>
                  </div>
                  <div>
                    <label className="qz-admin-lbl" htmlFor="qz-ad-short">
                      Nom court
                    </label>
                    <input id="qz-ad-short" className="qz-admin-field" value={entry.short} onChange={field('short')} placeholder="le Sacré-Cœur" maxLength={60} />
                    <p className="qz-admin-help">Complète « Le 1er du mois gagne… ».</p>
                  </div>
                  <div>
                    <label className="qz-admin-lbl" htmlFor="qz-ad-desc">
                      Sous-titre
                    </label>
                    <input id="qz-ad-desc" className="qz-admin-field" value={entry.desc} onChange={field('desc')} placeholder="Imprimée en 3D et peinte à la main" maxLength={200} />
                  </div>
                  <div>
                    <label className="qz-admin-lbl" htmlFor="qz-ad-value">
                      Valeur du lot (€)
                    </label>
                    <input id="qz-ad-value" className="qz-admin-field" inputMode="decimal" value={entry.value} onChange={field('value')} placeholder="45" maxLength={40} />
                    <p className="qz-admin-help">Reprise dans le règlement.</p>
                  </div>
                  <div>
                    <label className="qz-admin-lbl" htmlFor="qz-ad-alt">
                      Description de la photo (accessibilité)
                    </label>
                    <input id="qz-ad-alt" className="qz-admin-field" value={entry.alt} onChange={field('alt')} placeholder="Statue du Sacré-Cœur, peinte à la main" maxLength={200} />
                  </div>
                  <div>
                    <label className="qz-admin-lbl" htmlFor="qz-ad-rules">
                      Règlement (une règle par ligne)
                    </label>
                    <textarea id="qz-ad-rules" className="qz-admin-area" rows={7} value={entry.rules} onChange={field('rules')} maxLength={4000} />
                    <p className="qz-admin-help">
                      {rules.length} {rules.length > 1 ? 'règles affichées' : 'règle affichée'} dans l'app, numérotées en chiffres
                      romains.
                    </p>
                  </div>
                </div>
              )}
            </div>

            <QuizAdminWinner
              key={sel}
              month={sel}
              currentMonth={currentMonth}
              hasContest={!!saved[sel]?.enabled}
              winner={winners[sel] ?? null}
              onShipped={(w, mailSent) => {
                setWinners((m) => ({ ...m, [w.month]: w }));
                setToast(
                  mailSent
                    ? 'Expédition enregistrée. Le gagnant reçoit un e-mail avec le suivi.'
                    : "Expédition enregistrée, mais l'e-mail n'a pas pu partir. Le suivi est visible dans l'app."
                );
              }}
            />

            <div className="qz-admin-preview">
              <p className="qz-admin-lbl">Aperçu dans l'app</p>
              {preview ? (
                <>
                  <div className="qz-admin-preview-card" aria-hidden="true">
                    <QuizContestCard preview contest={preview} monthOf={monthOfLabel(sel)} monthRank={null} monthLeft="–" onBoardMonth={() => {}} />
                  </div>
                  <div className="qz-admin-preview-banner" aria-hidden="true">
                    <QuizPrizeBanner contest={preview} subtitle="Bandeau de l'onglet Mois du classement" />
                  </div>
                  <div className="qz-admin-preview-rules">
                    <p className="qz-admin-kicker">Règlement affiché</p>
                    <ol>
                      {preview.rules.map((t, i) => (
                        <li key={i}>
                          <span aria-hidden="true">{ROMAN_RULES[i] ?? i + 1}</span>
                          {t}
                        </li>
                      ))}
                    </ol>
                  </div>
                </>
              ) : (
                <div className="qz-admin-hidden">
                  <p className="qz-admin-empty-title">Rien n'apparaît dans l'app</p>
                  <p className="qz-admin-help">
                    Ce mois-ci, la carte du concours, le bandeau du lot et l'étiquette « Gagne le lot » sont masqués. Le
                    classement du mois reste affiché.
                  </p>
                </div>
              )}
              <p className="qz-admin-published">{publishedLabel}</p>
            </div>
          </>
        )}
      </div>

      {saved && tab === 'contests' && (
        <div className="qz-admin-actions">
          <button type="button" className="qz-admin-btn is-outline" onClick={discard} disabled={!dirty || busy}>
            Annuler
          </button>
          <button type="button" className="qz-admin-btn is-gold" onClick={() => void publish()} disabled={!dirty || busy}>
            {busy ? 'Publication…' : "Publier dans l'app"}
          </button>
        </div>
      )}
      {toast && (
        <p role="status" className="qz-admin-toast">
          {toast}
        </p>
      )}
    </div>
  );
};

export default QuizAdmin;

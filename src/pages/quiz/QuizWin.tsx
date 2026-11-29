import { useState } from 'react';
import { QuizApiError, type QuizWin as Win, type ShippingAddress } from '../../services/quizApi';
import { dayLabels, fmt, monthOfLabel } from './quizFormat';
import { QuizStars } from './quizShared';

type Field = keyof ShippingAddress;

/** Champs de l'adresse : clé, libellé, exemple, autocomplete, clavier. */
const FIELDS: [Field, string, string, string, React.HTMLAttributes<HTMLInputElement>['inputMode']][] = [
  ['name', 'Prénom et nom', 'Marie Dupont', 'name', 'text'],
  ['line1', 'Adresse', '12 rue de la Paix', 'address-line1', 'text'],
  ['line2', 'Complément (facultatif)', 'Bâtiment, étage, lieu-dit', 'address-line2', 'text'],
  ['zip', 'Code postal', '75002', 'postal-code', 'numeric'],
  ['city', 'Ville', 'Paris', 'address-level2', 'text'],
  ['country', 'Pays', 'France', 'country-name', 'text'],
  ['phone', 'Téléphone (facultatif, pour le livreur)', '06 12 34 56 78', 'tel', 'tel']
];
const REQUIRED: Field[] = ['name', 'line1', 'zip', 'city', 'country'];
const EMPTY: ShippingAddress = { name: '', line1: '', line2: '', zip: '', city: '', country: 'France', phone: '' };

const CONFETTI = Array.from({ length: 22 }, (_, i) => ({
  left: `${(i * 37) % 100}%`,
  width: i % 3 ? 6 : 4,
  height: i % 3 ? 10 : 4,
  borderRadius: i % 3 ? 2 : '50%',
  background: ['#F0D58E', '#D9B66A', '#9A3A3F', '#FFF6DE', '#2E5585'][i % 5],
  animationDuration: `${3.2 + (i % 5) * 0.6}s`,
  animationDelay: `${((i * 0.37) % 3).toFixed(2)}s`
}));

const dayOf = (iso: string | null) => (iso ? dayLabels(iso.slice(0, 10)).short : '');
const linesOf = (a: ShippingAddress) =>
  [a.name, a.line1, a.line2, `${a.zip} ${a.city}`, a.country, a.phone].map((x) => x.trim()).filter(Boolean);

interface Props {
  win: Win;
  onSubmit: (address: ShippingAddress & { consent: boolean }) => Promise<void>;
  onBack: () => void;
}

/** « Tu as gagné ! » : adresse de livraison du lot, puis suivi (reçue, préparée, expédiée). */
const QuizWin: React.FC<Props> = ({ win, onSubmit, onBack }) => {
  const [editing, setEditing] = useState(false);
  const [addr, setAddr] = useState<ShippingAddress>(win.address ?? EMPTY);
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState('');
  const [badFields, setBadFields] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  const monthOf = monthOfLabel(win.month);
  const showForm = win.status === 'pending' || editing;
  const shipped = win.status === 'shipped';

  const set = (k: Field) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setAddr((a) => ({ ...a, [k]: e.target.value }));
    setError('');
    setBadFields((f) => f.filter((x) => x !== k));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const missing = REQUIRED.filter((k) => !addr[k].trim());
    if (missing.length) {
      setBadFields(missing);
      return setError('Merci de remplir les champs obligatoires.');
    }
    if (/^france$/i.test(addr.country.trim()) && !/^\d{5}$/.test(addr.zip.trim())) {
      setBadFields(['zip']);
      return setError('Le code postal doit contenir 5 chiffres.');
    }
    if (!consent) {
      setBadFields([]);
      return setError("Coche la case pour accepter l'utilisation de ton adresse.");
    }
    setBusy(true);
    try {
      await onSubmit({ ...addr, consent });
      setEditing(false);
      setError('');
      setBadFields([]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Une erreur est survenue. Réessaie dans un instant.');
      setBadFields(err instanceof QuizApiError ? err.fields : []);
    } finally {
      setBusy(false);
    }
  };

  const level = win.status === 'pending' ? 0 : win.status === 'submitted' ? 1 : 2;
  const steps = [
    ['Adresse reçue', win.submittedAt ? `Le ${dayOf(win.submittedAt)}` : ''],
    ['Colis préparé', 'Emballage soigné, envoi sous quelques jours'],
    ['Colis expédié', win.tracking ? `Numéro de suivi : ${win.tracking}` : 'Livraison offerte']
  ].map(([title, sub], i) => {
    const done = i < level || (i === 2 && level === 2);
    const current = i === level && level < 2;
    return { title, sub, state: done ? 'done' : current ? 'current' : 'todo', mark: done ? '✓' : current ? '' : ['I', 'II', 'III'][i] };
  });

  return (
    <div className="qz-screen qz-win">
      <div className="qz-win-sky" aria-hidden="true">
        <div className="qz-win-rays" />
        <QuizStars height={420} />
        {CONFETTI.map((c, i) => (
          <span key={i} className="qz-win-confetti" style={c} />
        ))}
      </div>

      <div className="qz-win-bar">
        <button type="button" className="qz-win-back" aria-label="Retour" onClick={onBack}>
          ←
        </button>
        <span className="qz-win-kicker">Concours {monthOf}</span>
        <span className="qz-win-bar-gap" />
      </div>

      <div className="qz-win-niche">
        <span className="qz-win-niche-bg" aria-hidden="true" />
        {win.imageUrl && <img src={win.imageUrl} alt={win.alt || win.title} />}
        <span className="qz-win-medal" aria-hidden="true">
          I
        </span>
      </div>

      <div className="qz-win-head">
        <h1 className="qz-win-title">
          Tu as <em>gagné</em> !
        </h1>
        <p className="qz-win-lead">
          Tu termines 1<sup>er</sup> du classement {monthOf} avec {fmt(win.score)} points. {win.title}
          {win.desc ? `, ${win.desc.charAt(0).toLowerCase()}${win.desc.slice(1)},` : ''} est pour toi.
        </p>
      </div>

      {showForm ? (
        <form className="qz-win-card is-form" onSubmit={(e) => void submit(e)} noValidate>
          <div className="qz-vitrail-band" aria-hidden="true" />
          <div className="qz-win-card-body">
            <div className="qz-win-form-head">
              <h2 className="qz-win-h2">Où l'envoyer ?</h2>
              <span className="qz-win-deadline">Avant le {dayLabels(win.deadline).short}</span>
            </div>
            <p className="qz-win-text">Livraison offerte. Aucun paiement ne te sera demandé.</p>
            <div className="qz-win-fields">
              {FIELDS.map(([k, label, ph, auto, mode]) => (
                <div key={k}>
                  <label className="qz-win-lbl" htmlFor={`qz-a-${k}`}>
                    {label}
                  </label>
                  <input
                    id={`qz-a-${k}`}
                    className={`qz-win-input${badFields.includes(k) ? ' is-bad' : ''}`}
                    value={addr[k]}
                    onChange={set(k)}
                    autoComplete={auto}
                    inputMode={mode}
                    placeholder={ph}
                    aria-invalid={badFields.includes(k) || undefined}
                    maxLength={k === 'zip' ? 12 : 120}
                  />
                </div>
              ))}
            </div>
            <label className="qz-win-consent">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => {
                  setConsent(e.target.checked);
                  setError('');
                }}
              />
              <span>J'accepte que Bibliae utilise cette adresse uniquement pour m'envoyer mon lot.</span>
            </label>
            {error && (
              <p role="alert" className="qz-win-error">
                {error}
              </p>
            )}
            <button type="submit" className="qz-btn qz-btn--oxblood" disabled={busy}>
              {busy ? 'Envoi…' : editing ? 'Enregistrer la nouvelle adresse' : 'Envoyer mon adresse'}
              <span className="qz-shine qz-shine--soft" aria-hidden="true" />
            </button>
            {editing && (
              <button
                type="button"
                className="qz-win-quiet"
                onClick={() => {
                  setEditing(false);
                  setAddr(win.address ?? EMPTY);
                  setError('');
                  setBadFields([]);
                }}
              >
                Annuler
              </button>
            )}
          </div>
        </form>
      ) : (
        <div className="qz-win-card">
          <div className="qz-vitrail-band" aria-hidden="true" />
          <div className="qz-win-card-body">
            <h2 className="qz-win-h2">{shipped ? 'Ton colis est en route' : "C'est noté !"}</h2>
            <p className="qz-win-text">
              {shipped
                ? 'Ton lot est parti. Il arrive chez toi dans quelques jours.'
                : "Ton lot est prêt et t'attend. Nous l'emballons avec soin et l'envoyons sous quelques jours. Tu recevras un e-mail avec le numéro de suivi."}
            </p>
            <ol className="qz-win-steps">
              {steps.map((st, i) => (
                <li key={st.title} className={`is-${st.state}`}>
                  <span className="qz-win-step-rail" aria-hidden="true">
                    <span className="qz-win-step-dot">{st.mark}</span>
                    {i < 2 && <span className="qz-win-step-line" />}
                  </span>
                  <span className="qz-win-step-body">
                    <span className="qz-win-step-title">
                      {st.title}
                      <span className="qz-sr">{st.state === 'done' ? ' (fait)' : st.state === 'current' ? ' (en cours)' : ''}</span>
                    </span>
                    {st.sub && <span className="qz-win-step-sub">{st.sub}</span>}
                  </span>
                </li>
              ))}
            </ol>
            {win.address && (
              <div className="qz-win-address">
                <p className="qz-win-lbl">Adresse de livraison</p>
                <p className="qz-win-address-text">
                  {linesOf(win.address).map((l, i) => (
                    <span key={i}>
                      {l}
                      <br />
                    </span>
                  ))}
                </p>
              </div>
            )}
            {shipped && win.trackingUrl && (
              <a className="qz-btn qz-btn--outline qz-win-track" href={win.trackingUrl} target="_blank" rel="noopener noreferrer">
                Suivre mon colis
              </a>
            )}
            {win.status === 'submitted' && (
              <button
                type="button"
                className="qz-btn qz-btn--outline"
                onClick={() => {
                  setAddr(win.address ?? EMPTY);
                  setConsent(false);
                  setEditing(true);
                }}
              >
                Modifier l'adresse
              </button>
            )}
            <button type="button" className="qz-win-quiet" onClick={onBack}>
              Retour au quiz
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default QuizWin;

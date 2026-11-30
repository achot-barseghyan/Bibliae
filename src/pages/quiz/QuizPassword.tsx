import { useState } from 'react';
import { AVATARS } from './quizFormat';
import { QuizStars } from './quizShared';

/** Étapes du design « Mot de passe oublié » (Quiz 03a à 03d). */
export type PasswordView = 'forgot' | 'sent' | 'reset' | 'done';

interface Props {
  view: PasswordView;
  /** Adresse saisie (oubli) ou adresse du compte du lien (réinitialisation). */
  email: string;
  /** Adresse d'expédition de nos e-mails, pour les reconnaître. */
  from: string;
  busy: boolean;
  error: string;
  /** Secondes avant de pouvoir renvoyer l'e-mail (0 : possible tout de suite). */
  resendIn: number;
  onEmail: (email: string) => void;
  onSend: () => void;
  onResend: () => void;
  onEditEmail: () => void;
  onSubmitReset: (password: string, confirm: string) => void;
  onLogin: () => void;
  onClearError: () => void;
}

const KICKERS: Record<PasswordView, string> = {
  forgot: 'Mot de passe oublié',
  sent: 'E-mail envoyé',
  reset: 'Réinitialisation',
  done: 'Réinitialisation'
};

const STRENGTH_LABELS = ['Trop court', 'Faible', 'Correct', 'Solide'];
const STRENGTH_COLORS = ['#C96A6E', '#D9B66A', '#7FB08A'];

/** 0 (moins de 8 caractères) à 3 : lettres et chiffres mêlés, puis un signe ou 14 caractères. */
function passwordStrength(p: string): number {
  if (p.length < 8) return 0;
  return Math.min(3, 1 + (/[0-9]/.test(p) && /[a-zA-Z]/.test(p) ? 1 : 0) + (/[^a-zA-Z0-9]/.test(p) || p.length >= 14 ? 1 : 0));
}

/** Médaillon dans sa rosace qui tourne (clés pour l'oubli, parchemin pour l'e-mail). */
function Seal({ src }: { src: string }) {
  return (
    <div className="qz-pw-seal" aria-hidden="true">
      <span className="qz-pw-seal-glow" />
      <span className="qz-pw-seal-ring" />
      <img src={src} alt="" draggable={false} />
    </div>
  );
}

/** Mot de passe oublié : demande du lien, e-mail envoyé, nouveau mot de passe, confirmation. */
const QuizPassword: React.FC<Props> = (p) => {
  const [np1, setNp1] = useState('');
  const [np2, setNp2] = useState('');
  const [showPw, setShowPw] = useState(false);
  const strength = passwordStrength(np1);
  const clear = () => {
    if (p.error) p.onClearError();
  };

  const errorBox = p.error && (
    <p role="alert" className="qz-error">
      {p.error}
    </p>
  );

  return (
    <div className="qz-screen qz-auth qz-pw">
      <QuizStars height={300} />
      <div className="qz-topbar">
        <button type="button" className="qz-round-btn" aria-label="Retour à la connexion" onClick={p.onLogin}>
          ←
        </button>
        <span className="qz-kicker">{KICKERS[p.view]}</span>
        <span className="qz-topbar-spacer" />
      </div>

      {p.view === 'forgot' && (
        <>
          <Seal src={AVATARS[0].src} />
          <div className="qz-pw-head qz-pw-in">
            <h2 className="qz-h2">
              Mot de passe <em>oublié</em>
            </h2>
            <p className="qz-auth-desc">
              Indique l'adresse e-mail de ton compte. Nous t'envoyons un lien pour choisir un nouveau mot de passe.
            </p>
          </div>
          <form
            className="qz-auth-form qz-pw-form"
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              if (!p.busy) p.onSend();
            }}
          >
            <div className="qz-field">
              <label className="qz-label" htmlFor="qz-fg-email">
                E-mail
              </label>
              <input
                id="qz-fg-email"
                className="qz-input"
                type="email"
                inputMode="email"
                value={p.email}
                placeholder="prenom@exemple.fr"
                autoComplete="email"
                autoCapitalize="off"
                onChange={(e) => {
                  p.onEmail(e.target.value);
                  clear();
                }}
              />
            </div>
            {errorBox}
            <button type="submit" className="qz-btn qz-btn--gold qz-auth-submit" disabled={p.busy}>
              {p.busy ? 'Un instant…' : 'Recevoir le lien'}
              <span className="qz-shine" aria-hidden="true" />
            </button>
          </form>
        </>
      )}

      {p.view === 'sent' && (
        <>
          <Seal src={AVATARS[1].src} />
          <div className="qz-pw-head qz-pw-in">
            <h2 className="qz-h2">
              Regarde tes <em>e-mails</em>
            </h2>
            <p className="qz-auth-desc">
              Si un compte existe avec l'adresse <span className="qz-pw-email">{p.email}</span>, tu vas recevoir un lien
              dans quelques minutes.
            </p>
          </div>
          <ol className="qz-pw-tips">
            {[
              "Le lien est valable 1 heure et ne sert qu'une fois.",
              'Pense à regarder dans les courriers indésirables.',
              p.from ? `L'e-mail vient de ${p.from}.` : "L'e-mail vient de l'équipe Bibliae."
            ].map((t, i) => (
              <li key={i}>
                <span className="qz-pw-tip-n" aria-hidden="true">
                  {['I', 'II', 'III'][i]}
                </span>
                <span>{t}</span>
              </li>
            ))}
          </ol>
          {p.error && <div className="qz-pw-form">{errorBox}</div>}
          <div className="qz-pw-actions">
            <button
              type="button"
              className="qz-btn qz-btn--ghost qz-tabular"
              onClick={p.onResend}
              disabled={p.resendIn > 0 || p.busy}
            >
              {p.resendIn > 0 ? `Renvoyer l'e-mail dans ${p.resendIn} s` : "Renvoyer l'e-mail"}
            </button>
            <button type="button" className="qz-pw-quiet" onClick={p.onEditEmail}>
              Modifier l'adresse e-mail
            </button>
          </div>
        </>
      )}

      {p.view === 'reset' && (
        <>
          <Seal src={AVATARS[0].src} />
          <div className="qz-pw-head qz-pw-in">
            <h2 className="qz-h2">
              Nouveau <em>mot de passe</em>
            </h2>
            <p className="qz-auth-desc">
              Pour le compte <span className="qz-pw-email">{p.email}</span>.
            </p>
          </div>
          <form
            className="qz-auth-form qz-pw-form"
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              if (p.busy) return;
              p.onSubmitReset(np1, np2);
            }}
          >
            {/* Pour les gestionnaires de mots de passe : le compte concerné. */}
            <input type="email" value={p.email} autoComplete="username" readOnly hidden />
            <div className="qz-field">
              <label className="qz-label" htmlFor="qz-np1">
                Nouveau mot de passe
              </label>
              <div className="qz-pw-wrap">
                <input
                  id="qz-np1"
                  className="qz-input qz-pw-input"
                  type={showPw ? 'text' : 'password'}
                  value={np1}
                  placeholder="8 caractères minimum"
                  autoComplete="new-password"
                  aria-describedby="qz-pw-strength"
                  onChange={(e) => {
                    setNp1(e.target.value);
                    clear();
                  }}
                />
                <button
                  type="button"
                  className="qz-pw-toggle"
                  aria-pressed={showPw}
                  aria-label={showPw ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                  // Garde le focus (et le clavier) dans le champ.
                  onPointerDown={(e) => e.preventDefault()}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => setShowPw((v) => !v)}
                >
                  {showPw ? 'Masquer' : 'Afficher'}
                </button>
              </div>
              <div className="qz-pw-bars" aria-hidden="true">
                {[0, 1, 2].map((i) => (
                  <span key={i} style={i < strength ? { background: STRENGTH_COLORS[strength - 1] } : undefined} />
                ))}
              </div>
              <div id="qz-pw-strength" className={`qz-pw-strength is-${strength}`} aria-live="polite">
                {np1 ? STRENGTH_LABELS[strength] : 'Mélange lettres, chiffres et un signe pour un mot de passe solide.'}
              </div>
            </div>
            <div className="qz-field">
              <label className="qz-label" htmlFor="qz-np2">
                Confirmer le mot de passe
              </label>
              <input
                id="qz-np2"
                className="qz-input"
                type={showPw ? 'text' : 'password'}
                value={np2}
                autoComplete="new-password"
                onChange={(e) => {
                  setNp2(e.target.value);
                  clear();
                }}
              />
            </div>
            {errorBox}
            <button type="submit" className="qz-btn qz-btn--gold qz-auth-submit" disabled={p.busy}>
              {p.busy ? 'Un instant…' : 'Enregistrer'}
              <span className="qz-shine" aria-hidden="true" />
            </button>
            <p className="qz-note qz-pw-note">Tu seras déconnecté de tes autres appareils.</p>
          </form>
        </>
      )}

      {p.view === 'done' && (
        <>
          <div className="qz-pw-seal qz-pw-seal--done" aria-hidden="true">
            <span className="qz-pw-seal-glow" />
            <span className="qz-pw-check">✓</span>
          </div>
          <div className="qz-pw-head qz-pw-in">
            <h2 className="qz-h2">
              Mot de passe <em>modifié</em>
            </h2>
            <p className="qz-auth-desc">
              Tu peux te connecter avec ton nouveau mot de passe. Un e-mail de confirmation t'a été envoyé.
            </p>
          </div>
          <div className="qz-pw-form">
            <button type="button" className="qz-btn qz-btn--gold qz-auth-submit" onClick={p.onLogin}>
              Me connecter
              <span className="qz-shine" aria-hidden="true" />
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default QuizPassword;

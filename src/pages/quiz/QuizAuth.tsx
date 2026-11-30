import { useState } from 'react';
import { RANKS } from './quizLevels';

export interface AuthForm {
  pseudo: string;
  email: string;
  password: string;
}

interface Props {
  mode: 'signup' | 'login';
  /** Adresse déjà connue (retour du mot de passe oublié). */
  initialEmail?: string;
  busy: boolean;
  error: string;
  onSubmit: (form: AuthForm) => void;
  onBack: () => void;
  onSwap: () => void;
  onClearError: () => void;
  /** Connexion : « Mot de passe oublié ? », avec l'adresse déjà saisie. */
  onForgot?: (email: string) => void;
}

/** Inscription (pseudo, e-mail, mot de passe) ou connexion. */
const QuizAuth: React.FC<Props> = ({ mode, initialEmail = '', busy, error, onSubmit, onBack, onSwap, onClearError, onForgot }) => {
  const [form, setForm] = useState<AuthForm>({ pseudo: '', email: initialEmail, password: '' });
  const [showPw, setShowPw] = useState(false);
  const signup = mode === 'signup';
  const set = (patch: Partial<AuthForm>) => {
    setForm((f) => ({ ...f, ...patch }));
    if (error) onClearError();
  };

  return (
    <div className="qz-screen qz-auth">
      <div className="qz-topbar">
        <button type="button" className="qz-round-btn" aria-label="Retour" onClick={onBack}>
          ←
        </button>
        <span className="qz-kicker">{signup ? 'Inscription' : 'Connexion'}</span>
        <span className="qz-topbar-spacer" />
      </div>
      <div className="qz-auth-head qz-in">
        <h2 className="qz-h2">{signup ? 'Rejoins le classement' : 'Bon retour parmi nous'}</h2>
        <p className="qz-auth-desc">
          {signup
            ? 'Crée ton compte pour jouer au quiz du jour et comparer ton score avec tous les joueurs.'
            : 'Connecte-toi pour retrouver ton score, ta série et ta place au classement.'}
        </p>
      </div>

      <form
        className="qz-auth-form"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          if (!busy) onSubmit(form);
        }}
      >
        {signup && (
          <>
            <div className="qz-auth-start">
              <img src={RANKS[0].src} alt="" width={48} height={48} draggable={false} />
              <p>
                Tu commences au <b>niveau 1</b> avec le médaillon de la Bible. Les {RANKS.length - 1} autres se gagnent
                en jouant au quiz du jour.
              </p>
            </div>
            <div className="qz-field">
              <label className="qz-label" htmlFor="qz-pseudo">
                Pseudo (visible dans le classement)
              </label>
              <input
                id="qz-pseudo"
                className="qz-input"
                value={form.pseudo}
                maxLength={16}
                placeholder="Ex. Théophile"
                autoComplete="nickname"
                onChange={(e) => set({ pseudo: e.target.value })}
              />
            </div>
          </>
        )}
        <div className="qz-field">
          <label className="qz-label" htmlFor="qz-email">
            E-mail
          </label>
          <input
            id="qz-email"
            className="qz-input"
            type="email"
            inputMode="email"
            value={form.email}
            placeholder="prenom@exemple.fr"
            autoComplete="email"
            autoCapitalize="off"
            onChange={(e) => set({ email: e.target.value })}
          />
        </div>
        <div className="qz-field">
          <label className="qz-label" htmlFor="qz-pass">
            Mot de passe
          </label>
          <div className="qz-pw-wrap">
            <input
              id="qz-pass"
              className="qz-input qz-pw-input"
              type={showPw ? 'text' : 'password'}
              value={form.password}
              placeholder="8 caractères minimum"
              autoComplete={signup ? 'new-password' : 'current-password'}
              onChange={(e) => set({ password: e.target.value })}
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
          {!signup && onForgot && (
            <div className="qz-forgot">
              <button type="button" className="qz-forgot-link" onClick={() => onForgot(form.email.trim())}>
                Mot de passe oublié ?
              </button>
            </div>
          )}
        </div>
        {error && (
          <p role="alert" className="qz-error">
            {error}
          </p>
        )}
        <button type="submit" className="qz-btn qz-btn--gold qz-auth-submit" disabled={busy}>
          {busy ? 'Un instant…' : signup ? 'Créer mon compte' : 'Me connecter'}
          <span className="qz-shine" aria-hidden="true" />
        </button>
      </form>
      <div className="qz-auth-swap">
        <button type="button" className="qz-link" onClick={onSwap}>
          {signup ? "J'ai déjà un compte" : 'Pas encore de compte ? Inscris-toi'}
        </button>
      </div>
    </div>
  );
};

export default QuizAuth;

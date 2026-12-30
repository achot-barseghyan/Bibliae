import { useId } from 'react';
import { useAccessibility } from '../hooks/useAccessibility';
import { TEXT_SCALE_MAX, TEXT_SCALE_MIN, TEXT_SCALE_STEP } from '../services/appDataStore';
import './AccessibilityPanel.css';

interface ToggleRowProps {
  title: string;
  description: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}

// Toute la ligne est cliquable (cible ≥ 44px) ; le bouton porte le rôle switch.
const ToggleRow: React.FC<ToggleRowProps> = ({
  title,
  description,
  checked,
  onChange
}) => (
  <div className="a11y-toggle-row" onClick={() => onChange(!checked)}>
    <div className="a11y-toggle-text">
      <p className="a11y-toggle-title">{title}</p>
      <p className="a11y-toggle-description">{description}</p>
    </div>
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={title}
      className={`a11y-switch${checked ? ' is-on' : ''}`}
      onClick={(e) => {
        e.stopPropagation();
        onChange(!checked);
      }}
    >
      <span className="a11y-switch-thumb" />
    </button>
  </div>
);

const AccessibilityPanel: React.FC = () => {
  const { settings, update, reset, isDefault } = useAccessibility();
  const sliderId = useId();
  const scaleRatio = (settings.textScale - TEXT_SCALE_MIN) / (TEXT_SCALE_MAX - TEXT_SCALE_MIN);

  return (
    <div className="a11y-panel">
      <div className="a11y-panel-header">
        <h2 className="a11y-panel-title">Accessibilité</h2>
        <button
          type="button"
          className="a11y-panel-reset"
          onClick={reset}
          disabled={isDefault}
        >
          {isDefault ? 'Par défaut' : 'Réinitialiser'}
        </button>
      </div>

      <div className="a11y-scale-header">
        <label className="a11y-panel-label" htmlFor={sliderId}>
          Taille du texte
        </label>
        <span className="a11y-scale-value" aria-hidden="true">
          {settings.textScale} %
        </span>
      </div>
      <div className="a11y-scale-row">
        <span className="a11y-scale-letter" aria-hidden="true">
          A
        </span>
        <input
          id={sliderId}
          type="range"
          className="a11y-scale-slider"
          min={TEXT_SCALE_MIN}
          max={TEXT_SCALE_MAX}
          step={TEXT_SCALE_STEP}
          value={settings.textScale}
          onChange={(e) => update('textScale', Number(e.target.value))}
          aria-valuetext={`${settings.textScale} %`}
          style={{ '--ratio': scaleRatio } as React.CSSProperties}
        />
        <span className="a11y-scale-letter is-large" aria-hidden="true">
          A
        </span>
      </div>

      <div className="a11y-toggle-list">
        <ToggleRow
          title="Interlignage large"
          description="Plus d'air entre les lignes"
          checked={settings.lineSpacing}
          onChange={(value) => update('lineSpacing', value)}
        />
        <ToggleRow
          title="Contraste renforcé"
          description="Encre plus sombre sur le crème"
          checked={settings.contrast}
          onChange={(value) => update('contrast', value)}
        />
        <ToggleRow
          title="Réduire les animations"
          description="Supprime transitions et fondus"
          checked={settings.reduceMotion}
          onChange={(value) => update('reduceMotion', value)}
        />
      </div>
    </div>
  );
};

export default AccessibilityPanel;

import { useState } from 'react';
import { liturgicalPsalmLabel, psalmFromLiturgical } from '../../utils/psalmNumbering';

interface Props {
  onOpen: (psalm: number) => void;
}

/**
 * La Bible de l'app numérote les psaumes comme l'hébreu ; la liturgie (AELF,
 * missels) les numérote un de moins entre 10 et 147. Ce petit champ ouvre le
 * psaume à partir du numéro lu dans la liturgie.
 */
const PsalmLiturgyFinder: React.FC<Props> = ({ onOpen }) => {
  const [value, setValue] = useState('');
  const n = Number(value);
  const target = value ? psalmFromLiturgical(n) : null;

  return (
    <div className="bible-psalm-finder" data-row>
      <p className="bible-psalm-finder-note">
        Numérotation de la Bible (hébraïque). Dans la liturgie, le même psaume a souvent un numéro de moins : le
        psaume 23 « Le Seigneur est mon berger » y est le psaume 22.
      </p>
      <form
        className="bible-psalm-finder-form"
        onSubmit={(e) => {
          e.preventDefault();
          if (target) onOpen(target);
        }}
      >
        <label className="bible-psalm-finder-label" htmlFor="bible-psalm-liturgy">
          Psaume de la liturgie n°
        </label>
        <input
          id="bible-psalm-liturgy"
          className="bible-psalm-finder-input"
          inputMode="numeric"
          enterKeyHint="go"
          maxLength={3}
          value={value}
          placeholder="22"
          onChange={(e) => setValue(e.target.value.replace(/\D/g, '').slice(0, 3))}
        />
        <button type="submit" className="bible-psalm-finder-go" disabled={!target}>
          {target ? `Ouvrir le psaume ${target}` : 'Ouvrir'}
        </button>
      </form>
      {value && !target && <p className="bible-psalm-finder-hint">Les psaumes vont de 1 à 150.</p>}
      {target && liturgicalPsalmLabel(target).includes('partie') && (
        <p className="bible-psalm-finder-hint">
          Dans la Bible, ce psaume de la liturgie est coupé en deux : les psaumes {target} et {target + 1}.
        </p>
      )}
      {target && (n === 114 || n === 115 || n === 146 || n === 147) && (
        <p className="bible-psalm-finder-hint">
          Dans la Bible, les psaumes {n === 114 || n === 115 ? '114 et 115' : '146 et 147'} de la liturgie n'en font
          qu'un : le psaume {target}.
        </p>
      )}
    </div>
  );
};

export default PsalmLiturgyFinder;

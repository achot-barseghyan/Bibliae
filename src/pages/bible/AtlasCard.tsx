import { useNavigate } from 'react-router-dom';
import { atlasImg } from '../../data/atlas';
import { tapHaptic } from '../../utils/haptics';
import './AtlasCard.css';

/** Entrée de l'Atlas biblique, sous le plan de lecture. */
const AtlasCard: React.FC = () => {
  const navigate = useNavigate();
  return (
    <button
      type="button"
      className="atlas-entry"
      onClick={() => {
        tapHaptic();
        navigate('/atlas');
      }}
    >
      <span className="atlas-entry-thumb" aria-hidden="true">
        <img src={atlasImg('terre-sainte')} alt="" />
      </span>
      <span className="atlas-entry-text">
        <span className="atlas-entry-kicker">Atlas biblique</span>
        <span className="atlas-entry-title">Les lieux de la Bible</span>
        <span className="atlas-entry-sub">Cartes interactives, de l'Exode à saint Paul</span>
      </span>
      <span className="atlas-entry-arrow" aria-hidden="true">
        →
      </span>
    </button>
  );
};

export default AtlasCard;

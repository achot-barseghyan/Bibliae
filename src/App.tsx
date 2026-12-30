import { Navigate, Route } from 'react-router-dom';
import { IonApp, IonRouterOutlet, setupIonicReact } from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import { useApplyReducedMotion } from './hooks/useReducedMotion';
import UpdateSheet from './components/UpdateSheet';
import DeepLinks from './components/DeepLinks';
import RosaceMenuHost from './components/nav/RosaceMenuHost';
import GlobalSearch from './pages/accueil/GlobalSearch';
import { BibleReadingPrefsProvider } from './hooks/useBibleReadingPrefs';
import CompendiumTabs from './navigation/CompendiumTabs';
import Bible from './pages/Bible';
import Rosaire from './pages/Rosaire';
import Prier from './pages/Prier';
import PriereDuJour from './pages/PriereDuJour';
import Quiz from './pages/Quiz';
import FigureDetail from './pages/figures/FigureDetail';
import Abbayes from './pages/eglise/Abbayes';
import Ordres from './pages/eglise/Ordres';
import Parcours from './pages/eglise/Parcours';
import Paroisses from './pages/eglise/Paroisses';
import ParoisseDetail from './pages/eglise/ParoisseDetail';
import PourquoiCroire from './pages/eglise/PourquoiCroire';
import Rubrique from './pages/eglise/Rubrique';
import Saints from './pages/eglise/Saints';
import CouncilText from './pages/CouncilText';
import Reglages from './pages/Reglages';
import APropos from './pages/reglages/APropos';
import Sources from './pages/reglages/Sources';
import Contact from './pages/reglages/Contact';
import Favoris from './pages/Favoris';
import JourLiturgique from './pages/JourLiturgique';
import LiturgieLecture from './pages/liturgie/LiturgieLecture';
import EvenementDetail from './pages/evenements/EvenementDetail';
import Catechisme from './pages/Catechisme';
import AtlasIndex from './pages/atlas/AtlasIndex';
import AtlasCarte from './pages/atlas/AtlasCarte';
import LieuxOpeningNotice from './components/LieuxOpeningNotice';

/* Core CSS required for Ionic components to work properly */
import '@ionic/react/css/core.css';

/* Basic CSS for apps built with Ionic */
import '@ionic/react/css/normalize.css';
import '@ionic/react/css/structure.css';
import '@ionic/react/css/typography.css';

/* Optional CSS utils that can be commented out */
import '@ionic/react/css/padding.css';
import '@ionic/react/css/float-elements.css';
import '@ionic/react/css/text-alignment.css';
import '@ionic/react/css/text-transformation.css';
import '@ionic/react/css/flex-utils.css';
import '@ionic/react/css/display.css';

/**
 * Ionic Dark Mode
 * -----------------------------------------------------
 * For more info, please see:
 * https://ionicframework.com/docs/theming/dark-mode
 */

/* Bibliae uses a single fixed manuscript palette — no dark variant */
/* import '@ionic/react/css/palettes/dark.always.css'; */
/* import '@ionic/react/css/palettes/dark.class.css'; */
/* import '@ionic/react/css/palettes/dark.system.css'; */

/* Theme variables */
import './theme/variables.css';
import './theme/desktopFrame.css';

setupIonicReact();

const App: React.FC = () => {
  // « Réduire les animations » appliqué partout (CSS, framer-motion, Web Animations).
  useApplyReducedMotion();

  return (
    <div className="app-shell">
      <IonApp>
        <BibleReadingPrefsProvider>
          <IonReactRouter>
            <GlobalSearch>
              <IonRouterOutlet>
                <Route path="/compendium/*" element={<CompendiumTabs />} />
                <Route path="/bible/*" element={<Bible />} />
                <Route path="/rosaire" element={<Rosaire />} />
                <Route path="/prier/*" element={<Prier />} />
                <Route path="/priere/:moment" element={<PriereDuJour />} />
                <Route path="/quiz" element={<Quiz />} />
                <Route path="/figures/:figureId" element={<FigureDetail />} />
                <Route path="/evenements/:eventId" element={<EvenementDetail />} />
                <Route path="/eglise/:rubrique" element={<Rubrique />} />
                <Route path="/eglise/:rubrique/:partie" element={<Rubrique />} />
                <Route path="/parcours" element={<Parcours />} />
                <Route path="/paroisses" element={<Paroisses />} />
                <Route path="/paroisses/:parishId" element={<ParoisseDetail />} />
                <Route path="/pourquoi-croire" element={<PourquoiCroire />} />
                <Route path="/saints" element={<Saints />} />
                <Route path="/ordres" element={<Ordres />} />
                <Route path="/abbayes" element={<Abbayes />} />
                <Route path="/credo/:councilId" element={<CouncilText />} />
                <Route path="/reglages" element={<Reglages />} />
                <Route path="/a-propos" element={<APropos />} />
                <Route path="/sources" element={<Sources />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/favoris" element={<Favoris />} />
                <Route path="/liturgie" element={<JourLiturgique />} />
                <Route path="/liturgie/:date" element={<JourLiturgique />} />
                <Route path="/liturgie/:date/:part" element={<LiturgieLecture />} />
                <Route path="/catechisme/:ref" element={<Catechisme />} />
                <Route path="/atlas" element={<AtlasIndex />} />
                <Route path="/atlas/:carteId" element={<AtlasCarte />} />
                <Route path="/" element={<Navigate to="/compendium/accueil" replace />} />
              </IonRouterOutlet>
              <LieuxOpeningNotice />
              <UpdateSheet />
              <DeepLinks />
              <RosaceMenuHost />
            </GlobalSearch>
          </IonReactRouter>
        </BibleReadingPrefsProvider>
      </IonApp>
    </div>
  );
};

export default App;

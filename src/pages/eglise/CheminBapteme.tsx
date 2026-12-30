import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useNavigationType } from 'react-router-dom';
import { IonContent, IonPage } from '@ionic/react';
import WorldButton from '../../components/nav/WorldButton';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useScrollMemory } from '../../hooks/useScrollMemory';
import { tapHaptic } from '../../utils/haptics';
import { egliseImg, rubriquePath } from '../../data/egliseRubriques';
import {
  CHEMIN_CHAPITRES,
  CHEMIN_ESSENTIEL,
  CHEMIN_SOURCES,
  type CheminBloc
} from '../../data/cheminBapteme';
import { useBackToRubrique } from './rubriqueNav';
import './Rubrique.css';
import './CheminBapteme.css';

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
/** Glyphe en texte (U+FE0E) : Android l'afficherait sinon en emoji. */
const txt = (g: string) => `${g}︎`;
/** Étape mise en avant dans la frise : la nuit de Pâques. */
const KEY_STEP = 5;

// Questions ouvertes, pour la session : au retour, la page retrouve la même
// hauteur, donc la même position de défilement.
let openMemory = new Set<number>([0]);

/** « CEC § 1265-1266 » renvoie au paragraphe du Catéchisme dans l'app. */
const Ref: React.FC<{ value: string; className: string }> = ({ value, className }) => {
  const navigate = useNavigate();
  const cec = value.match(/^CEC § (.+)$/)?.[1];
  if (!cec) return <span className={className}>{value}</span>;
  return (
    <button
      type="button"
      className={`${className} cb-ref-link`}
      onClick={() => {
        tapHaptic();
        navigate(`/catechisme/${cec}`);
      }}
    >
      {value}
    </button>
  );
};

const Bloc: React.FC<{ bloc: CheminBloc; open: Set<number>; toggle: (i: number) => void }> = ({
  bloc,
  open,
  toggle
}) => {
  switch (bloc.t) {
    case 'p':
      return (
        <p className="cb-p" data-rv>
          {bloc.drop && <span className="cb-drop">{bloc.text[0]}</span>}
          {bloc.drop ? bloc.text.slice(1) : bloc.text}
        </p>
      );
    case 'quote':
      return (
        <figure className="cb-quote" data-rv>
          <span className="cb-quote-mark" aria-hidden="true">
            »
          </span>
          <blockquote className="cb-quote-text">« {bloc.text} »</blockquote>
          <figcaption className="cb-quote-src">{bloc.src}</figcaption>
        </figure>
      );
    case 'note':
      return (
        <aside className="cb-note" data-rv>
          <span className="cb-note-icon" aria-hidden="true">
            {txt(bloc.icon)}
          </span>
          <p className="cb-note-title">{bloc.title}</p>
          <p className="cb-note-text">{bloc.text}</p>
        </aside>
      );
    case 'list':
      return (
        <div className="cb-list" data-rv>
          <p className="cb-list-title">{bloc.title}</p>
          {bloc.items.map((item) => (
            <div key={item.head ?? item.text} className="cb-list-item">
              <span className="cb-list-mark" aria-hidden="true">
                {txt(item.mark)}
              </span>
              <span className="cb-list-body">
                {item.head && <span className="cb-list-head">{item.head}</span>}
                <span className="cb-list-text">{item.text}</span>
                {item.ref && <Ref value={item.ref} className="cb-list-ref" />}
              </span>
            </div>
          ))}
        </div>
      );
    case 'timeline':
      return (
        <ol className="cb-timeline">
          {bloc.steps.map((step, i) => (
            <li
              key={step.title}
              className={`cb-step${i === KEY_STEP ? ' is-key' : i % 2 ? ' is-blue' : ''}`}
              data-tl
            >
              <span className="cb-step-rail" aria-hidden="true">
                <span className="cb-step-node">{ROMAN[i]}</span>
                {i < bloc.steps.length - 1 && <span className="cb-step-line" />}
              </span>
              <span className="cb-step-body">
                <span className="cb-step-when">{step.when}</span>
                <span className="cb-step-title">{step.title}</span>
                <span className="cb-step-text">{step.text}</span>
                {step.gesture && <span className="cb-step-gesture">{step.gesture}</span>}
                {step.name && (
                  <span className="cb-step-name">
                    <b>On devient :</b> {step.name}
                  </span>
                )}
              </span>
            </li>
          ))}
        </ol>
      );
    case 'gestures':
      return (
        <>
          <div className="cb-gestures" data-rv>
            {bloc.items.map((g, i) => (
              <div
                key={g.title}
                className="cb-gesture"
                style={{ background: `linear-gradient(160deg, ${g.color}, #141C30)` }}
              >
                <span className="cb-gesture-n" aria-hidden="true">
                  {i + 1}
                </span>
                <span className="cb-gesture-icon" aria-hidden="true">
                  {txt(g.icon)}
                </span>
                <p className="cb-gesture-title">{g.title}</p>
                <p className="cb-gesture-text">{g.text}</p>
                <p className="cb-gesture-sense">{g.sense}</p>
              </div>
            ))}
          </div>
          <p className="cb-gestures-hint">Fais glisser pour voir les {bloc.items.length} gestes →</p>
        </>
      );
    case 'faq':
      return (
        <div className="cb-faq">
          {bloc.items.map((f, i) => {
            const on = open.has(i);
            return (
              <div key={f.q} className={`cb-faq-item${on ? ' is-open' : ''}`} data-rv>
                <button type="button" className="cb-faq-q" aria-expanded={on} onClick={() => toggle(i)}>
                  <span>{f.q}</span>
                  <span className="cb-faq-btn" aria-hidden="true">
                    +
                  </span>
                </button>
                {on && (
                  <div className="cb-faq-a">
                    <p>{f.a}</p>
                    {f.ref && <Ref value={f.ref} className="cb-faq-ref" />}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      );
    case 'glossary':
      return (
        <dl className="cb-glossary" data-rv>
          {bloc.items.map((g) => (
            <div key={g.term} className="cb-glossary-item">
              <dt>{g.term}</dt>
              <dd>{g.def}</dd>
            </div>
          ))}
        </dl>
      );
  }
};

const CheminBapteme: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const isBack = useNavigationType() === 'POP';
  const reduced = useReducedMotion();
  const back = useBackToRubrique('bapteme');

  const contentRef = useRef<HTMLIonContentElement>(null);
  const pageRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const chapterRefs = useRef<(HTMLElement | null)[]>([]);
  useScrollMemory(contentRef, 'chemin-bapteme');

  const [active, setActive] = useState(0);
  const [progress, setProgress] = useState(0);
  const [open, setOpen] = useState<Set<number>>(() => (isBack ? openMemory : new Set([0])));
  useEffect(() => {
    openMemory = open;
  }, [open]);

  const toggle = (i: number) => {
    tapHaptic();
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  };

  // Apparition des blocs au défilement (tout est visible d'emblée si le
  // mouvement est réduit, ou sans IntersectionObserver).
  useEffect(() => {
    const page = pageRef.current;
    if (!page) return;
    const nodes = () => page.querySelectorAll<HTMLElement>('[data-rv]:not(.is-on),[data-tl]:not(.is-on)');
    if (reduced || typeof IntersectionObserver === 'undefined') {
      nodes().forEach((n) => n.classList.add('is-on'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('is-on');
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.12 }
    );
    nodes().forEach((n) => io.observe(n));
    // Les réponses ouvertes plus tard ne portent pas d'animation : rien à suivre.
    return () => io.disconnect();
  }, [reduced]);

  // Barre de progression et chapitre courant.
  const onScroll = async () => {
    const content = contentRef.current;
    if (!content) return;
    const scroller = await content.getScrollElement();
    const max = scroller.scrollHeight - scroller.clientHeight;
    setProgress(max > 0 ? Math.min(100, Math.round((100 * scroller.scrollTop) / max)) : 0);
    const limit = (navRef.current?.getBoundingClientRect().bottom ?? 0) + 40;
    let current = 0;
    chapterRefs.current.forEach((sec, i) => {
      if (sec && sec.getBoundingClientRect().top <= limit) current = i;
    });
    setActive(current);
  };

  // Le chapitre courant reste visible dans le sommaire.
  useEffect(() => {
    const nav = navRef.current;
    const chip = nav?.children[active + 1] as HTMLElement | undefined;
    if (!nav || !chip) return;
    const left = chip.offsetLeft - (nav.clientWidth - chip.offsetWidth) / 2;
    nav.scrollTo({ left, behavior: reduced ? 'auto' : 'smooth' });
  }, [active, reduced]);

  const jump = async (i: number) => {
    const content = contentRef.current;
    const target = chapterRefs.current[i];
    if (!content || !target) return;
    tapHaptic();
    const scroller = await content.getScrollElement();
    const top = target.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop;
    const bar = navRef.current?.parentElement?.offsetHeight ?? 56;
    await content.scrollToPoint(0, top - bar + 12, reduced ? 0 : 500);
  };

  const go = (path: string) => {
    tapHaptic();
    navigate(path);
  };

  return (
    <IonPage>
      <IonContent ref={contentRef} fullscreen scrollEvents onIonScroll={onScroll} className="rubrique-content">
        <div ref={pageRef} className="cb-page">
          <header className="cb-hero">
            <span className="cb-hero-photo" style={{ backgroundImage: `url('${egliseImg('bapteme/chemin')}')` }} />
            <span className="cb-hero-veil" />
            <div className="cb-hero-top">
              <button type="button" className="cb-hero-back" onClick={back}>
                ← Devenir chrétien
              </button>
              <span className="cb-hero-tag">VI · 1 / 2</span>
            </div>
            <div className="cb-hero-text">
              <p className="cb-hero-kicker">Devenir chrétien · Les sacrements</p>
              <h1 className="cb-hero-title">
                Le chemin
                <br />
                <em>du baptême</em>
              </h1>
              <p className="cb-hero-lead">
                Ce qu'est le baptême, ce qu'il change, et comment un adulte s'y prépare, de la première rencontre à la
                nuit de Pâques.
              </p>
              <div className="cb-hero-meta">
                <span>Lecture 12 min</span>
                <span>{CHEMIN_CHAPITRES.length} chapitres</span>
                <span>Catéchisme · Rituel</span>
              </div>
            </div>
          </header>

          <div className="cb-sticky">
            <div className="cb-progress" aria-hidden="true">
              <span style={{ width: `${progress}%` }} />
            </div>
            <nav ref={navRef} className="cb-chips" aria-label="Sommaire">
              <button type="button" className="cb-chips-back" aria-label="Retour à Devenir chrétien" onClick={back}>
                ←
              </button>
              {CHEMIN_CHAPITRES.map((ch, i) => (
                <button
                  key={ch.id}
                  type="button"
                  className={`cb-chip${i === active ? ' is-current' : ''}`}
                  aria-current={i === active ? 'true' : undefined}
                  onClick={() => jump(i)}
                >
                  <span className="cb-chip-num">{ROMAN[i]}</span>
                  {ch.short}
                </button>
              ))}
            </nav>
          </div>

          <section className="cb-essentials" data-rv>
            <span className="cb-essentials-rays" aria-hidden="true" />
            <p className="cb-essentials-label">L'essentiel en 30 secondes</p>
            <ol>
              {CHEMIN_ESSENTIEL.map((line, i) => (
                <li key={line}>
                  <span className="cb-essentials-n" aria-hidden="true">
                    {i + 1}
                  </span>
                  <span>{line}</span>
                </li>
              ))}
            </ol>
          </section>

          {CHEMIN_CHAPITRES.map((ch, i) => (
            <section
              key={ch.id}
              ref={(el) => {
                chapterRefs.current[i] = el;
              }}
              className="cb-chapter"
            >
              <div className="cb-chapter-head" data-rv>
                <div className="cb-chapter-roman">
                  <span>{ROMAN[i]}</span>
                  <span className="cb-chapter-rule" aria-hidden="true" />
                </div>
                <h2 className="cb-chapter-title">{ch.title}</h2>
                <p className="cb-chapter-kicker">{ch.kicker}</p>
              </div>
              {ch.blocks.map((bloc, k) => (
                <Bloc key={k} bloc={bloc} open={open} toggle={toggle} />
              ))}
            </section>
          ))}

          <section className="cb-cta" data-rv>
            <span className="cb-cta-photo" style={{ backgroundImage: `url('${egliseImg('bapteme/parler')}')` }} />
            <div className="cb-cta-body">
              <p className="cb-cta-kicker">Faire le premier pas</p>
              <h2 className="cb-cta-title">
                Une simple rencontre, <em>sans engagement</em>
              </h2>
              <p className="cb-cta-text">
                Contacte l'accueil de ta paroisse ou le service du catéchuménat de ton diocèse. Dis simplement :
                « J'aimerais en savoir plus sur le baptême. » Un prêtre ou un accompagnateur te proposera un premier
                rendez-vous.
              </p>
              <button type="button" className="cb-cta-btn" onClick={() => go('/paroisses')}>
                Trouver une paroisse
              </button>
            </div>
          </section>

          <section className="cb-sources" data-rv>
            <p className="cb-sources-label">Sources</p>
            {CHEMIN_SOURCES.map((s) => (
              <p key={s}>{s}</p>
            ))}
          </section>

          <p className="cb-closing">« Il n'est jamais trop tard pour demander le baptême. »</p>

          <button
            type="button"
            className="rubrique-next"
            onClick={() => {
              tapHaptic();
              navigate(rubriquePath('bapteme', 'parler'), { replace: true, state: location.state });
            }}
          >
            <span>
              <span className="rubrique-next-kicker">Partie suivante · Devenir chrétien</span>
              <span className="rubrique-next-title">Parler à une paroisse</span>
            </span>
            <span className="rubrique-next-arrow" aria-hidden="true">
              →
            </span>
          </button>
        </div>

        <WorldButton />
      </IonContent>
    </IonPage>
  );
};

export default CheminBapteme;

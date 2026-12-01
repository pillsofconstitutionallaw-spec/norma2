'use client';

import { useState, useRef, useEffect, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

import { carte as cartePrivato, meta as metaPrivato, argomenti as argomentiPrivato } from '@/src/data/cards/diritto-privato';
import { carte as carteCostituzionale, meta as metaCostituzionale, argomenti as argomentiCostituzionale } from '@/src/data/cards/diritto-costituzionale';
import { carte as carteInternazionale, meta as metaInternazionale, argomenti as argomentiInternazionale } from '@/src/data/cards/diritto-internazionale';
import { carte as carteIntPrivato, meta as metaIntPrivato, argomenti as argomentiIntPrivato } from '@/src/data/cards/diritto-internazionale-privato';
import { carte as carteRomano, meta as metaRomano, argomenti as argomentiRomano } from '@/src/data/cards/diritto-romano';
import { carte as carteLavoro, meta as metaLavoro, argomenti as argomentiLavoro } from '@/src/data/cards/diritto-del-lavoro';
import { carte as cartePenale, meta as metaPenale, argomenti as argomentiPenale } from '@/src/data/cards/diritto-penale';
import { carte as carteUE, meta as metaUE, argomenti as argomentiUE } from '@/src/data/cards/diritto-ue';
import { carte as carteAmm, meta as metaAmm, argomenti as argomentiAmm } from '@/src/data/cards/diritto-amministrativo';
import { carte as carteComm, meta as metaComm, argomenti as argomentiComm } from '@/src/data/cards/diritto-commerciale';
import { carte as carteTrib, meta as metaTrib, argomenti as argomentiTrib } from '@/src/data/cards/diritto-tributario';
import { carte as carteProcCiv, meta as metaProcCiv, argomenti as argomentiProcCiv } from '@/src/data/cards/diritto-processuale-civile';

type Carta = { domanda: string; risposta: string; argomento?: string };
type Materia = { id: string; titolo: string; colore: string; bg: string; icona: string; carte: Carta[]; argomenti?: string[] };
type Opzione = { testo: string; corretta: boolean };
type GameScreen = 'selezione' | 'argomenti' | 'milionario' | 'trivia' | 'abbina';
type GameId = 'milionario' | 'trivia' | 'abbina';
type AbbinaPair = { id: string; termine: string; definizione: string };

const MATERIE: Materia[] = [
  { id: 'privato',        titolo: metaPrivato.titolo,         colore: metaPrivato.colore,         bg: metaPrivato.bg,         icona: metaPrivato.icona,         carte: cartePrivato,        argomenti: argomentiPrivato },
  { id: 'costituzionale', titolo: metaCostituzionale.titolo,  colore: metaCostituzionale.colore,  bg: metaCostituzionale.bg,  icona: metaCostituzionale.icona,  carte: carteCostituzionale, argomenti: argomentiCostituzionale },
  { id: 'internazionale', titolo: metaInternazionale.titolo,  colore: metaInternazionale.colore,  bg: metaInternazionale.bg,  icona: metaInternazionale.icona,  carte: carteInternazionale, argomenti: argomentiInternazionale },
  { id: 'int-privato',    titolo: metaIntPrivato.titolo,      colore: metaIntPrivato.colore,      bg: metaIntPrivato.bg,      icona: metaIntPrivato.icona,      carte: carteIntPrivato,     argomenti: argomentiIntPrivato },
  { id: 'romano',         titolo: metaRomano.titolo,          colore: metaRomano.colore,          bg: metaRomano.bg,          icona: metaRomano.icona,          carte: carteRomano,         argomenti: argomentiRomano },
  { id: 'lavoro',         titolo: metaLavoro.titolo,          colore: metaLavoro.colore,          bg: metaLavoro.bg,          icona: metaLavoro.icona,          carte: carteLavoro,         argomenti: argomentiLavoro },
  { id: 'penale',         titolo: metaPenale.titolo,          colore: metaPenale.colore,          bg: metaPenale.bg,          icona: metaPenale.icona,          carte: cartePenale,         argomenti: argomentiPenale },
  { id: 'ue',             titolo: metaUE.titolo,              colore: metaUE.colore,              bg: metaUE.bg,              icona: metaUE.icona,              carte: carteUE,             argomenti: argomentiUE },
  { id: 'amministrativo', titolo: metaAmm.titolo,             colore: metaAmm.colore,             bg: metaAmm.bg,             icona: metaAmm.icona,             carte: carteAmm,            argomenti: argomentiAmm },
  { id: 'commerciale',    titolo: metaComm.titolo,            colore: metaComm.colore,            bg: metaComm.bg,            icona: metaComm.icona,            carte: carteComm,           argomenti: argomentiComm },
  { id: 'tributario',     titolo: metaTrib.titolo,            colore: metaTrib.colore,            bg: metaTrib.bg,            icona: metaTrib.icona,            carte: carteTrib,           argomenti: argomentiTrib },
  { id: 'proc-civile',    titolo: metaProcCiv.titolo,         colore: metaProcCiv.colore,         bg: metaProcCiv.bg,         icona: metaProcCiv.icona,         carte: carteProcCiv,        argomenti: argomentiProcCiv },
];

const GIOCHI: Record<GameId, { nome: string; logo: string; colore: string }> = {
  milionario: { nome: 'Chi vuole essere Laureato', logo: '/game-logo-laureato.png', colore: '#d97706' },
  trivia:     { nome: 'Trivia Track',              logo: '/game-logo-trivia.png',   colore: '#7c3aed' },
  abbina:     { nome: 'Associa le Definizioni',    logo: '/game-logo-abbina.png',   colore: '#059669' },
};

const SCALETTA = [
  { n:1,  label:'Matricola',     safe:false },
  { n:2,  label:'Primo esame',   safe:false },
  { n:3,  label:'18/30',         safe:false },
  { n:4,  label:'21/30',         safe:false },
  { n:5,  label:'24/30',         safe:true  },
  { n:6,  label:'25/30',         safe:false },
  { n:7,  label:'26/30',         safe:false },
  { n:8,  label:'27/30',         safe:false },
  { n:9,  label:'28/30',         safe:false },
  { n:10, label:'29/30',         safe:true  },
  { n:11, label:'30/30',         safe:false },
  { n:12, label:'30 e lode',     safe:false },
  { n:13, label:'Tesi discussa', safe:false },
  { n:14, label:'Dottore!',      safe:false },
  { n:15, label:'🎓 Dottorato!', safe:false },
];

// Tempo per rispondere: come nel formato classico, nessun limite alle ultime domande
const TEMPO_PER_LIVELLO = (l: number): number | null => (l <= 5 ? 30 : l <= 10 ? 45 : null);

// Se si sbaglia si torna all'ultimo traguardo superato (livelli 5 e 10)
function livelloGarantito(sbagliatoAl: number): number {
  const traguardi = SCALETTA.filter(s => s.safe && s.n < sbagliatoAl).map(s => s.n);
  return traguardi.length ? Math.max(...traguardi) : 0;
}

function titoloPer(n: number): string {
  if (n >= 15) return 'Laureato con lode';
  if (n >= 11) return 'Dottore in Giurisprudenza';
  if (n >= 8) return 'Laureando';
  if (n >= 5) return 'Studente in corso';
  if (n >= 1) return 'Matricola';
  return 'Aspirante matricola';
}

function mescola<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function opzioniPer(pool: Carta[], carta: Carta): Opzione[] {
  const altri = mescola(pool.filter(c => c.risposta !== carta.risposta)).slice(0, 3);
  return mescola([{ testo: carta.risposta, corretta: true }, ...altri.map(r => ({ testo: r.risposta, corretta: false }))]);
}

// ─────────────────────────────────────────────
// SVG WHEEL (Trivia Track)
// ─────────────────────────────────────────────
function polarXY(cx: number, cy: number, r: number, deg: number) {
  const rad = ((deg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function WheelSVG({ rotation, size = 260 }: { rotation: number; size?: number }) {
  const cx = size / 2, cy = size / 2, r = size / 2 - 4;
  const n = MATERIE.length;
  const deg = 360 / n;
  return (
    <svg width={size} height={size} style={{ transform: `rotate(${rotation}deg)`, transition: 'transform 3.2s cubic-bezier(0.17,0.67,0.12,1)', display: 'block' }}>
      {MATERIE.map((m, i) => {
        const start = polarXY(cx, cy, r, i * deg);
        const end   = polarXY(cx, cy, r, (i + 1) * deg);
        const mid   = polarXY(cx, cy, r * 0.62, i * deg + deg / 2);
        return (
          <g key={m.id}>
            <path d={`M${cx},${cy} L${start.x},${start.y} A${r},${r} 0 0,1 ${end.x},${end.y} Z`} fill={m.colore} opacity={0.85} />
            <text x={mid.x} y={mid.y} textAnchor="middle" dominantBaseline="middle" fontSize={20}>{m.icona}</text>
          </g>
        );
      })}
      <circle cx={cx} cy={cy} r={18} fill="#f2f2f7" />
      <circle cx={cx} cy={cy} r={14} fill="#d97706" opacity={0.9} />
    </svg>
  );
}

// ─────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────
function GiocaContent() {
  const router = useRouter();
  const [screen, setScreen] = useState<GameScreen>('selezione');
  const [materiaTarget, setMateriaTarget] = useState<Materia | null>(null); // null = tutte

  // ── Selezione argomenti ──
  const [argMateria, setArgMateria] = useState<Materia | null>(null);
  const [argGame, setArgGame] = useState<GameId>('milionario');
  const [argSel, setArgSel] = useState<string[]>([]);

  // ── Milionario state ──
  const [livello, setLivello] = useState(1);
  const [mCarteGioco, setMCarteGioco] = useState<Carta[]>([]);
  const [mIndice, setMIndice] = useState(0);
  const [mOpzioni, setMOpzioni] = useState<Opzione[]>([]);
  const [mFase, setMFase] = useState<'scelta' | 'conferma' | 'rivelazione' | 'avanzamento'>('scelta');
  const [mSelezionata, setMSelezionata] = useState<number | null>(null);
  const [mConfermata, setMConfermata] = useState<number | null>(null);
  const [mEliminate, setMEliminate] = useState<number[]>([]);
  const [mAiuti, setMAiuti] = useState({ cinq: false, prof: false, comp: false, cambio: false });
  const [mVotes, setMVotes] = useState<number[] | null>(null);
  const [mProf, setMProf] = useState<number | null>(null);
  const [mScaletta, setMScaletta] = useState(false);
  const [mOver, setMOver] = useState(false);
  const [mVinto, setMVinto] = useState(false);
  const mPoolRef = useRef<Carta[]>([]);
  const mCarteRef = useRef<Carta[]>([]);
  const mIndiceRef = useRef(0);
  const mOpzioniRef = useRef<Opzione[]>([]);
  const [mScreenFlash, setMScreenFlash] = useState<'correct' | 'wrong' | null>(null);
  const [mTempo, setMTempo] = useState<number | null>(null);
  // Telefonata al prof: testo che si scrive man mano (scritti < 0 = sta squillando)
  const [mChiamata, setMChiamata] = useState<{ testo: string; scritti: number; secondi: number } | null>(null);
  const [mFinale, setMFinale] = useState(0);
  const [mMotivo, setMMotivo] = useState<'vinto' | 'sbagliato' | 'tempo' | 'ritirato'>('sbagliato');

  // ── Trivia state ──
  const [tRotazione, setTRotazione] = useState(0);
  const [tSpinning, setTSpinning] = useState(false);
  const [tMateria, setTMateria] = useState<Materia | null>(null);
  const [tCarta, setTCarta] = useState<Carta | null>(null);
  const [tOpzioni, setTOpzioni] = useState<Opzione[]>([]);
  const [tFase, setTFase] = useState<'spin' | 'question' | 'result' | 'over'>('spin');
  const [tVite, setTVite] = useState(3);
  const [tScore, setTScore] = useState(0);
  const [tRisposta, setTRisposta] = useState<'corretta' | 'sbagliata' | null>(null);
  const [tSelezionata, setTSelezionata] = useState<number | null>(null);
  const [tFlash, setTFlash] = useState<'correct' | 'wrong' | null>(null);
  const [tRound, setTRound] = useState(1);
  const [tQCount, setTQCount] = useState(0);
  const [tRoundFlash, setTRoundFlash] = useState(false);
  const [tVinto, setTVinto] = useState(false);
  const tPoolRef = useRef<Carta[]>([]);
  const tUsedRef = useRef<Set<string>>(new Set());
  const tQCountRef = useRef(0);
  const tRoundRef = useRef(1);

  // ── Abbina state ──
  const [aPairs, setAPairs] = useState<AbbinaPair[]>([]);
  const [aLeftOrder, setALeftOrder] = useState<string[]>([]);
  const [aRightOrder, setARightOrder] = useState<string[]>([]);
  const [aSelectedLeft, setASelectedLeft] = useState<string | null>(null);
  const [aMatched, setAMatched] = useState<string[]>([]);
  const [aWrong, setAWrong] = useState<string | null>(null); // pair id that was wrong
  const [aCorrectFlash, setACorrectFlash] = useState<string | null>(null);
  const [aVite, setAVite] = useState(3);
  const [aScore, setAScore] = useState(0);
  const [aRound, setARound] = useState(1);
  const [aOver, setAOver] = useState(false);
  const [aVinto, setAVinto] = useState(false);
  const [aRoundFlash, setARoundFlash] = useState(false);
  const aPoolRef = useRef<Carta[]>([]);
  const aOffsetRef = useRef(0);

  // Conto alla rovescia della domanda (in pausa durante la telefonata)
  useEffect(() => {
    if (screen !== 'milionario' || mOver || mTempo === null || mChiamata) return;
    if (mFase !== 'scelta' && mFase !== 'conferma') return;
    if (mTempo <= 0) {
      navigator.vibrate?.([80, 60, 80]);
      setMFinale(livelloGarantito(livello));
      setMMotivo('tempo');
      setMOver(true);
      return;
    }
    const t = setTimeout(() => setMTempo(x => (x === null ? null : x - 1)), 1000);
    return () => clearTimeout(t);
  }, [screen, mOver, mTempo, mFase, mChiamata, livello]);

  // Telefonata: prima squilla, poi il testo si scrive una lettera alla volta
  useEffect(() => {
    if (!mChiamata || mChiamata.scritti >= mChiamata.testo.length) return;
    const t = setTimeout(() => setMChiamata(c => (c ? { ...c, scritti: c.scritti + 1 } : c)), mChiamata.scritti < 0 ? 40 : 28);
    return () => clearTimeout(t);
  }, [mChiamata]);
  const chiamataAperta = !!mChiamata;
  const secondiChiamata = mChiamata?.secondi ?? 0;
  useEffect(() => {
    if (!chiamataAperta || secondiChiamata <= 0) return;
    const t = setTimeout(() => setMChiamata(c => (c ? { ...c, secondi: c.secondi - 1 } : c)), 1000);
    return () => clearTimeout(t);
  }, [chiamataAperta, secondiChiamata]);

  // ── Milionario functions ──
  function startMilionario(materia: Materia | null) {
    const pool = materia ? materia.carte : MATERIE.flatMap(m => m.carte);
    const carte = mescola(pool).slice(0, 15);
    const ops = opzioniPer(pool, carte[0]);
    mPoolRef.current = pool;
    mCarteRef.current = carte;
    mIndiceRef.current = 0;
    mOpzioniRef.current = ops;
    setMateriaTarget(materia);
    setLivello(1);
    setMCarteGioco(carte);
    setMIndice(0);
    setMOpzioni(ops);
    setMFase('scelta');
    setMSelezionata(null);
    setMConfermata(null);
    setMEliminate([]);
    setMAiuti({ cinq: false, prof: false, comp: false, cambio: false });
    setMTempo(TEMPO_PER_LIVELLO(1));
    setMChiamata(null);
    setMFinale(0);
    setMVotes(null);
    setMProf(null);
    setMScaletta(false);
    setMOver(false);
    setMVinto(false);
    setScreen('milionario');
  }

  function mSeleziona(idx: number) {
    if (mEliminate.includes(idx) || mFase !== 'scelta') return;
    setMSelezionata(idx);
    setMFase('conferma');
  }

  function mCambia() {
    setMSelezionata(null);
    setMFase('scelta');
  }

  function mConferma() {
    if (mSelezionata === null) return;
    setMConfermata(mSelezionata);
    setMFase('rivelazione');
    setTimeout(() => {
      const corr = mOpzioni[mSelezionata].corretta;
      setMScreenFlash(corr ? 'correct' : 'wrong');
      setTimeout(() => setMScreenFlash(null), 600);
      navigator.vibrate?.(corr ? 35 : [80, 60, 80]);
      if (corr) {
        if (livello >= 15) { setMFinale(15); setMMotivo('vinto'); setMVinto(true); setMOver(true); return; }
        setMFase('avanzamento');
        setTimeout(() => {
          const ni = mIndiceRef.current + 1;
          const card = mCarteRef.current[ni % mCarteRef.current.length];
          const ops = opzioniPer(mPoolRef.current, card);
          mIndiceRef.current = ni;
          mOpzioniRef.current = ops;
          setMIndice(ni);
          setMOpzioni(ops);
          setLivello(l => l + 1);
          setMTempo(TEMPO_PER_LIVELLO(livello + 1));
          setMSelezionata(null); setMConfermata(null); setMEliminate([]); setMVotes(null); setMProf(null);
          setMFase('scelta');
        }, 2000);
      } else {
        setMFinale(livelloGarantito(livello));
        setMMotivo('sbagliato');
        setTimeout(() => setMOver(true), 2500);
      }
    }, 1600);
  }

  function mCinquanta() {
    if (mAiuti.cinq) return;
    const ci = mOpzioni.findIndex(o => o.corretta);
    const altri = mescola([0,1,2,3].filter(i => i !== ci && !mEliminate.includes(i))).slice(0, 2);
    setMEliminate(altri);
    setMAiuti(a => ({ ...a, cinq: true }));
    if (mSelezionata !== null && altri.includes(mSelezionata)) { setMSelezionata(null); setMFase('scelta'); }
  }

  // Chiama il prof: risponde a voce (testo che si scrive), con un timer di
  // 30 secondi. Non è infallibile: più la domanda è difficile più può sbagliare.
  function mProfe() {
    if (mAiuti.prof || mFase === 'rivelazione') return;
    const ci = mOpzioni.findIndex(o => o.corretta);
    const disp = [0, 1, 2, 3].filter(i => !mEliminate.includes(i));
    const altri = disp.filter(i => i !== ci);
    const precisione = livello <= 5 ? 0.95 : livello <= 10 ? 0.8 : 0.6;
    const giusto = Math.random() < precisione || altri.length === 0;
    const scelta = giusto ? ci : altri[Math.floor(Math.random() * altri.length)];
    const L = 'ABCD'[scelta];
    const saluto = mescola(['Pronto? Sì, ti sento!', 'Ciao! Dimmi pure.', 'Eccomi, spara la domanda.'])[0];
    const risposta = livello <= 5
      ? `Facile: è la ${L}. Ne sono sicuro, l'abbiamo fatto a lezione.`
      : livello <= 10
        ? (giusto ? `Mmm… direi la ${L}. All'esame la darei senza dubbi.` : `Così su due piedi… forse la ${L}? Non ci metterei la mano sul fuoco.`)
        : `Domanda tosta. Se proprio devo scegliere dico la ${L}, ma è più un'intuizione che una certezza.`;
    setMProf(scelta);
    setMAiuti(a => ({ ...a, prof: true }));
    setMChiamata({ testo: `${saluto} … ${risposta}`, scritti: -30, secondi: 30 });
  }

  // Chiedi all'aula: alle domande facili l'aula è quasi unanime, a quelle
  // difficili è divisa e può anche sbagliare.
  function mCompagno() {
    if (mAiuti.comp || mFase === 'rivelazione') return;
    const ci = mOpzioni.findIndex(o => o.corretta);
    const disp = [0, 1, 2, 3].filter(i => !mEliminate.includes(i));
    const pesoGiusta = livello <= 5 ? 4 : livello <= 10 ? 1.9 : 1.15;
    const pesi = disp.map(i => (i === ci ? pesoGiusta : 0.35 + Math.random() * 0.9) * (0.85 + Math.random() * 0.3));
    const tot = pesi.reduce((x, y) => x + y, 0);
    const votes = [0, 0, 0, 0];
    disp.forEach((i, k) => { votes[i] = Math.round((pesi[k] / tot) * 100); });
    votes[disp[0]] += 100 - votes.reduce((x, y) => x + y, 0);  // la somma fa sempre 100
    setMVotes(votes);
    setMAiuti(a => ({ ...a, comp: true }));
  }

  // Cambia domanda: sostituisce la domanda con un'altra dello stesso mazzo
  function mCambiaDomanda() {
    if (mAiuti.cambio || mFase !== 'scelta') return;
    const usate = new Set(mCarteRef.current.map(c => c.domanda));
    const nuova = mescola(mPoolRef.current.filter(c => !usate.has(c.domanda)))[0];
    if (!nuova) return;
    const carte = [...mCarteRef.current];
    carte[mIndiceRef.current % carte.length] = nuova;
    mCarteRef.current = carte;
    setMCarteGioco(carte);
    const ops = opzioniPer(mPoolRef.current, nuova);
    mOpzioniRef.current = ops;
    setMOpzioni(ops);
    setMEliminate([]); setMVotes(null); setMProf(null); setMSelezionata(null);
    setMAiuti(a => ({ ...a, cambio: true }));
    setMTempo(TEMPO_PER_LIVELLO(livello));
  }

  // Ritirarsi: si tiene il livello raggiunto
  function mRitirati() {
    setMFinale(livello - 1);
    setMMotivo('ritirato');
    setMOver(true);
  }

  // ── Trivia functions ──
  function startTrivia(materia: Materia | null) {
    const pool = materia ? materia.carte : MATERIE.flatMap(m => m.carte);
    tPoolRef.current = pool;
    tUsedRef.current = new Set();
    setMateriaTarget(materia);
    setTVite(3); setTScore(0); setTSpinning(false); setTMateria(null); setTCarta(null); setTOpzioni([]); setTRisposta(null); setTSelezionata(null); setTFlash(null);
    setTRound(1); tRoundRef.current = 1;
    setTQCount(0); tQCountRef.current = 0;
    setTRoundFlash(false); setTVinto(false);
    setTFase(materia ? 'question' : 'spin');
    if (materia) {
      const card = mescola(materia.carte)[0];
      setTCarta(card);
      setTOpzioni(opzioniPer(materia.carte, card));
      setTMateria(materia);
    }
    setScreen('trivia');
  }

  function tSpin() {
    if (tSpinning) return;
    setTSpinning(true);
    const idx = Math.floor(Math.random() * MATERIE.length);
    const newRot = tRotazione + 1800 + idx * (360 / MATERIE.length) + Math.floor(Math.random() * (360 / MATERIE.length));
    setTRotazione(newRot);
    setTimeout(() => {
      const materia = MATERIE[idx];
      setTMateria(materia);
      const pool = materia.carte.filter(c => !tUsedRef.current.has(c.domanda));
      const src = pool.length > 0 ? pool : materia.carte;
      const card = mescola(src)[0];
      tUsedRef.current.add(card.domanda);
      setTCarta(card);
      setTOpzioni(opzioniPer(materia.carte, card));
      setTFase('question');
      setTRisposta(null);
      setTSpinning(false);
    }, 3300);
  }

  function tRispondi(idx: number) {
    if (tRisposta !== null || !tCarta) return;
    const corretta = tOpzioni[idx].corretta;
    setTSelezionata(idx);
    setTRisposta(corretta ? 'corretta' : 'sbagliata');
    setTFlash(corretta ? 'correct' : 'wrong');
    setTimeout(() => setTFlash(null), 500);
    if (corretta) {
      setTScore(s => s + 100);
    } else {
      setTVite(v => {
        const nv = v - 1;
        if (nv <= 0) setTimeout(() => setTFase('over'), 1800);
        return nv;
      });
    }
    setTimeout(() => {
      if (tVite > 1 || corretta) {
        const newQ = tQCountRef.current + 1;
        tQCountRef.current = newQ;
        setTQCount(newQ);

        function nextCard(mat: Materia) {
          const pool = mat.carte.filter(c => !tUsedRef.current.has(c.domanda));
          const src = pool.length > 0 ? pool : mat.carte;
          const card = mescola(src)[0];
          tUsedRef.current.add(card.domanda);
          setTCarta(card);
          setTOpzioni(opzioniPer(mat.carte, card));
          setTRisposta(null);
          setTSelezionata(null);
        }

        if (newQ >= 10) {
          if (tRoundRef.current >= 3) {
            setTVinto(true);
            setTFase('over');
          } else {
            setTRoundFlash(true);
            setTimeout(() => {
              const next = tRoundRef.current + 1;
              tRoundRef.current = next;
              tQCountRef.current = 0;
              setTRound(next);
              setTQCount(0);
              setTRoundFlash(false);
              if (materiaTarget) {
                nextCard(materiaTarget);
              } else {
                setTFase('spin');
                setTRisposta(null);
                setTSelezionata(null);
              }
            }, 2200);
          }
        } else {
          if (materiaTarget) {
            nextCard(materiaTarget);
          } else {
            setTFase('spin');
            setTRisposta(null);
            setTSelezionata(null);
          }
        }
      }
    }, corretta ? 1500 : 2000);
  }

  // ── Abbina functions ──
  function caricaRoundAbbina(pool: Carta[], offset: number, round: number) {
    const slice = pool.slice(offset, offset + 6);
    if (slice.length < 2) { setAVinto(true); setAOver(true); return; }
    const pairs: AbbinaPair[] = slice.map(c => ({ id: c.domanda, termine: c.domanda, definizione: c.risposta }));
    const ids = pairs.map(p => p.id);
    setAPairs(pairs);
    setALeftOrder(mescola(ids));
    setARightOrder(mescola(ids));
    setAMatched([]);
    setASelectedLeft(null);
    setAWrong(null);
    setACorrectFlash(null);
    setARound(round);
  }

  function startAbbina(materia: Materia | null) {
    const pool = mescola(materia ? materia.carte : MATERIE.flatMap(m => m.carte));
    aPoolRef.current = pool;
    aOffsetRef.current = 0;
    setMateriaTarget(materia);
    setAVite(3); setAScore(0); setAOver(false); setAVinto(false);
    caricaRoundAbbina(pool, 0, 1);
    setScreen('abbina');
  }

  function aTapLeft(id: string) {
    if (aMatched.includes(id) || aWrong !== null) return;
    setASelectedLeft(prev => prev === id ? null : id);
  }

  function aTapRight(id: string) {
    if (aMatched.includes(id) || aWrong !== null) return;
    if (!aSelectedLeft) return;
    if (aSelectedLeft === id) {
      // MATCH
      setACorrectFlash(id);
      setASelectedLeft(null);
      const newMatched = [...aMatched, id];
      setAMatched(newMatched);
      setAScore(s => s + 100);
      setTimeout(() => setACorrectFlash(null), 600);
      if (newMatched.length === aPairs.length) {
        // Round completato
        setARoundFlash(true);
        setTimeout(() => {
          setARoundFlash(false);
          const newOffset = aOffsetRef.current + 6;
          aOffsetRef.current = newOffset;
          caricaRoundAbbina(aPoolRef.current, newOffset, aRound + 1);
        }, 1200);
      }
    } else {
      // WRONG
      setAWrong(aSelectedLeft);
      const newVite = aVite - 1;
      setAVite(newVite);
      setTimeout(() => {
        setAWrong(null);
        setASelectedLeft(null);
        if (newVite <= 0) { setAOver(true); }
      }, 800);
    }
  }

  // ── Avvio gioco (con eventuale selezione argomenti) ──
  function avviaGioco(game: GameId, materia: Materia | null) {
    if (game === 'milionario') startMilionario(materia);
    else if (game === 'trivia') startTrivia(materia);
    else startAbbina(materia);
  }

  function apriGioco(game: GameId, materia: Materia | null) {
    // Se la materia ha argomenti, mostra prima la scelta; altrimenti parti subito.
    if (materia && materia.argomenti && materia.argomenti.length > 1) {
      setArgMateria(materia);
      setArgGame(game);
      setArgSel([]);
      setScreen('argomenti');
    } else {
      avviaGioco(game, materia);
    }
  }

  function argToggle(t: string) {
    setArgSel(prev => prev.includes(t) ? prev.filter(x => x !== t) : [...prev, t]);
  }

  function argCount(materia: Materia, t: string) {
    return materia.carte.filter(c => c.argomento === t).length;
  }

  const argSelCount = argMateria ? argMateria.carte.filter(c => c.argomento && argSel.includes(c.argomento)).length : 0;

  function avviaConArgomenti() {
    if (!argMateria || argSel.length === 0) return;
    const filtrate = argMateria.carte.filter(c => c.argomento && argSel.includes(c.argomento));
    const tutta = argMateria.argomenti && argSel.length === argMateria.argomenti.length;
    const derivata: Materia = {
      ...argMateria,
      titolo: tutta ? argMateria.titolo : `${argMateria.titolo} · ${argSel.length === 1 ? argSel[0] : `${argSel.length} argomenti`}`,
      carte: filtrate,
    };
    avviaGioco(argGame, derivata);
  }

  const colore = materiaTarget?.colore ?? '#4f46e5';

  // ─────────────────────────────────────────────
  // RENDER
  // ─────────────────────────────────────────────
  return (
    <>
      <style jsx global>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: var(--bg); }
        ::-webkit-scrollbar { display: none; }
        @keyframes fadeUp { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes flashFade { 0% { opacity: 1; } 100% { opacity: 0; } }
        @keyframes milBlink {
          0%,100% { background: linear-gradient(135deg,#713f12,#92400e); border-color: #f59e0b; }
          50%      { background: linear-gradient(135deg,#1e3a5f,#1e40af); border-color: #2563eb; }
        }
        @keyframes crescitaBarra { from { transform: scaleX(0); } }
        @keyframes svanisciRisposta { from { opacity: 1; transform: scale(1); } to { opacity: 0.45; transform: scale(0.95); } }
        @keyframes squillo { 0%,100% { transform: rotate(0); } 25% { transform: rotate(-14deg); } 75% { transform: rotate(14deg); } }
        @keyframes lampeggia { 50% { opacity: 0; } }
        @keyframes pulseStar { 0%,100%{transform: scale(1);} 50%{transform: scale(1.15);} }
      `}</style>

      {/* Screen flash */}
      {(mScreenFlash || tFlash) && (
        <div style={{ position:'fixed', inset:0, pointerEvents:'none', zIndex:999, background: (mScreenFlash||tFlash)==='correct'?'rgba(34,197,94,0.12)':'rgba(239,68,68,0.12)', animation:'flashFade 0.4s ease forwards' }} />
      )}

      {/* ══ SELEZIONE ══ */}
      {screen === 'selezione' && (
        <div style={{ fontFamily: 'var(--font-ui)', background: 'var(--bg)', minHeight:'100vh' }}>
          <Header />
          <div style={{ padding:'20px 16px 120px', maxWidth:650, margin:'0 auto' }}>
            <button onClick={() => router.back()} style={{ background: 'none', border: 'none', color: 'var(--text-3)', fontSize:13, cursor:'pointer', padding:0, fontFamily: 'var(--font-ui)', marginBottom:24 }}>← Indietro</button>

            <div style={{ marginBottom:24 }}>
              <div style={{ fontSize: 12, fontWeight:700, letterSpacing: 0.4, color: 'var(--text-3)', textTransform:'uppercase', marginBottom:6 }}>Impara Giocando</div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize:24, fontWeight: 800, color: 'var(--text)' }}>🎮 Scegli il gioco</div>
            </div>

            {/* Quiz Generale */}
            <div style={{ background: 'linear-gradient(135deg,var(--surface-2),var(--bg))', border: '1px solid rgba(56,189,248,0.2)', borderRadius:20, padding:'20px 18px', marginBottom:20 }}>
              <div style={{ fontSize: 12, fontWeight:700, letterSpacing: 0.4, color: 'var(--text-3)', textTransform:'uppercase', marginBottom:6 }}>Quiz Generale</div>
              <div style={{ fontSize:15, fontWeight:800, color: 'var(--text)', marginBottom:4 }}>Tutte le materie</div>
              <div style={{ fontSize:13, color: 'var(--text-3)', marginBottom:18 }}>{MATERIE.reduce((s,m) => s+m.carte.length, 0)} domande dal pool completo</div>
              <div style={{ display:'flex', gap:8 }}>
                <button onClick={() => startMilionario(null)} style={{ flex:1, padding:'14px 6px 10px', borderRadius:14, border: '1px solid rgba(251,191,36,0.25)', background: 'linear-gradient(135deg,#1c0e00,#2d1a00)', color: '#fff', fontFamily: 'var(--font-ui)', fontWeight:800, fontSize:12, cursor:'pointer', display:'flex', flexDirection:'column', alignItems:'center', gap:8 }}>
                  <img src="/game-logo-laureato.png" alt="Chi vuole essere Laureato" style={{ width:52, height:52, borderRadius:'50%', objectFit:'cover', display:'block' }} />
                  <span style={{ color: '#d97706', lineHeight:1.2, textAlign:'center' }}>Chi vuole essere Laureato</span>
                </button>
                <button onClick={() => startTrivia(null)} style={{ flex:1, padding:'14px 6px 10px', borderRadius:14, border: '1px solid rgba(196,181,253,0.25)', background: 'linear-gradient(135deg,#0d0520,var(--surface-2))', color: '#fff', fontFamily: 'var(--font-ui)', fontWeight:800, fontSize:12, cursor:'pointer', display:'flex', flexDirection:'column', alignItems:'center', gap:8 }}>
                  <img src="/game-logo-trivia.png" alt="Trivia Track" style={{ width:52, height:52, borderRadius:'50%', objectFit:'cover', display:'block' }} />
                  <span style={{ color: '#7c3aed', lineHeight:1.2, textAlign:'center' }}>Trivia Track</span>
                </button>
                <button onClick={() => startAbbina(null)} style={{ flex:1, padding:'14px 6px 10px', borderRadius:14, border: '1px solid rgba(52,211,153,0.25)', background: 'linear-gradient(135deg,#001a10,var(--surface-2))', color: '#fff', fontFamily: 'var(--font-ui)', fontWeight:800, fontSize:12, cursor:'pointer', display:'flex', flexDirection:'column', alignItems:'center', gap:8 }}>
                  <img src="/game-logo-abbina.png" alt="Associa le Definizioni" style={{ width:52, height:52, borderRadius:'50%', objectFit:'cover', display:'block' }} />
                  <span style={{ color: '#059669', lineHeight:1.2, textAlign:'center' }}>Associa le Definizioni</span>
                </button>
              </div>
            </div>

            {/* Materie singole */}
            <div style={{ fontSize: 12, fontWeight:700, letterSpacing: 0.4, color: 'var(--text-3)', textTransform:'uppercase', marginBottom:12 }}>Scegli materia</div>
            <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
              {MATERIE.map(m => (
                <div key={m.id} style={{ background: 'var(--surface)', border: `0.5px solid ${m.colore}33`, borderRadius:18, padding:'14px 16px', display:'flex', alignItems:'center', gap:14 }}>
                  <div style={{ width:46, height:46, borderRadius:13, background: m.bg, border: `0.5px solid ${m.colore}44`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:20, flexShrink:0 }}>{m.icona}</div>
                  <div style={{ flex:1 }}>
                    <div style={{ fontSize:13, fontWeight:800, color: 'var(--text)', marginBottom:2 }}>{m.titolo}</div>
                    <div style={{ fontSize:12, color: 'var(--text-3)' }}>{m.carte.length} carte</div>
                  </div>
                  <div style={{ display:'flex', gap:6, flexShrink:0 }}>
                    <button onClick={() => apriGioco('milionario', m)} style={{ padding:'6px', borderRadius:12, border: '1px solid rgba(251,191,36,0.3)', background: 'linear-gradient(135deg,#1c0e00,#2d1a00)', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}>
                      <img src="/game-logo-laureato.png" alt="Laureato" style={{ width:32, height:32, borderRadius:'50%', objectFit:'cover', display:'block' }} />
                    </button>
                    <button onClick={() => apriGioco('trivia', m)} style={{ padding:'6px', borderRadius:12, border: '1px solid rgba(196,181,253,0.3)', background: 'linear-gradient(135deg,#0d0520,var(--surface-2))', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}>
                      <img src="/game-logo-trivia.png" alt="Trivia" style={{ width:32, height:32, borderRadius:'50%', objectFit:'cover', display:'block' }} />
                    </button>
                    <button onClick={() => apriGioco('abbina', m)} style={{ padding:'6px', borderRadius:12, border: '1px solid rgba(52,211,153,0.3)', background: 'linear-gradient(135deg,#001a10,var(--surface-2))', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}>
                      <img src="/game-logo-abbina.png" alt="Abbina" style={{ width:32, height:32, borderRadius:'50%', objectFit:'cover', display:'block' }} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <Footer />
        </div>
      )}

      {/* ══ SELEZIONE ARGOMENTI ══ */}
      {screen === 'argomenti' && argMateria && (
        <div style={{ fontFamily: 'var(--font-ui)', background: 'var(--bg)', minHeight:'100vh' }}>
          <Header />
          <div style={{ padding:'20px 16px 140px', maxWidth:650, margin:'0 auto' }}>
            <button onClick={() => setScreen('selezione')} style={{ background: 'none', border: 'none', color: 'var(--text-3)', fontSize:13, cursor:'pointer', padding:0, fontFamily: 'var(--font-ui)', marginBottom:24 }}>← Indietro</button>

            {/* Gioco scelto */}
            <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:20 }}>
              <img src={GIOCHI[argGame].logo} alt={GIOCHI[argGame].nome} style={{ width:46, height:46, borderRadius:'50%', objectFit:'cover', display:'block', flexShrink:0 }} />
              <div>
                <div style={{ fontSize: 12, fontWeight:700, letterSpacing: 0.4, color: 'var(--text-3)', textTransform:'uppercase', marginBottom:3 }}>{argMateria.icona} {argMateria.titolo}</div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize:18, fontWeight: 800, color: 'var(--text)' }}>{GIOCHI[argGame].nome}</div>
              </div>
            </div>

            <div style={{ fontSize:13, fontWeight:700, color: 'var(--text)', marginBottom:4 }}>Su quali argomenti vuoi giocare?</div>
            <div style={{ fontSize:13, color: 'var(--text-3)', marginBottom:16 }}>Scegline uno, più di uno, oppure tutta la materia.</div>

            {/* Tutta la materia */}
            {(() => {
              const tutta = argSel.length === argMateria.argomenti!.length;
              return (
                <button onClick={() => setArgSel(tutta ? [] : [...argMateria.argomenti!])}
                  style={{ width:'100%', textAlign:'left', display:'flex', alignItems:'center', gap:12, padding:'14px 16px', borderRadius:16, marginBottom:14, cursor:'pointer', fontFamily: 'var(--font-ui)',
                    background: tutta ? `${argMateria.colore}22` : 'var(--surface)',
                    border: `1px solid ${tutta ? argMateria.colore : '#d8d8de'}` }}>
                  <span style={{ width:22, height:22, borderRadius:7, flexShrink:0, display:'flex', alignItems:'center', justifyContent:'center', fontSize:13, color: 'var(--text)', background: tutta ? argMateria.colore : 'transparent', border: `1.5px solid ${tutta ? argMateria.colore : '#d8d8de'}` }}>{tutta ? '✓' : ''}</span>
                  <span style={{ flex:1 }}>
                    <span style={{ display:'block', fontSize:13, fontWeight:800, color: 'var(--text)' }}>Tutta la materia</span>
                    <span style={{ display:'block', fontSize:12, color: 'var(--text-3)' }}>{argMateria.carte.length} carte · {argMateria.argomenti!.length} argomenti</span>
                  </span>
                </button>
              );
            })()}

            <div style={{ fontSize: 12, fontWeight:700, letterSpacing: 0.4, color: 'var(--text-3)', textTransform:'uppercase', marginBottom:10 }}>Oppure scegli gli argomenti</div>
            <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
              {argMateria.argomenti!.map(t => {
                const sel = argSel.includes(t);
                return (
                  <button key={t} onClick={() => argToggle(t)}
                    style={{ width:'100%', textAlign:'left', display:'flex', alignItems:'center', gap:12, padding:'13px 15px', borderRadius:14, cursor:'pointer', fontFamily: 'var(--font-ui)',
                      background: sel ? `${argMateria.colore}1c` : 'var(--surface)',
                      border: `1px solid ${sel ? argMateria.colore : '#d8d8de'}` }}>
                    <span style={{ width:20, height:20, borderRadius:6, flexShrink:0, display:'flex', alignItems:'center', justifyContent:'center', fontSize:14, color: 'var(--text)', background: sel ? argMateria.colore : 'transparent', border: `1.5px solid ${sel ? argMateria.colore : '#d8d8de'}` }}>{sel ? '✓' : ''}</span>
                    <span style={{ flex:1, fontSize:14, fontWeight:700, color: sel ? 'var(--text)' : 'var(--text)' }}>{t}</span>
                    <span style={{ fontSize:12, fontWeight:700, color: 'var(--text-3)' }}>{argCount(argMateria, t)}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Barra Gioca fissa */}
          <div style={{ position:'fixed', left:0, right:0, bottom:0, padding:'14px 16px calc(14px + env(safe-area-inset-bottom))', background: 'linear-gradient(180deg, rgba(10,13,24,0) 0%, var(--bg) 35%)', zIndex:30 }}>
            <div style={{ maxWidth:650, margin:'0 auto' }}>
              <button onClick={avviaConArgomenti} disabled={argSel.length === 0}
                style={{ width:'100%', padding:'16px', borderRadius:16, border: 'none', fontFamily: 'var(--font-ui)', fontWeight: 800, fontSize:15,
                  cursor: argSel.length === 0 ? 'default' : 'pointer', opacity: argSel.length === 0 ? 0.35 : 1, transition:'opacity 0.2s',
                  background: `linear-gradient(135deg, ${argMateria.colore}, ${argMateria.colore}cc)`, color: 'var(--bg)' }}>
                {argSel.length === 0 ? 'Seleziona almeno un argomento' : `🎮 Gioca · ${argSelCount} carte`}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ══ MILIONARIO ══ */}
      {screen === 'milionario' && !mOver && (
        <div style={{ position:'fixed', inset:0, zIndex:100, background: 'radial-gradient(ellipse at 50% 35%,var(--surface-2) 0%,var(--bg) 80%)', fontFamily: 'var(--font-ui)', display:'flex', flexDirection:'column', overflow:'hidden' }}>
          {/* TOP */}
          <div style={{ padding:'16px 20px 10px', display:'flex', alignItems:'center', justifyContent:'space-between', flexShrink:0 }}>
            <button onClick={() => setScreen('selezione')} style={{ background: 'none', border: 'none', color: 'var(--text-3)', fontSize:13, cursor:'pointer', fontFamily: 'var(--font-ui)', padding:0 }}>← Esci</button>
            <div style={{ textAlign:'center' }}>
              <div style={{ fontSize: 12, fontWeight:700, letterSpacing: 0.4, color: 'rgba(255,200,50,0.5)', textTransform:'uppercase' }}>Chi vuole essere</div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize:15, fontWeight: 800, color: '#d97706', letterSpacing:1 }}>LAUREATO?</div>
            </div>
            <button onClick={() => setMScaletta(s => !s)} style={{ background: 'var(--fill)', border: '0.5px solid var(--line)', borderRadius:10, padding:'6px 10px', color: 'var(--text-2)', fontSize:12, fontWeight:700, cursor:'pointer', fontFamily: 'var(--font-ui)'}}>📊</button>
          </div>

          {/* LIVELLO */}
          <div style={{ textAlign:'center', flexShrink:0, marginBottom:8 }}>
            <div style={{ display:'inline-flex', alignItems:'center', gap:10, background: 'rgba(251,191,36,0.08)', border: '0.5px solid rgba(251,191,36,0.3)', borderRadius:20, padding:'6px 20px' }}>
              <span style={{ fontSize:11, color: 'var(--text-3)' }}>Livello {livello}/15</span>
              <span style={{ fontSize:14, fontWeight: 800, color: '#d97706' }}>{SCALETTA[livello-1].label}</span>
              {SCALETTA[livello-1].safe && <span style={{ fontSize:11, color: '#16a34a' }}>✓ Traguardo</span>}
              {mTempo !== null && (mFase==='scelta' || mFase==='conferma') && (
                <span className="timer-gioco" data-urgente={mTempo <= 10}>⏱ {mTempo}s</span>
              )}
            </div>
          </div>

          {/* AIUTI */}
          <div style={{ display:'flex', justifyContent:'center', gap:14, flexShrink:0, marginBottom:10 }}>
            {[
              { k:'cinq',   icon:'½',  label:'50:50',   usato:mAiuti.cinq,   fn:mCinquanta },
              { k:'comp',   icon:'👥', label:'Aula',    usato:mAiuti.comp,   fn:mCompagno },
              { k:'prof',   icon:'📞', label:'Prof',    usato:mAiuti.prof,   fn:mProfe },
              { k:'cambio', icon:'🔄', label:'Cambia',  usato:mAiuti.cambio, fn:mCambiaDomanda },
            ].map(a => (
              <button key={a.k} onClick={a.fn} disabled={a.usato || mFase==='rivelazione'} className="tap aiuto-gioco" data-usato={a.usato}
                style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:2, background: a.usato?'var(--fill)':'var(--fill)', border: `1px solid ${a.usato?'var(--line)':'rgba(251,191,36,0.35)'}`, borderRadius:14, padding:'8px 14px', cursor:a.usato?'default':'pointer', opacity:a.usato?0.28:1, transition:'opacity 0.3s', fontFamily: 'var(--font-ui)'}}>
                <span style={{ fontSize:20 }}>{a.icon}</span>
                <span style={{ fontSize:10, fontWeight:700, color: 'var(--text-3)', letterSpacing:1 }}>{a.label}</span>
              </button>
            ))}
          </div>

          {/* DOMANDA */}
          <div style={{ padding:'0 16px', flexShrink:0, marginBottom:12 }}>
            <div key={`mil-${mIndice}-${mCarteGioco[mIndice % mCarteGioco.length]?.domanda?.slice(0,20)}`} style={{ background: 'linear-gradient(135deg,var(--surface-2),var(--bg))', border: '1px solid rgba(56,189,248,0.18)', borderRadius:20, padding:'20px 20px', textAlign:'center', animation:'fadeUp 0.25s ease' }}>
              <div style={{ fontSize:10, letterSpacing:2, color: 'var(--text-3)', marginBottom:10, fontWeight:700 }}>DOMANDA {livello}</div>
              <div style={{ fontSize:14, fontWeight:700, color: 'var(--text)', lineHeight:1.72 }}>{mCarteGioco[mIndice % mCarteGioco.length]?.domanda}</div>
            </div>
          </div>

          {/* RISPOSTE */}
          <div style={{ padding:'0 16px', flex:'1 1 0', display:'flex', flexDirection:'column', gap:10, overflowY:'auto' }}>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
              {mOpzioni.map((op, i) => {
                const L = ['A','B','C','D'];
                const elim = mEliminate.includes(i);
                const isSel = mSelezionata === i;
                const isConf = mConfermata === i;
                const rev = mFase==='rivelazione'||mFase==='avanzamento';
                let bg='var(--surface)', border='1.5px solid rgba(217,119,6,0.25)';
                let tc='var(--text)', lc='#d97706', anim='';
                if (elim) { bg='var(--fill)'; border='1.5px solid transparent'; tc='var(--text-3)'; lc='var(--text-3)'; anim='svanisciRisposta 0.5s ease both'; }
                else if (rev) {
                  if (op.corretta) { bg='linear-gradient(135deg,#14532d,#166534)'; border='1.5px solid #16a34a'; tc='#fff'; }
                  else if (isConf) { bg='linear-gradient(135deg,#450a0a,#7f1d1d)'; border='1.5px solid #ef4444'; tc='#fff'; }
                  else { bg='var(--fill)'; border='1.5px solid transparent'; tc='var(--text-3)'; lc='var(--text-3)'; }
                } else if (isConf) { bg='linear-gradient(135deg,#713f12,#92400e)'; border='1.5px solid #f59e0b'; tc='#fff'; anim='milBlink 0.9s ease infinite'; }
                else if (isSel) { bg='linear-gradient(135deg,#78350f,#92400e)'; border='1.5px solid #f59e0b'; tc='#fff'; }
                else if (mProf===i) { border='1.5px dashed #7c3aed'; lc='#7c3aed'; }
                return (
                  <button key={i} onClick={() => !elim && mFase==='scelta' && mSeleziona(i)}
                    style={{ textAlign:'left', padding:'12px 12px', borderRadius:16, border, background: bg, color: tc, fontFamily: 'var(--font-ui)', cursor:elim||mFase!=='scelta'?'default':'pointer', display:'flex', gap:8, alignItems:'flex-start', minHeight:60, transition:'background 0.3s,border 0.3s', animation:anim }}>
                    <span style={{ fontSize:13, fontWeight: 800, color: lc, flexShrink:0, minWidth:14, paddingTop:1 }}>{L[i]}</span>
                    <span style={{ fontSize:13, fontWeight:600, lineHeight:1.55, textDecoration: elim ? 'line-through' : 'none' }}>{op.testo}</span>
                  </button>
                );
              })}
            </div>

            {/* Poll */}
            {mVotes && mFase==='scelta' && (
              <div style={{ background: 'var(--surface)', borderRadius:14, padding:'12px 14px', border: '0.5px solid var(--line)' }}>
                <div style={{ fontSize:11, fontWeight:700, letterSpacing:2, color: 'var(--text-3)', marginBottom:8 }}>👥 L'AULA HA VOTATO</div>
                {[0,1,2,3].filter(i => !mEliminate.includes(i)).map(i => (
                  <div key={i} style={{ display:'flex', alignItems:'center', gap:8, marginBottom:6 }}>
                    <span style={{ fontSize:12, fontWeight:700, color: '#d97706', width:14 }}>{['A','B','C','D'][i]}</span>
                    <div style={{ flex:1, height:9, background: 'var(--fill)', borderRadius:5, overflow:'hidden' }}>
                      <div style={{ height:'100%', width:`${mVotes[i]}%`, background: 'linear-gradient(90deg,#6366f1,#4f46e5)', borderRadius:5, transformOrigin:'left', animation:`crescitaBarra 1.4s cubic-bezier(0.22,1,0.36,1) ${i*0.12}s both` }} />
                    </div>
                    <span style={{ fontSize:12, fontWeight:700, color: 'var(--text-2)', minWidth:28, textAlign:'right' }}>{mVotes[i]}%</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Conferma — sempre visibile in fondo */}
          {mFase==='conferma' && (
            <div style={{ padding:'10px 16px 20px', flexShrink:0 }}>
              <div style={{ display:'flex', gap:10 }}>
                <button onClick={mCambia} style={{ flex:1, padding:'14px', borderRadius:16, border: '1px solid var(--line)', background: 'var(--fill)', color: 'var(--text-2)', fontFamily: 'var(--font-ui)', fontWeight:700, fontSize:13, cursor:'pointer' }}>← Cambia</button>
                <button onClick={mConferma} style={{ flex:2, padding:'14px', borderRadius:16, border: 'none', background: 'linear-gradient(135deg,#b45309,#d97706)', color: '#fff', fontFamily: 'var(--font-ui)', fontWeight: 800, fontSize:14, cursor:'pointer' }}>✓ Risposta finale!</button>
              </div>
            </div>
          )}

          {/* Ritirati: si tiene il livello raggiunto */}
          {mFase==='scelta' && livello > 1 && (
            <div style={{ padding:'8px 16px 18px', flexShrink:0 }}>
              <button onClick={mRitirati} className="tap" style={{ width:'100%', padding:'12px', borderRadius:14, border:'1px solid var(--line)', background:'var(--surface)', color:'var(--text-2)', fontWeight:700, fontSize:13, cursor:'pointer', fontFamily:'var(--font-ui)' }}>
                🚪 Ritirati e tieni «{SCALETTA[livello-2].label}»
              </button>
            </div>
          )}

          {/* Telefonata al prof */}
          {mChiamata && (
            <div style={{ position:'absolute', inset:0, background:'rgba(10,8,30,0.45)', backdropFilter:'blur(6px)', WebkitBackdropFilter:'blur(6px)', zIndex:60, display:'flex', alignItems:'center', justifyContent:'center', padding:20, animation:'fadeUp 0.25s ease' }}>
              <div className="card" style={{ width:'100%', maxWidth:360, padding:'22px 20px', textAlign:'center' }}>
                <div style={{ fontSize:46, display:'inline-block', animation: mChiamata.scritti < 0 ? 'squillo 0.45s ease-in-out infinite' : 'none' }}>👨‍🏫</div>
                <div style={{ fontFamily:'var(--font-display)', fontWeight:800, fontSize:17, marginTop:6, color:'var(--text)' }}>Il prof</div>
                <div style={{ fontSize:13, fontWeight:700, margin:'4px 0 14px', color: mChiamata.scritti >= 0 && mChiamata.secondi <= 10 ? '#dc2626' : 'var(--text-3)' }}>
                  {mChiamata.scritti < 0 ? 'Sta squillando…' : `In chiamata · 0:${String(mChiamata.secondi).padStart(2,'0')}`}
                </div>
                <div style={{ minHeight:88, textAlign:'left', background:'var(--fill)', borderRadius:16, padding:'12px 14px', fontSize:15, lineHeight:1.5, color:'var(--text)' }}>
                  {mChiamata.scritti < 0 ? '…' : mChiamata.testo.slice(0, mChiamata.scritti)}
                  {mChiamata.scritti >= 0 && mChiamata.scritti < mChiamata.testo.length && <span className="cursore-scrittura">|</span>}
                </div>
                <button onClick={() => setMChiamata(null)} className="tap" style={{ marginTop:16, width:'100%', padding:'13px', borderRadius:14, border:'none', background:'#dc2626', color:'#fff', fontWeight:800, fontSize:14, cursor:'pointer', fontFamily:'var(--font-ui)' }}>
                  📞 Riattacca
                </button>
              </div>
            </div>
          )}

          {/* Scaletta overlay */}
          {mScaletta && (
            <div onClick={() => setMScaletta(false)} style={{ position:'absolute', inset:0, background: 'rgba(0,0,0,0.65)', zIndex:50, display:'flex', justifyContent:'flex-end' }}>
              <div onClick={e => e.stopPropagation()} style={{ width:'55%', height:'100%', background: 'linear-gradient(180deg,var(--bg),var(--surface-2))', padding:'24px 14px', overflowY:'auto', display:'flex', flexDirection:'column', gap:4 }}>
                <div style={{ fontSize:12, fontWeight:700, letterSpacing:2, color: 'rgba(255,200,50,0.6)', marginBottom:12, textAlign:'center' }}>SCALETTA</div>
                {[...SCALETTA].reverse().map(s => (
                  <div key={s.n} style={{ display:'flex', alignItems:'center', gap:8, padding:'7px 10px', borderRadius:10, background: s.n===livello?'rgba(251,191,36,0.18)':s.n<livello?'rgba(34,197,94,0.06)':'transparent', border: s.n===livello?'1px solid rgba(251,191,36,0.45)':s.safe?'0.5px solid rgba(34,197,94,0.18)':'none' }}>
                    <span style={{ fontSize:11, color: 'var(--text-3)', minWidth:16 }}>{s.n}</span>
                    <span style={{ fontSize:13, fontWeight:s.n===livello?900:600, color: s.n===livello?'#d97706':s.n<livello?'#16a34a':s.safe?'rgba(34,197,94,0.65)':'var(--text-2)' }}>{s.label}</span>
                    {s.safe && <span style={{ fontSize:10, color: '#16a34a', marginLeft:'auto' }}>✓</span>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ══ MILIONARIO GAME OVER ══ */}
      {screen === 'milionario' && mOver && (
        <div style={{ fontFamily: 'var(--font-ui)', background: 'var(--bg)', minHeight:'100vh' }}>
          <Header />
          <div style={{ padding:'40px 16px 120px', maxWidth:500, margin:'0 auto', textAlign:'center', animation:'fadeUp 0.4s ease' }}>
            <div style={{ fontSize:64, marginBottom:14 }}>{mFinale >= 15 ? '🎓' : mFinale >= 10 ? '🏆' : mFinale >= 5 ? '🎯' : '📚'}</div>
            <div style={{ fontSize:13, fontWeight:700, letterSpacing:3, color: 'var(--text-3)', textTransform:'uppercase', marginBottom:6 }}>{mMotivo === 'vinto' ? 'Hai vinto!' : mMotivo === 'tempo' ? '⏱ Tempo scaduto' : mMotivo === 'ritirato' ? 'Ti sei ritirato' : 'Risposta sbagliata'}</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize:30, fontWeight: 800, color: '#d97706', marginBottom:4 }}>{titoloPer(mFinale)}</div>
            <div style={{ fontSize:13, color: 'var(--text-3)', marginBottom:36 }}>{mFinale > 0 ? `Traguardo conquistato: ${SCALETTA[mFinale-1].label} · ${mFinale}/15` : 'Nessun livello conquistato: riprova!'}</div>
            <button onClick={() => startMilionario(materiaTarget)} style={{ width:'100%', padding:'16px', borderRadius:16, border: 'none', background: 'linear-gradient(135deg,#b45309,#d97706)', color: '#fff', fontWeight: 800, fontSize:15, cursor:'pointer', fontFamily: 'var(--font-ui)', marginBottom:10 }}>🎮 Rigioca</button>
            <button onClick={() => setScreen('selezione')} style={{ width:'100%', padding:'15px', borderRadius:16, border: '0.5px solid var(--line)', background: 'var(--surface)', color: 'var(--text-2)', fontWeight:700, fontSize:14, cursor:'pointer', fontFamily: 'var(--font-ui)'}}>← Scegli altro gioco</button>
          </div>
          <Footer />
        </div>
      )}

      {/* ══ TRIVIA TRACK ══ */}
      {screen === 'trivia' && tFase !== 'over' && (
        <div style={{ position:'fixed', inset:0, zIndex:100, background: 'radial-gradient(ellipse at 50% 30%,var(--surface-2) 0%,var(--bg) 80%)', fontFamily: 'var(--font-ui)', display:'flex', flexDirection:'column', overflow:'hidden' }}>
          {/* TOP */}
          <div style={{ padding:'16px 20px 10px', display:'flex', alignItems:'center', justifyContent:'space-between', flexShrink:0 }}>
            <button onClick={() => setScreen('selezione')} style={{ background: 'none', border: 'none', color: 'var(--text-3)', fontSize:13, cursor:'pointer', fontFamily: 'var(--font-ui)', padding:0 }}>← Esci</button>
            <div style={{ textAlign:'center' }}>
              <div style={{ fontSize: 12, fontWeight:700, letterSpacing: 0.4, color: 'rgba(180,130,255,0.6)', textTransform:'uppercase' }}>Trivia Track</div>
              <div style={{ fontSize:13, fontWeight:800, color: '#7c3aed' }}>Round {tRound}/3 · {tQCount}/10</div>
            </div>
            <div style={{ display:'flex', gap:12, alignItems:'center' }}>
              <span style={{ fontSize:14, fontWeight: 800, color: '#d97706' }}>⭐ {tScore}</span>
              <div style={{ display:'flex', gap:2 }}>{[1,2,3].map(i => <span key={i} style={{ fontSize:14, opacity:i<=tVite?1:0.15 }}>❤️</span>)}</div>
            </div>
          </div>

          {/* Round flash overlay */}
          {tRoundFlash && (
            <div style={{ position:'absolute', inset:0, zIndex:20, display:'flex', alignItems:'center', justifyContent:'center', background: 'rgba(10,4,30,0.93)' }}>
              <div style={{ textAlign:'center', animation:'fadeUp 0.25s ease' }}>
                <div style={{ fontSize:56, marginBottom:10 }}>⭐</div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize:22, fontWeight: 800, color: '#7c3aed', marginBottom:6 }}>Round {tRound} completato!</div>
                <div style={{ fontSize:14, color: 'var(--text-3)' }}>
                  {tRound < 3 ? `Prossimo round in arrivo…` : ''}
                </div>
              </div>
            </div>
          )}

          <div style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:(!materiaTarget && tFase==='spin') ? 'center' : 'flex-start', padding:'0 16px 20px', gap:14, overflowY:'auto' }}>

            {/* Ruota (solo tutte le materie) */}
            {!materiaTarget && (
              <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap: tFase==='spin' ? 18 : 8, transition:'gap 0.45s ease' }}>
                {/* Pointer */}
                <div style={{ fontSize: tFase==='spin' ? 28 : 18, color: '#d97706', animation:'pulseStar 1.2s ease infinite', transition:'font-size 0.45s ease', lineHeight:1 }}>▼</div>
                {/* Wheel con shrink animato */}
                <div style={{
                  width:  tFase==='spin' ? 300 : 150,
                  height: tFase==='spin' ? 300 : 150,
                  overflow:'hidden',
                  flexShrink:0,
                  position:'relative',
                  transition:'width 0.5s cubic-bezier(0.4,0,0.2,1), height 0.5s cubic-bezier(0.4,0,0.2,1)',
                }}>
                  <div style={{
                    position:'absolute', top:0, left:0,
                    transformOrigin:'top left',
                    transform:`scale(${tFase==='spin' ? 1 : 0.5})`,
                    transition:'transform 0.5s cubic-bezier(0.4,0,0.2,1)',
                  }}>
                    <WheelSVG rotation={tRotazione} size={300} />
                  </div>
                </div>
                {tFase === 'spin' && (
                  <button onClick={tSpin} disabled={tSpinning}
                    style={{ padding:'14px 40px', borderRadius:20, border: 'none', background: tSpinning?'var(--fill)':'linear-gradient(135deg,#6d28d9,#7c3aed)', color: '#fff', fontWeight: 800, fontSize:16, cursor:tSpinning?'default':'pointer', fontFamily: 'var(--font-ui)', opacity:tSpinning?0.5:1, transition:'opacity 0.3s' }}>
                    {tSpinning ? 'Girando…' : '🎡 Gira!'}
                  </button>
                )}
                {tMateria && tFase==='question' && (
                  <div style={{ fontSize:14, fontWeight:700, color: tMateria.colore }}>
                    {tMateria.icona} {tMateria.titolo}
                  </div>
                )}
              </div>
            )}

            {/* Materia singola: mostra icona */}
            {materiaTarget && tFase==='question' && (
              <div style={{ display:'flex', alignItems:'center', gap:10, background: `${materiaTarget.colore}18`, border: `0.5px solid ${materiaTarget.colore}44`, borderRadius:14, padding:'8px 16px' }}>
                <span style={{ fontSize:20 }}>{materiaTarget.icona}</span>
                <span style={{ fontSize:14, fontWeight:700, color: materiaTarget.colore }}>{materiaTarget.titolo}</span>
              </div>
            )}

            {/* Domanda */}
            {tFase==='question' && tCarta && (
              <>
                <div key={tCarta.domanda} style={{ width:'100%', background: 'var(--surface)', border: '1px solid rgba(124,58,237,0.2)', borderRadius:20, padding:'20px 18px', textAlign:'center', animation:'fadeUp 0.2s ease' }}>
                  <div style={{ fontSize:11, letterSpacing:2, color: 'var(--text-3)', marginBottom:10, fontWeight:700 }}>DOMANDA</div>
                  <div style={{ fontSize:14, fontWeight:700, color: 'var(--text)', lineHeight:1.72 }}>{tCarta.domanda}</div>
                </div>

                <div style={{ width:'100%', display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
                  {tOpzioni.map((op, i) => {
                    const L = ['A','B','C','D'];
                    const answered = tRisposta !== null;
                    let bg='var(--surface)', border='1.5px solid rgba(124,58,237,0.22)', tc='var(--text)', lc='#7c3aed';
                    if (answered) {
                      if (op.corretta) { bg='linear-gradient(135deg,#14532d,#166534)'; border='1.5px solid #16a34a'; tc='#fff'; }
                      else if (i === tSelezionata) { bg='linear-gradient(135deg,#450a0a,#7f1d1d)'; border='1.5px solid #ef4444'; tc='#fff'; }
                      else { bg='var(--fill)'; border='1.5px solid transparent'; tc='var(--text-3)'; lc='var(--text-3)'; }
                    }
                    return (
                      <button key={i} onClick={() => !answered && tRispondi(i)}
                        style={{ textAlign:'left', padding:'12px 12px', borderRadius:16, border, background: bg, color: tc, fontFamily: 'var(--font-ui)', cursor:answered?'default':'pointer', display:'flex', gap:8, alignItems:'flex-start', minHeight:68, transition:'background 0.3s,border 0.3s' }}>
                        <span style={{ fontSize:13, fontWeight: 800, color: lc, flexShrink:0, minWidth:14, paddingTop:1 }}>{L[i]}</span>
                        <span style={{ fontSize:13, fontWeight:600, lineHeight:1.55 }}>{op.testo}</span>
                      </button>
                    );
                  })}
                </div>

                {tRisposta && (
                  <div style={{ fontSize:13, fontWeight:700, color: tRisposta==='corretta'?'#16a34a':'#ef4444', animation:'fadeUp 0.2s ease' }}>
                    {tRisposta==='corretta' ? '✅ Corretto! +100' : '❌ Sbagliato!'}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {/* ══ ABBINA DEFINIZIONE ══ */}
      {screen === 'abbina' && !aOver && (
        <div style={{ position:'fixed', inset:0, zIndex:100, background: 'var(--bg)', fontFamily: 'var(--font-ui)', display:'flex', flexDirection:'column', overflow:'hidden' }}>
          {/* TOP */}
          <div style={{ padding:'16px 20px 10px', display:'flex', alignItems:'center', justifyContent:'space-between', flexShrink:0 }}>
            <button onClick={() => setScreen('selezione')} style={{ background: 'none', border: 'none', color: 'var(--text-3)', fontSize:13, cursor:'pointer', fontFamily: 'var(--font-ui)', padding:0 }}>← Esci</button>
            <div style={{ textAlign:'center' }}>
              <div style={{ fontSize: 12, fontWeight:700, letterSpacing: 0.4, color: 'rgba(52,211,153,0.5)', textTransform:'uppercase' }}>Abbina</div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize:15, fontWeight: 800, color: '#059669', letterSpacing:1 }}>LA DEFINIZIONE</div>
            </div>
            <div style={{ display:'flex', alignItems:'center', gap:10 }}>
              <span style={{ fontSize:13, fontWeight: 800, color: '#d97706' }}>⭐ {aScore}</span>
              <div style={{ display:'flex', gap:2 }}>{[1,2,3].map(i => <span key={i} style={{ fontSize:13, opacity:i<=aVite?1:0.15 }}>❤️</span>)}</div>
            </div>
          </div>

          {/* Round info */}
          <div style={{ textAlign:'center', flexShrink:0, marginBottom:10 }}>
            <div style={{ display:'inline-flex', alignItems:'center', gap:10, background: 'rgba(52,211,153,0.08)', border: '0.5px solid rgba(52,211,153,0.25)', borderRadius:20, padding:'5px 18px' }}>
              <span style={{ fontSize:11, color: 'var(--text-3)' }}>Round {aRound}</span>
              <span style={{ fontSize:13, fontWeight:700, color: '#059669' }}>{aMatched.length}/{aPairs.length} coppie</span>
              {materiaTarget && <span style={{ fontSize:13 }}>{materiaTarget.icona}</span>}
            </div>
          </div>

          {/* Istruzione */}
          {aSelectedLeft === null && aMatched.length === 0 && (
            <div style={{ textAlign:'center', fontSize:12, color: 'var(--text-3)', marginBottom:6, flexShrink:0 }}>
              Tocca un termine → poi la definizione giusta
            </div>
          )}

          {/* Round flash */}
          {aRoundFlash && (
            <div style={{ position:'absolute', inset:0, zIndex:20, display:'flex', alignItems:'center', justifyContent:'center', background: 'rgba(2,44,34,0.9)', animation:'fadeUp 0.2s ease' }}>
              <div style={{ textAlign:'center' }}>
                <div style={{ fontSize:52, marginBottom:8 }}>✅</div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize:18, fontWeight: 800, color: '#059669' }}>Round completato!</div>
                <div style={{ fontSize:14, color: 'var(--text-3)', marginTop:6 }}>Prossime coppie in arrivo…</div>
              </div>
            </div>
          )}

          {/* Due colonne */}
          <div style={{ flex:1, display:'flex', gap:10, padding:'0 14px 20px', overflowY:'auto' }}>
            {/* Colonna sinistra — Termini */}
            <div style={{ flex:1, display:'flex', flexDirection:'column', gap:8 }}>
              <div style={{ fontSize:10, fontWeight:700, letterSpacing:2, color: 'var(--text-3)', textAlign:'center', marginBottom:2 }}>TERMINE</div>
              {aLeftOrder.map(id => {
                const pair = aPairs.find(p => p.id === id)!;
                const matched = aMatched.includes(id);
                const selected = aSelectedLeft === id;
                const wrong = aWrong === id;
                const correct = aCorrectFlash === id;
                let bg = 'var(--fill)';
                let border = '1px solid var(--line)';
                let tc = 'var(--text)';
                let opacity = matched ? 0 : 1;
                let transform = wrong ? 'translateX(-6px)' : 'none';
                if (selected) { bg = 'rgba(52,211,153,0.15)'; border = '1px solid #059669'; tc = '#065f46'; }
                if (correct) { bg = 'rgba(34,197,94,0.2)'; border = '1px solid #16a34a'; }
                if (wrong) { bg = 'rgba(239,68,68,0.15)'; border = '1px solid #ef4444'; }
                return (
                  <button key={id} onClick={() => !matched && aTapLeft(id)}
                    style={{ padding:'12px 10px', borderRadius:14, border, background: bg, color: tc, fontFamily: 'var(--font-ui)', fontWeight:600, fontSize:13, lineHeight:1.5, cursor:matched?'default':'pointer', textAlign:'left', transition:'all 0.2s', opacity, transform, pointerEvents:matched?'none':'auto' }}>
                    {pair.termine}
                  </button>
                );
              })}
            </div>

            {/* Colonna destra — Definizioni */}
            <div style={{ flex:1, display:'flex', flexDirection:'column', gap:8 }}>
              <div style={{ fontSize:10, fontWeight:700, letterSpacing:2, color: 'var(--text-3)', textAlign:'center', marginBottom:2 }}>DEFINIZIONE</div>
              {aRightOrder.map(id => {
                const pair = aPairs.find(p => p.id === id)!;
                const matched = aMatched.includes(id);
                const correct = aCorrectFlash === id;
                const wrong = aWrong !== null && aSelectedLeft === aWrong && id === aSelectedLeft; // not applicable to right
                let bg = 'var(--fill)';
                let border = '1px solid var(--line)';
                let tc = 'var(--text)';
                let opacity = matched ? 0 : 1;
                if (correct) { bg = 'rgba(34,197,94,0.2)'; border = '1px solid #16a34a'; tc = '#166534'; }
                return (
                  <button key={id} onClick={() => !matched && aTapRight(id)}
                    style={{ padding:'12px 10px', borderRadius:14, border, background: bg, color: tc, fontFamily: 'var(--font-ui)', fontWeight:500, fontSize:13, lineHeight:1.5, cursor:matched?'default':'pointer', textAlign:'left', transition:'all 0.25s', opacity, pointerEvents:matched?'none':'auto' }}>
                    {pair.definizione}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ══ ABBINA GAME OVER ══ */}
      {screen === 'abbina' && aOver && (
        <div style={{ fontFamily: 'var(--font-ui)', background: 'var(--bg)', minHeight:'100vh' }}>
          <Header />
          <div style={{ padding:'40px 16px 120px', maxWidth:500, margin:'0 auto', textAlign:'center', animation:'fadeUp 0.4s ease' }}>
            <div style={{ fontSize:60, marginBottom:14 }}>{aVinto ? '🎓' : aScore >= 400 ? '🏆' : aScore >= 200 ? '🎯' : '💀'}</div>
            <div style={{ fontSize:13, fontWeight:700, letterSpacing:3, color: 'var(--text-3)', textTransform:'uppercase', marginBottom:8 }}>{aVinto ? 'Hai abbinato tutto!' : 'Partita terminata'}</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize:44, fontWeight: 800, color: '#059669', marginBottom:4, letterSpacing: -0.8 }}>{aScore}</div>
            <div style={{ fontSize:13, color: 'var(--text-3)', marginBottom:36 }}>punti · {aRound - 1} round completati</div>
            <button onClick={() => startAbbina(materiaTarget)} style={{ width:'100%', padding:'16px', borderRadius:16, border: 'none', background: 'linear-gradient(135deg,#065f46,#059669)', color: '#fff', fontWeight: 800, fontSize:15, cursor:'pointer', fontFamily: 'var(--font-ui)', marginBottom:10 }}>🔗 Rigioca</button>
            <button onClick={() => setScreen('selezione')} style={{ width:'100%', padding:'15px', borderRadius:16, border: '0.5px solid var(--line)', background: 'var(--surface)', color: 'var(--text-2)', fontWeight:700, fontSize:14, cursor:'pointer', fontFamily: 'var(--font-ui)'}}>← Scegli altro gioco</button>
          </div>
          <Footer />
        </div>
      )}

      {/* ══ TRIVIA GAME OVER ══ */}
      {screen === 'trivia' && tFase === 'over' && (
        <div style={{ fontFamily: 'var(--font-ui)', background: 'var(--bg)', minHeight:'100vh' }}>
          <Header />
          <div style={{ padding:'40px 16px 120px', maxWidth:500, margin:'0 auto', textAlign:'center', animation:'fadeUp 0.4s ease' }}>
            <div style={{ fontSize:60, marginBottom:14 }}>{tVinto ? '🎓' : tScore >= 500 ? '🏆' : tScore >= 200 ? '🎯' : '💀'}</div>
            <div style={{ fontSize:13, fontWeight:700, letterSpacing:3, color: 'var(--text-3)', textTransform:'uppercase', marginBottom:8 }}>{tVinto ? 'HAI VINTO!' : 'Partita terminata'}</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize:44, fontWeight: 800, color: '#d97706', marginBottom:4, letterSpacing: -0.8 }}>{tScore}</div>
            <div style={{ fontSize:13, color: 'var(--text-3)', marginBottom:36 }}>{tVinto ? '3 round completati' : 'punti'}</div>
            <button onClick={() => startTrivia(materiaTarget)} style={{ width:'100%', padding:'16px', borderRadius:16, border: 'none', background: 'linear-gradient(135deg,#6d28d9,#7c3aed)', color: '#fff', fontWeight: 800, fontSize:15, cursor:'pointer', fontFamily: 'var(--font-ui)', marginBottom:10 }}>🎡 Rigioca</button>
            <button onClick={() => setScreen('selezione')} style={{ width:'100%', padding:'15px', borderRadius:16, border: '0.5px solid var(--line)', background: 'var(--surface)', color: 'var(--text-2)', fontWeight:700, fontSize:14, cursor:'pointer', fontFamily: 'var(--font-ui)'}}>← Scegli altro gioco</button>
          </div>
          <Footer />
        </div>
      )}
    </>
  );
}

export default function GiocaPage() {
  return (
    <Suspense fallback={
      <div style={{ background: 'var(--bg)', minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center' }}>
        <div style={{ color: 'var(--text-3)', fontSize:14, fontFamily: 'var(--font-ui)'}}>Caricamento...</div>
      </div>
    }>
      <GiocaContent />
    </Suspense>
  );
}

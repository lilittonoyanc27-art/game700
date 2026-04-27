import React, { useState, useEffect, useRef, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { 
  PerspectiveCamera, 
  Html, 
  Environment, 
  Float, 
  ContactShadows,
  Stars
} from '@react-three/drei';
import { Physics, useSphere, useBox } from '@react-three/cannon';
import * as THREE from 'three';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Trophy, 
  Heart, 
  Zap, 
  RotateCcw, 
  Play, 
  Target,
  Gamepad2,
  Sparkles
} from 'lucide-react';
import { BILLIARDS_QUESTIONS, ERNESTO_COLOR } from './constants';

// --- Physics Components ---

const Table = () => {
  const [ref] = useBox(() => ({ type: 'Static', args: [10, 0.5, 20], position: [0, -0.25, 0] }));
  return (
    <group>
      {/* Cloth */}
      <mesh ref={ref as any} receiveShadow>
        <boxGeometry args={[10, 0.5, 20]} />
        <meshStandardMaterial color="#065f46" roughness={0.9} />
      </mesh>
      {/* Rails */}
      <mesh position={[5.25, 0.25, 0]}>
        <boxGeometry args={[0.5, 1, 20.5]} />
        <meshStandardMaterial color="#3f2305" />
      </mesh>
      <mesh position={[-5.25, 0.25, 0]}>
        <boxGeometry args={[0.5, 1, 20.5]} />
        <meshStandardMaterial color="#3f2305" />
      </mesh>
      <mesh position={[0, 0.25, 10.25]}>
        <boxGeometry args={[11, 1, 0.5]} />
        <meshStandardMaterial color="#3f2305" />
      </mesh>
      <mesh position={[0, 0.25, -10.25]}>
        <boxGeometry args={[11, 1, 0.5]} />
        <meshStandardMaterial color="#3f2305" />
      </mesh>
      {/* Pockets */}
      {[[-4.8, 0.1, -9.8], [4.8, 0.1, -9.8], [-4.8, 0.1, 9.8], [4.8, 0.1, 9.8], [-4.8, 0.1, 0], [4.8, 0.1, 0]].map((p, i) => (
        <mesh key={i} position={p as any}>
          <cylinderGeometry args={[0.6, 0.6, 0.1]} />
          <meshBasicMaterial color="#000" />
        </mesh>
      ))}
    </group>
  );
};

const Ball = ({ isCue, isLaunched, position, color }: { isCue?: boolean, isLaunched?: boolean, position: [number, number, number], color: string }) => {
  const [ref, api] = useSphere(() => ({ 
    mass: 1, 
    position, 
    args: [0.3],
    linearDamping: 0.1,
    angularDamping: 0.1
  }));

  useEffect(() => {
    if (isCue && isLaunched) {
      api.applyImpulse([0, 0, -30], [0, 0, 0]);
    }
  }, [isLaunched, isCue, api]);

  return (
    <mesh ref={ref as any} castShadow>
      <sphereGeometry args={[0.3, 32, 32]} />
      <meshStandardMaterial color={color} metalness={0.7} roughness={0.1} />
    </mesh>
  );
};

// --- Character Component ---

const ErnestoAvatar = ({ feedback }: { feedback: 'correct' | 'incorrect' | null }) => {
  return (
    <div className="flex flex-col items-center gap-2">
      <motion.div
        animate={feedback === 'correct' ? { 
          scale: [1, 1.2, 1],
          y: [0, -20, 0]
        } : feedback === 'incorrect' ? {
          x: [-10, 10, -10, 10, 0]
        } : {}}
      >
        <div className="relative w-24 h-24 md:w-32 md:h-32 bg-green-500 rounded-full border-4 border-white shadow-2xl overflow-hidden flex flex-col items-center pt-4">
          {/* Face */}
          <div className={`w-14 h-14 md:w-20 md:h-20 bg-[${ERNESTO_COLOR}] rounded-full relative flex items-center justify-center`}>
             <div className="absolute top-4 left-3 md:left-5 w-2 h-2 bg-black rounded-full" />
             <div className="absolute top-4 right-3 md:right-5 w-2 h-2 bg-black rounded-full" />
             {/* Smile */}
             <motion.div 
               animate={{ scaleX: feedback === 'incorrect' ? 0.5 : 1 }}
               className="absolute top-8 w-10 h-6 border-b-4 border-black rounded-full" 
             />
          </div>
          {/* Hat */}
          <div className="absolute top-0 w-full h-4 bg-emerald-700" />
        </div>
      </motion.div>
      <div className="px-4 py-1 bg-emerald-600 text-white font-black rounded-full text-xs uppercase tracking-widest shadow-xl">
        Ernesto
      </div>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [gameStarted, setGameStarted] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [lives, setLives] = useState(5);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const [isLaunched, setIsLaunched] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);
  const [isGameWon, setIsGameWon] = useState(false);
  const [ballResetKey, setBallResetKey] = useState(0);

  const question = BILLIARDS_QUESTIONS[currentIndex];

  const handleAnswer = (choice: string) => {
    if (feedback || isLaunched) return;

    if (choice === question.target) {
      setFeedback('correct');
      setScore(s => s + 100);
      setIsLaunched(true);
      setTimeout(() => {
        if (currentIndex >= BILLIARDS_QUESTIONS.length - 1) {
          setIsGameWon(true);
        } else {
          setCurrentIndex(i => i + 1);
          setIsLaunched(false);
          setFeedback(null);
          setBallResetKey(k => k + 1);
        }
      }, 2000);
    } else {
      setFeedback('incorrect');
      setLives(l => l - 1);
      if (lives <= 1) {
        setTimeout(() => setIsGameOver(true), 2000);
      } else {
        setTimeout(() => setFeedback(null), 2000);
      }
    }
  };

  const restart = () => {
    setLives(5);
    setScore(0);
    setCurrentIndex(0);
    setFeedback(null);
    setIsLaunched(false);
    setIsGameOver(false);
    setIsGameWon(false);
    setGameStarted(true);
  };

  if (!gameStarted) {
    return (
      <div className="min-h-screen bg-emerald-950 flex flex-col items-center justify-center p-8 text-white font-sans overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.1),transparent_70%)]" />
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="relative z-10 text-center max-w-2xl px-8 py-12 md:px-12 md:py-16 rounded-[4rem] bg-emerald-900/40 backdrop-blur-3xl border border-white/10 shadow-2xl">
          <div className="mb-8 inline-block p-6 bg-emerald-500/20 rounded-full animate-bounce">
             <Target className="w-16 h-16 text-emerald-400" />
          </div>
          <h1 className="text-6xl md:text-8xl font-black mb-4 tracking-tighter italic">ERNESTO POOL</h1>
          <p className="text-emerald-400 font-bold uppercase tracking-[0.4em] mb-12">Spanish Mastery Challenge</p>
          
          <div className="space-y-4 mb-12 text-left text-lg text-emerald-100/80 bg-white/5 p-6 rounded-3xl border border-white/5">
             <div className="flex items-center gap-4">
                <Sparkles className="w-6 h-6 text-yellow-400" />
                <p>Ճիշտ պատասխանեք Ernesto-ի հարցերին:</p>
             </div>
             <div className="flex items-center gap-4">
                <Gamepad2 className="w-6 h-6 text-emerald-400" />
                <p>Ճիշտ պատասխանի դեպքում Ernesto-ն կխփի գնդակին:</p>
             </div>
          </div>

          <button onClick={() => setGameStarted(true)} className="w-full py-6 bg-emerald-600 hover:bg-emerald-500 text-white rounded-3xl font-black text-2xl shadow-xl transition-all flex items-center justify-center gap-4">
            <Play className="w-8 h-8 fill-white" />
            ԽԱՂԱԼ
          </button>
        </motion.div>
      </div>
    );
  }

  if (isGameOver || isGameWon) {
    return (
      <div className={`min-h-screen ${isGameWon ? 'bg-emerald-950' : 'bg-rose-950'} flex flex-col items-center justify-center p-8 text-white font-sans`}>
        <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="text-center p-16 rounded-[4rem] bg-black/20 backdrop-blur-3xl border border-white/10">
          <Trophy className={`w-32 h-32 mx-auto mb-8 ${isGameWon ? 'text-yellow-400 animate-bounce' : 'text-rose-500'}`} />
          <h1 className="text-6xl font-black mb-4">{isGameWon ? 'ՍՈՒՊԵՐ ՇԱՐԿ!' : 'ԽԱՂՆ ԱՎԱՐՏՎԵՑ'}</h1>
          <p className="text-white/60 mb-12 font-bold uppercase tracking-widest leading-relaxed">
            {isGameWon ? 'Դուք հիանալի տիրապետում եք Hablar և Decir բայերին:' : 'Ernesto-ն տխուր է: Փորձեք նորից:'}
          </p>
          <div className="text-4xl font-black mb-12 text-yellow-400">{score} ՄԻԱՎՈՐ</div>
          <button onClick={restart} className="px-16 py-6 bg-white text-emerald-950 rounded-3xl font-black text-xl hover:scale-105 transition-all shadow-2xl">ԿՐԿՆԵԼ</button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 h-full w-full bg-slate-900 flex flex-col overflow-hidden font-sans select-none">
      {/* Top 3D View (Billiards) */}
      <div className="h-[40%] md:h-1/2 w-full relative">
        <Canvas shadows>
          <Suspense fallback={null}>
            <PerspectiveCamera makeDefault position={[0, 25, 0]} rotation={[-Math.PI / 2, 0, 0]} fov={40} />
            <ambientLight intensity={0.5} />
            <pointLight position={[0, 10, 0]} intensity={1.5} castShadow />
            <Stars radius={100} depth={50} count={3000} factor={4} />

            <Physics gravity={[0, -9.81, 0]}>
              <Table />
              <Ball key={`cue-${ballResetKey}`} isCue isLaunched={isLaunched} position={[0, 0.5, 6]} color="#fff" />
              <Ball key={`target-${ballResetKey}`} position={[0.2, 0.5, -2]} color="#f43f5e" />
              <Ball key={`target2-${ballResetKey}`} position={[-0.2, 0.5, -2.5]} color="#3b82f6" />
            </Physics>
            
            <Environment preset="night" />
            <ContactShadows position={[0, -0.49, 0]} opacity={0.4} scale={20} blur={2} far={4.5} />
          </Suspense>
        </Canvas>
        
        {/* HUD Info */}
        <div className="absolute top-4 left-4 right-4 flex justify-between pointer-events-none">
           <div className="flex gap-4">
              <div className="flex items-center gap-4 px-6 py-3 bg-white/5 backdrop-blur-xl border border-white/10 rounded-full shadow-lg">
                 <Heart className="w-6 h-6 text-rose-500 fill-rose-500" />
                 <span className="text-2xl font-black text-white">{lives}</span>
              </div>
              <div className="flex items-center gap-4 px-6 py-3 bg-white/5 backdrop-blur-xl border border-white/10 rounded-full shadow-lg">
                 <Zap className="w-6 h-6 text-yellow-400 fill-yellow-400" />
                 <span className="text-2xl font-black text-white font-mono">{score}</span>
              </div>
           </div>
           <div className="text-right">
              <div className="text-emerald-400 text-xs font-black uppercase tracking-widest mb-1">POOL TABLE</div>
              <div className="text-2xl font-black text-white">{currentIndex + 1} / {BILLIARDS_QUESTIONS.length}</div>
           </div>
        </div>
      </div>

      {/* Bottom Dashboard */}
      <div className="h-[60%] md:h-1/2 w-full bg-slate-950 border-t-4 border-emerald-500/30 flex flex-col items-center justify-center p-4 md:p-8 relative">
         <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.05),transparent_70%)]" />
         
         <div className="w-full max-w-4xl flex flex-col md:flex-row items-center gap-4 md:gap-12 relative z-10 h-full">
            {/* Ernesto Character */}
            <div className="scale-75 md:scale-100">
              <ErnestoAvatar feedback={feedback} />
            </div>
            
            {/* Question Card */}
            <div className="flex-1 w-full transition-all">
               <AnimatePresence mode="wait">
                  {!feedback ? (
                    <motion.div 
                      key={currentIndex}
                      initial={{ opacity: 0, x: 50 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -50 }}
                      className="bg-emerald-900/20 backdrop-blur-3xl p-5 md:p-8 rounded-[1.5rem] md:rounded-[2.5rem] border-2 border-emerald-500/20 w-full"
                    >
                      <div className="text-emerald-400 font-black tracking-widest text-[10px] md:text-xs uppercase mb-2 md:mb-4 italic">Complete:</div>
                      <h2 className="text-lg md:text-4xl font-black text-white mb-2 md:mb-4 italic leading-tight uppercase">
                         "{question.prompt}"
                      </h2>
                      <p className="text-emerald-200/50 text-xs md:text-lg font-medium mb-4 md:mb-8">
                         ({question.translation})
                      </p>
                      
                      <div className="grid grid-cols-2 gap-3 md:gap-4">
                         {question.choices.map(choice => (
                            <button
                               key={choice}
                               onClick={() => handleAnswer(choice)}
                               className="py-3 md:py-6 px-1 bg-white text-emerald-950 rounded-xl md:rounded-2xl font-black text-lg md:text-2xl hover:scale-105 active:scale-95 transition-all shadow-xl border-b-4 md:border-b-8 border-emerald-200 truncate"
                            >
                               {choice}
                            </button>
                         ))}
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div 
                      initial={{ scale: 0.5, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className={`w-full p-12 rounded-[3rem] border-4 text-center ${feedback === 'correct' ? 'bg-emerald-500/20 border-emerald-500' : 'bg-rose-500/20 border-rose-500'}`}
                    >
                       <span className={`text-4xl md:text-6xl font-black italic uppercase tracking-tighter ${feedback === 'correct' ? 'text-emerald-400' : 'text-rose-500'}`}>
                          {feedback === 'correct' ? 'STRIKE!' : 'MISSED!'}
                       </span>
                    </motion.div>
                  )}
               </AnimatePresence>
            </div>
         </div>
      </div>
      
      <button onClick={restart} className="absolute bottom-6 right-6 p-4 bg-white/5 hover:bg-white/10 rounded-full transition-all text-white backdrop-blur-md border border-white/10 z-20">
        <RotateCcw className="w-6 h-6" />
      </button>
    </div>
  );
}

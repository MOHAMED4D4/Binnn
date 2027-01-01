import {useState} from 'react';
import FloatingHearts from './components/FloatingHearts';
import IntroScreen from './components/IntroScreen';
import BainakomApp from './components/BainakomApp';

export default function App() {
  const [entered, setEntered] = useState(false);
  const [stage, setStage] = useState<'input' | 'search' | 'final'>('input');

  const heartIntensity = !entered
    ? 'intro'
    : stage === 'final'
      ? 'warm'
      : 'subtle';

  return (
    <div className="relative flex min-h-dvh w-full flex-col items-center justify-center overflow-hidden bg-[#07070B] text-[#F3F1F8]">
      <div
        className="bainakom-aura pointer-events-none fixed inset-0"
        aria-hidden="true"
      />

      <FloatingHearts intensity={heartIntensity} />

      <main className="relative z-10 flex w-full flex-1 flex-col items-center justify-center pb-14 pt-8">
        {!entered ? (
          <IntroScreen onEnter={() => setEntered(true)} />
        ) : (
          <BainakomApp
            onBackToIntro={() => {
              setEntered(false);
              setStage('input');
            }}
            onStageChange={setStage}
          />
        )}
      </main>

      <footer className="pointer-events-none fixed right-0 bottom-0 left-0 z-10 pb-[calc(14px+env(safe-area-inset-bottom))] text-center text-[0.76rem] tracking-wide text-[#575466]">
        بينكم
      </footer>
    </div>
  );
}

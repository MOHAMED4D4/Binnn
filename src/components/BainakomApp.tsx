import {type FormEvent, useEffect, useRef, useState} from 'react';
import {ChevronDown, Heart, RotateCcw} from 'lucide-react';

interface BainakomAppProps {
  onBackToIntro: () => void;
  onStageChange?: (stage: 'input' | 'search' | 'final') => void;
}

interface Country {
  cc: string;
  name: string;
  len: number;
}

interface PlanStep {
  s?: number;
  pct?: number;
  ms: number;
  hope?: boolean;
  fall?: boolean;
  stall?: boolean;
}

const AR_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
const toArabicDigits = (value: number | string) =>
  String(value).replace(/[0-9]/g, (d) => AR_DIGITS[Number(d)]);

const COUNTRIES: Country[] = [
  {cc: '20', name: 'مصر', len: 10},
  {cc: '966', name: 'السعودية', len: 9},
  {cc: '971', name: 'الإمارات', len: 9},
  {cc: '965', name: 'الكويت', len: 8},
  {cc: '974', name: 'قطر', len: 8},
  {cc: '973', name: 'البحرين', len: 8},
  {cc: '968', name: 'عمان', len: 8},
  {cc: '962', name: 'الأردن', len: 9},
  {cc: '964', name: 'العراق', len: 10},
  {cc: '961', name: 'لبنان', len: 8},
  {cc: '212', name: 'المغرب', len: 9},
  {cc: '213', name: 'الجزائر', len: 9},
  {cc: '216', name: 'تونس', len: 8},
  {cc: '218', name: 'ليبيا', len: 9},
  {cc: '249', name: 'السودان', len: 9},
  {cc: '90', name: 'تركيا', len: 10},
  {cc: '1', name: 'أمريكا', len: 10},
];

const STEPS_ATTEMPT_1 = [
  'جاري فحص الرسايل…',
  'جاري فحص الصور…',
  'جاري فحص الأسماء…',
  'جاري فحص الأماكن…',
  'جاري تجميع النتائج…',
];

const STEPS_ATTEMPT_2 = [
  'جاري فحص السجلات…',
  'جاري التحقق من الرقم…',
  'جاري تحميل النتائج…',
  'جاري إعادة التجميع…',
];

const ERROR_MESSAGES = [
  'حدث خطأ غير متوقع',
  'تعذر إكمال البحث',
  'انتهت مهلة الاتصال بالخادم',
  'الخدمة مش متاحة دلوقتي',
  'فشل تحميل النتائج',
];

const PLAN_1: PlanStep[] = [
  {s: 0, pct: 18, ms: 2600},
  {s: 1, pct: 31, ms: 2600},
  {s: 2, pct: 47, ms: 3000},
  {s: 3, pct: 58, ms: 2600},
  {pct: 51, ms: 1100},
  {s: 4, pct: 67, ms: 2200},
  {hope: true, pct: 79, ms: 2600},
  {stall: true, ms: 3400},
  {fall: true, pct: 84, ms: 1600},
];

const PLAN_2: PlanStep[] = [
  {s: 0, pct: 22, ms: 2100},
  {s: 1, pct: 46, ms: 2100},
  {s: 2, pct: 71, ms: 2300},
  {s: 3, pct: 88, ms: 2100},
];

function extractNationalDigits(raw: string): string {
  return raw.replace(/[^0-9]/g, '').replace(/^0+/, '');
}

function isValidNumber(raw: string, cc: string): boolean {
  const country = COUNTRIES.find((c) => c.cc === cc) ?? COUNTRIES[0];
  const digits = extractNationalDigits(raw);
  if (!digits) return false;
  if (country.len) return digits.length === country.len;
  return digits.length >= 7 && digits.length <= 12;
}

function pickRandomError(exclude: string | null): string {
  let picked = ERROR_MESSAGES[Math.floor(Math.random() * ERROR_MESSAGES.length)];
  if (exclude && ERROR_MESSAGES.length > 1) {
    let guard = 0;
    while (picked === exclude && guard++ < 20) {
      picked = ERROR_MESSAGES[Math.floor(Math.random() * ERROR_MESSAGES.length)];
    }
  }
  return picked;
}

function saveNumbers(first: string, second: string) {
  try {
    void fetch('/api/save', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({first, second}),
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Saving never changes the experience.
  }
}

export default function BainakomApp({
  onBackToIntro,
  onStageChange,
}: BainakomAppProps) {
  const [stage, setStage] = useState<'input' | 'search' | 'final'>('input');

  const [cc1, setCc1] = useState('20');
  const [cc2, setCc2] = useState('20');
  const [target, setTarget] = useState('');
  const [mine, setMine] = useState('');
  const [badField, setBadField] = useState<'target' | 'mine' | null>(null);
  const [errorText, setErrorText] = useState('');

  const [attemptNum, setAttemptNum] = useState(1);
  const [stepsList, setStepsList] = useState<string[]>(STEPS_ATTEMPT_1);
  const [activeStep, setActiveStep] = useState(-1);
  const [progressPct, setProgressPct] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [showHope, setShowHope] = useState(false);
  const [hopeFalling, setHopeFalling] = useState(false);
  const [statusLine, setStatusLine] = useState('');
  const [statusLineBad, setStatusLineBad] = useState(false);

  const [finalError, setFinalError] = useState('حدث خطأ');
  const [warmStep, setWarmStep] = useState(0);

  const cancelledRef = useRef(false);
  const timerRef = useRef<number | null>(null);
  const warmTimersRef = useRef<number[]>([]);

  useEffect(() => {
    onStageChange?.(stage);
  }, [stage, onStageChange]);

  useEffect(() => {
    cancelledRef.current = false;
    return () => {
      cancelledRef.current = true;
      if (timerRef.current !== null) window.clearInterval(timerRef.current);
      warmTimersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const sleep = (ms: number) =>
    new Promise<boolean>((resolve) => {
      const id = window.setTimeout(() => {
        resolve(!cancelledRef.current);
      }, ms);
      warmTimersRef.current.push(id);
    });

  const runAttempt = async (
    num: number,
    steps: string[],
    plan: PlanStep[],
  ): Promise<boolean> => {
    setAttemptNum(num);
    setStepsList(steps);
    setActiveStep(-1);
    setStatusLine('');
    setStatusLineBad(false);
    setShowHope(false);
    setHopeFalling(false);
    setProgressPct(0);

    if (!(await sleep(300))) return false;

    for (const p of plan) {
      if (p.s !== undefined) setActiveStep(p.s);
      if (p.hope) {
        setShowHope(true);
        setStatusLine('جاري التحقق من النتائج…');
        setStatusLineBad(false);
      }
      if (p.fall) {
        setHopeFalling(true);
        setStatusLine('النتائج مش متاحة.');
        setStatusLineBad(false);
      }
      if (p.stall) {
        if (!(await sleep(p.ms))) return false;
        continue;
      }
      if (p.pct !== undefined) setProgressPct(p.pct);
      if (!(await sleep(p.ms))) return false;
    }

    return true;
  };

  const runSequence = async () => {
    cancelledRef.current = false;
    setStage('search');
    const startedAt = Date.now();
    setElapsedSec(0);
    if (timerRef.current !== null) window.clearInterval(timerRef.current);
    timerRef.current = window.setInterval(() => {
      setElapsedSec(Math.floor((Date.now() - startedAt) / 1000));
    }, 250);

    if (!(await runAttempt(1, STEPS_ATTEMPT_1, PLAN_1))) return;
    const e1 = pickRandomError(null);
    setStatusLine(e1);
    setStatusLineBad(true);
    if (!(await sleep(2200))) return;

    setStatusLine('جاري إعادة المحاولة…');
    setStatusLineBad(false);
    if (!(await sleep(1200))) return;

    if (!(await runAttempt(2, STEPS_ATTEMPT_2, PLAN_2))) return;
    const e2 = pickRandomError(e1);
    setStatusLine(e2);
    setStatusLineBad(true);
    if (!(await sleep(1500))) return;

    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }

    setFinalError(e2);
    setWarmStep(0);
    setStage('final');

    warmTimersRef.current.push(
      window.setTimeout(() => setWarmStep(1), 900),
      window.setTimeout(() => setWarmStep(2), 1700),
      window.setTimeout(() => setWarmStep(3), 2600),
    );
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (stage !== 'input') return;

    if (!isValidNumber(target, cc1)) {
      setBadField('target');
      setErrorText('رقم الشخص مش صحيح.');
      return;
    }
    if (!isValidNumber(mine, cc2)) {
      setBadField('mine');
      setErrorText('رقمك انت مش صحيح.');
      return;
    }

    setBadField(null);
    setErrorText('');
    saveNumbers(
      `${cc1}${extractNationalDigits(target)}`,
      `${cc2}${extractNationalDigits(mine)}`,
    );
    void runSequence();
  };

  const handleReset = () => {
    cancelledRef.current = true;
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    warmTimersRef.current.forEach((id) => window.clearTimeout(id));
    warmTimersRef.current = [];
    setTarget('');
    setMine('');
    setBadField(null);
    setErrorText('');
    setWarmStep(0);
    setStage('input');
    cancelledRef.current = false;
  };

  const mm = String(Math.floor(elapsedSec / 60)).padStart(2, '0');
  const ss = String(elapsedSec % 60).padStart(2, '0');

  return (
    <div className="relative z-10 flex w-full max-w-[440px] flex-col px-6 py-10">
      {stage === 'input' && (
        <section className="animate-screen-in w-full">
          <div className="mb-3 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <h1 className="text-[2.5rem] leading-tight font-semibold tracking-tight text-[#F3F1F8]">
                بينكم
              </h1>
              <Heart
                className="animate-heart-breathe h-6 w-6 fill-[#E79DB5]/80 text-[#E79DB5]"
                aria-hidden="true"
              />
            </div>

            <button
              type="button"
              onClick={onBackToIntro}
              className="min-h-[44px] cursor-pointer rounded-xl px-3 text-sm font-medium whitespace-nowrap text-[#8A8698] transition-colors hover:bg-white/[0.04] hover:text-[#F3F1F8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B9A7FF]"
            >
              البداية
            </button>
          </div>

          <p className="mb-8 text-[1.06rem] leading-relaxed text-[#8A8698]">
            اكتب رقمين… وخلّينا نشوف إيه بينكم.
          </p>

          <form onSubmit={handleSubmit} noValidate>
            <div className="mb-[18px]">
              <label
                htmlFor="target"
                className="mb-2 block text-[0.94rem] text-[#A29DB2]"
              >
                رقم الشخص اللي بتفكر فيه
              </label>
              <div className="flex gap-2.5">
                <div className="relative flex-[0_0_108px]">
                  <select
                    id="cc1"
                    value={cc1}
                    onChange={(e) => setCc1(e.target.value)}
                    aria-label="كود دولة رقم الشخص"
                    dir="ltr"
                    className="h-full min-h-[58px] w-full cursor-pointer appearance-none rounded-2xl border border-white/[0.09] bg-[#101017]/90 px-3 py-4 text-center text-[1.05rem] text-[#F3F1F8] outline-none backdrop-blur-sm transition-colors focus:border-[#B9A7FF]/55"
                  >
                    {COUNTRIES.map((c) => (
                      <option
                        key={c.cc}
                        value={c.cc}
                        className="bg-[#101017] text-[#F3F1F8]"
                      >
                        +{c.cc}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#6F6B7E]"
                    aria-hidden="true"
                  />
                </div>
                <input
                  id="target"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="off"
                  maxLength={15}
                  dir="ltr"
                  placeholder="01xxxxxxxxx"
                  value={target}
                  onChange={(e) => {
                    setTarget(e.target.value);
                    if (badField === 'target') {
                      setBadField(null);
                      setErrorText('');
                    }
                  }}
                  className={`min-h-[58px] w-full rounded-2xl border bg-[#101017]/90 px-[18px] py-4 text-right text-[1.2rem] tracking-[0.6px] text-[#F3F1F8] placeholder-[#524E60] outline-none backdrop-blur-sm transition-[border-color,background-color] ${
                    badField === 'target'
                      ? 'border-[#E4797F]/70'
                      : 'border-white/[0.09] focus:border-[#B9A7FF]/55 focus:bg-[#13131C]'
                  }`}
                />
              </div>
            </div>

            <div className="mb-[18px]">
              <label
                htmlFor="mine"
                className="mb-2 block text-[0.94rem] text-[#A29DB2]"
              >
                ورقمك انت
              </label>
              <div className="flex gap-2.5">
                <div className="relative flex-[0_0_108px]">
                  <select
                    id="cc2"
                    value={cc2}
                    onChange={(e) => setCc2(e.target.value)}
                    aria-label="كود دولتك"
                    dir="ltr"
                    className="h-full min-h-[58px] w-full cursor-pointer appearance-none rounded-2xl border border-white/[0.09] bg-[#101017]/90 px-3 py-4 text-center text-[1.05rem] text-[#F3F1F8] outline-none backdrop-blur-sm transition-colors focus:border-[#B9A7FF]/55"
                  >
                    {COUNTRIES.map((c) => (
                      <option
                        key={c.cc}
                        value={c.cc}
                        className="bg-[#101017] text-[#F3F1F8]"
                      >
                        +{c.cc}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#6F6B7E]"
                    aria-hidden="true"
                  />
                </div>
                <input
                  id="mine"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="off"
                  maxLength={15}
                  dir="ltr"
                  placeholder="01xxxxxxxxx"
                  value={mine}
                  onChange={(e) => {
                    setMine(e.target.value);
                    if (badField === 'mine') {
                      setBadField(null);
                      setErrorText('');
                    }
                  }}
                  className={`min-h-[58px] w-full rounded-2xl border bg-[#101017]/90 px-[18px] py-4 text-right text-[1.2rem] tracking-[0.6px] text-[#F3F1F8] placeholder-[#524E60] outline-none backdrop-blur-sm transition-[border-color,background-color] ${
                    badField === 'mine'
                      ? 'border-[#E4797F]/70'
                      : 'border-white/[0.09] focus:border-[#B9A7FF]/55 focus:bg-[#13131C]'
                  }`}
                />
              </div>
            </div>

            <p
              className={`mb-2 min-h-[24px] text-[0.94rem] text-[#E4797F] transition-opacity duration-200 ${
                errorText ? 'opacity-100' : 'opacity-0'
              }`}
              role="alert"
            >
              {errorText}
            </p>

            <p className="mb-4 text-[0.98rem] leading-relaxed text-[#C6C0D6]">
              الرقمين اللي بتكتبهم هنا بيتحفظوا عندنا.
            </p>

            <button
              type="submit"
              className="min-h-[58px] w-full cursor-pointer rounded-2xl bg-[linear-gradient(180deg,#F4F1FB_0%,#CFC6EC_100%)] px-6 py-4 text-[1.16rem] font-semibold text-[#0A0A10] shadow-[0_10px_30px_rgba(185,167,255,0.16)] transition-[transform,opacity,box-shadow] duration-200 hover:shadow-[0_14px_36px_rgba(231,157,181,0.24)] active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B9A7FF]"
            >
              ابدأ البحث
            </button>
          </form>
        </section>
      )}

      {stage === 'search' && (
        <section className="animate-screen-in w-full">
          <div className="mb-5 flex items-baseline justify-between text-[0.88rem] text-[#9A96A9]">
            <span>البحث {toArabicDigits(attemptNum)} من ٢</span>
            <span className="tabular-nums" dir="ltr">
              {toArabicDigits(mm)}:{toArabicDigits(ss)} · {toArabicDigits(progressPct)}٪
            </span>
          </div>

          <ul className="mb-6 list-none space-y-1 p-0">
            {stepsList.map((label, idx) => {
              const isDone = idx < activeStep;
              const isNow = idx === activeStep;
              return (
                <li
                  key={label}
                  className={`flex items-center gap-3 py-2 text-[1.16rem] transition-colors duration-300 ${
                    isNow
                      ? 'text-[#F3F1F8]'
                      : isDone
                        ? 'text-[#6F6B7E]'
                        : 'text-[#4E4B5A]'
                  }`}
                >
                  <span
                    className={`h-[7px] w-[7px] shrink-0 rounded-full transition-colors ${
                      isNow
                        ? 'animate-step-pulse bg-[#B9A7FF]'
                        : isDone
                          ? 'bg-[#6F6B7E]'
                          : 'bg-[#33303E]'
                    }`}
                  />
                  <span>{label}</span>
                </li>
              );
            })}
          </ul>

          <div className="h-[3px] w-full overflow-hidden rounded-full bg-white/[0.08]">
            <div
              className="progress-fill h-full rounded-full bg-[linear-gradient(90deg,#8F7BE8,#E79DB5,#D9CEFF)]"
              style={{width: `${progressPct}%`}}
            />
          </div>

          {showHope && (
            <div
              className={`mt-6 rounded-2xl border border-white/[0.08] bg-[#0B0B11]/90 px-4 pt-4 pb-2 backdrop-blur-sm transition-[opacity,transform] duration-500 ${
                hopeFalling ? 'translate-y-2 opacity-0' : 'translate-y-0 opacity-100'
              }`}
            >
              <h3 className="mb-3.5 text-[0.95rem] font-medium text-[#D5CFE5]">
                لقينا ٣ ذكريات محتملة
              </h3>
              <div className="mb-2.5 h-3.5 w-[88%] rounded-md bg-[linear-gradient(90deg,#2B2742,#3C3656)] opacity-90 blur-[5px]" />
              <div className="mb-2.5 h-3.5 w-[71%] rounded-md bg-[linear-gradient(90deg,#2B2742,#3C3656)] opacity-90 blur-[5px]" />
              <div className="mb-2.5 h-3.5 w-[80%] rounded-md bg-[linear-gradient(90deg,#2B2742,#3C3656)] opacity-90 blur-[5px]" />
            </div>
          )}

          <p
            className={`mt-4 min-h-[24px] text-[0.95rem] transition-colors duration-300 ${
              statusLineBad ? 'text-[#E4797F]' : 'text-[#9A96A9]'
            }`}
          >
            {statusLine}
          </p>
        </section>
      )}

      {stage === 'final' && (
        <section className="animate-screen-in w-full">
          <div className="mb-5 flex items-center gap-2 text-[#E79DB5]">
            <Heart className="animate-heart-breathe h-5 w-5 fill-[#E79DB5]/75" aria-hidden="true" />
            <span className="text-[1rem] text-[#9A96A9]">خلصنا البحث</span>
          </div>

          <h2 className="mb-6 text-[1.9rem] leading-snug font-semibold text-[#F3F1F8]">
            {finalError}
          </h2>

          <p
            className={`warm-line mb-2 text-[1.32rem] leading-[1.85] text-[#DFDAF0] ${
              warmStep >= 1 ? 'in' : ''
            }`}
          >
            الذكريات مش حاجة بنلاقيها… هي حاجة بنعملها.
          </p>

          <p
            className={`warm-line text-[1.08rem] text-[#9A96A9] ${
              warmStep >= 2 ? 'in' : ''
            }`}
          >
            روح اعمل واحدة.
          </p>

          <div className={`warm-line mt-9 flex flex-col gap-3 ${warmStep >= 3 ? 'in' : ''}`}>
            <button
              type="button"
              onClick={handleReset}
              className="flex min-h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border border-white/[0.12] bg-white/[0.03] px-5 py-3.5 text-[1rem] font-medium text-[#E5E0F2] transition-colors hover:bg-white/[0.07] active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B9A7FF]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>من الأول</span>
            </button>

            <button
              type="button"
              onClick={onBackToIntro}
              className="min-h-[44px] w-full cursor-pointer rounded-xl px-4 py-2 text-[0.92rem] text-[#8A8698] transition-colors hover:text-[#F3F1F8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B9A7FF]"
            >
              العودة لصفحة البداية
            </button>
          </div>
        </section>
      )}
    </div>
  );
}

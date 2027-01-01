import {ArrowLeft} from 'lucide-react';

interface IntroScreenProps {
  onEnter: () => void;
}

export default function IntroScreen({onEnter}: IntroScreenProps) {
  return (
    <section className="animate-screen-in relative z-10 flex w-full max-w-lg flex-col items-center justify-center px-6 py-12 text-center">
      <div className="relative mb-9 flex h-28 w-28 items-center justify-center">
        <div
          className="animate-glow-drift absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(231,157,181,0.34)_0%,rgba(185,167,255,0.2)_42%,rgba(7,7,11,0)_72%)]"
          aria-hidden="true"
        />
        <svg
          viewBox="0 0 96 84"
          className="animate-heart-breathe relative h-24 w-24 drop-shadow-[0_10px_28px_rgba(231,157,181,0.3)]"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="bainakomHeartMain" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F5C6D6" />
              <stop offset="52%" stopColor="#E79DB5" />
              <stop offset="100%" stopColor="#B9A7FF" />
            </linearGradient>
            <linearGradient id="bainakomHeartSoft" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#D6C8FF" />
              <stop offset="100%" stopColor="#9A82F0" />
            </linearGradient>
          </defs>
          <path
            d="M58 72c-.8 0-1.5-.3-2.1-.8-11-8.5-19-15.7-19-25.4 0-7.2 5.4-12.6 12.1-12.6 3.7 0 7.1 1.7 9 4.5 1.9-2.8 5.3-4.5 9-4.5 6.7 0 12.1 5.4 12.1 12.6 0 9.7-8 16.9-19 25.4-.6.5-1.3.8-2.1.8z"
            fill="url(#bainakomHeartSoft)"
            fillOpacity="0.48"
            transform="translate(4, -6)"
          />
          <path
            d="M42 74c-.9 0-1.8-.3-2.5-.9C24.8 61.9 14 52.3 14 39.2 14 29.6 21.4 22 30.6 22c5.2 0 9.8 2.4 11.4 6.1C43.6 24.4 48.2 22 53.4 22 62.6 22 70 29.6 70 39.2c0 13.1-10.8 22.7-25.5 33.9-.7.6-1.6.9-2.5.9z"
            fill="url(#bainakomHeartMain)"
            fillOpacity="0.88"
          />
          <path
            d="M42 74c-.9 0-1.8-.3-2.5-.9C24.8 61.9 14 52.3 14 39.2 14 29.6 21.4 22 30.6 22c5.2 0 9.8 2.4 11.4 6.1C43.6 24.4 48.2 22 53.4 22 62.6 22 70 29.6 70 39.2c0 13.1-10.8 22.7-25.5 33.9-.7.6-1.6.9-2.5.9z"
            stroke="#FFF4F8"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            className="animate-intro-draw"
          />
        </svg>
      </div>

      <h1 className="text-balance text-[clamp(2.85rem,7vw,4.2rem)] leading-[1.15] font-semibold tracking-tight text-[#F3F1F8]">
        بينكم
      </h1>

      <p className="mt-4 max-w-sm text-balance text-[1.08rem] leading-[1.85] text-[#C6C0D6]">
        في لحظات بين اتنين بتفضل عايشة حتى لو مرّ الوقت…
        <br />
        خد نَفَس هادي وخلّينا نبدأ.
      </p>

      <div className="mt-10 w-full max-w-[260px]">
        <button
          type="button"
          onClick={onEnter}
          className="group flex min-h-[54px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-2xl bg-[linear-gradient(180deg,#F7F4FD_0%,#D4CAF1_100%)] px-8 py-3.5 text-[1.08rem] font-semibold text-[#0A0A10] shadow-[0_14px_38px_rgba(185,167,255,0.22)] transition-[transform,opacity,box-shadow] duration-200 hover:shadow-[0_16px_44px_rgba(231,157,181,0.28)] active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B9A7FF]"
        >
          <span className="whitespace-nowrap">ابدأ</span>
          <ArrowLeft
            className="h-5 w-5 shrink-0 transition-transform duration-200 group-hover:-translate-x-1"
            aria-hidden="true"
          />
        </button>
      </div>
    </section>
  );
}

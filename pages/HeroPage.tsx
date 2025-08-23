import React from 'react';
import { Sparkles } from '../components/IconComponents';

interface HeroPageProps {
  onGetStarted: () => void;
}

const BackgroundIllustration: React.FC = () => (
    <div className="absolute inset-0 z-0 overflow-hidden">
        {/* Static decorative shapes */}
        <div className="absolute -top-20 -left-20 w-72 h-72 rounded-full bg-primary-500/10 blur-3xl"></div>
        <div className="absolute -bottom-20 -right-20 w-72 h-72 rounded-full bg-sky-500/10 blur-3xl"></div>

        {/* Floating animated icons */}
        <style>{`
            @keyframes float {
                0% { transform: translateY(0px) rotate(0deg); }
                50% { transform: translateY(-20px) rotate(10deg); }
                100% { transform: translateY(0px) rotate(0deg); }
            }
            .float-1 { animation: float 6s ease-in-out infinite; }
            .float-2 { animation: float 7s ease-in-out infinite 1s; }
            .float-3 { animation: float 8s ease-in-out infinite 0.5s; }
            .float-4 { animation: float 9s ease-in-out infinite 1.5s; }
        `}</style>

        <svg className="absolute w-24 h-24 text-primary-400/50 top-[10%] left-[5%] float-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 6.253v11.494m-9-5.747h18" />
        </svg>
        <svg className="absolute w-20 h-20 text-sky-400/50 top-[20%] right-[10%] float-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
        </svg>
        <svg className="absolute w-32 h-32 text-amber-300/50 bottom-[15%] left-[15%] float-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.196-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.783-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
        </svg>
        <svg className="absolute w-16 h-16 text-emerald-400/50 bottom-[10%] right-[20%] float-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
    </div>
);

const HeroPage: React.FC<HeroPageProps> = ({ onGetStarted }) => {
  return (
    <div className="relative flex items-center justify-center min-h-screen p-4 bg-zinc-950 text-white overflow-hidden">
      <BackgroundIllustration />
      
      {/* Dark overlay for better text readability */}
      <div className="absolute inset-0 bg-zinc-950/60 z-10"></div>

      {/* Content */}
      <div className="relative z-20 flex flex-col items-center text-center p-8">
        <h1 className="text-5xl md:text-7xl font-extrabold text-white tracking-tight">
          Study<span className="text-primary-400">Genie</span>
        </h1>
        <p className="mt-4 max-w-2xl text-lg md:text-xl text-zinc-300 font-serif">
          Turn your notes into knowledge. Effortlessly generate summaries, quizzes, and flashcards to supercharge your learning.
        </p>
        <button
          onClick={onGetStarted}
          className="mt-10 flex items-center justify-center gap-3 bg-gradient-to-r from-primary-500 to-sky-500 hover:from-primary-600 hover:to-sky-600 text-white font-bold py-4 px-8 rounded-full transition-all duration-300 transform hover:scale-105 shadow-2xl shadow-primary-500/30"
        >
          <Sparkles className="w-6 h-6" />
          Unleash Your Potential
        </button>
      </div>
    </div>
  );
};

export default HeroPage;
import React from 'react';
import { Sparkles } from '../components/IconComponents';

interface HeroPageProps {
  onGetStarted: () => void;
}

const HeroPage: React.FC<HeroPageProps> = ({ onGetStarted }) => {
  return (
    <div className="relative flex items-center justify-center min-h-screen p-4 bg-zinc-950 text-white overflow-hidden">
      <div className="absolute inset-0 z-0">
        <iframe 
          src='https://my.spline.design/particlenebula-G4AW2hLPn6QbEa599z3S4VXs/' 
          frameBorder='0' 
          width='100%' 
          height='100%'
          title="Interactive 3D particle nebula background"
        ></iframe>
      </div>
      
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
          className="mt-8 flex items-center justify-center gap-3 py-4 px-8 text-lg font-bold text-white bg-gradient-to-r from-primary-500 to-primary-600 rounded-full shadow-lg hover:shadow-primary-500/40 transition-all duration-300 transform hover:scale-105"
        >
          <Sparkles className="w-6 h-6" />
          <span>Get Started Now</span>
        </button>
      </div>
    </div>
  );
};

export default HeroPage;
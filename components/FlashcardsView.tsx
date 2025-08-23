import React, { useState } from 'react';
import { Flashcard } from '../types';
import { ChevronLeft, ChevronRight } from './IconComponents';

interface FlashcardsViewProps {
  items: Flashcard[];
}

const FlashcardsView: React.FC<FlashcardsViewProps> = ({ items }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const handleNext = () => {
    setIsFlipped(false);
    setTimeout(() => setCurrentIndex((prev) => (prev + 1) % items.length), 150);
  };

  const handlePrev = () => {
    setIsFlipped(false);
    setTimeout(() => setCurrentIndex((prev) => (prev - 1 + items.length) % items.length), 150);
  };

  if (!items || items.length === 0) {
    return <p>No flashcards available.</p>;
  }

  const { term, definition } = items[currentIndex];

  const CardFace: React.FC<{className?: string, children: React.ReactNode}> = ({ className, children }) => (
     <div className={`absolute w-full h-full backface-hidden rounded-2xl shadow-lg flex items-center justify-center p-6 cursor-pointer overflow-hidden ${className}`}>
        <div className="absolute inset-0 bg-grid-pattern opacity-10"></div>
        {children}
     </div>
  );


  return (
    <div className="p-6 bg-white dark:bg-zinc-900 rounded-2xl shadow-lg border border-zinc-200 dark:border-zinc-800 animate-fade-in flex flex-col items-center">
      <h2 className="text-2xl font-bold mb-4 text-zinc-800 dark:text-zinc-100">Flashcards 🃏</h2>
      <div className="w-full max-w-md h-64 perspective-1000">
        <div
          className={`relative w-full h-full transition-transform duration-500 transform-style-preserve-3d ${isFlipped ? 'rotate-y-180' : ''}`}
          onClick={() => setIsFlipped(!isFlipped)}
        >
          <CardFace className="bg-gradient-to-br from-primary-500 to-primary-600 text-white shadow-primary-500/20">
            <p className="text-2xl font-bold text-center">{term}</p>
          </CardFace>
          <CardFace className="rotate-y-180 bg-zinc-50 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-100 ring-1 ring-inset ring-zinc-200 dark:ring-zinc-700">
            <p className="text-lg text-center font-serif">{definition}</p>
          </CardFace>
        </div>
      </div>
      
      <div className="mt-6 flex items-center justify-between w-full max-w-md">
        <button onClick={handlePrev} className="p-3 rounded-full bg-zinc-200 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700 transition-colors">
          <ChevronLeft className="h-6 w-6" />
        </button>
        <p className="font-semibold text-zinc-600 dark:text-zinc-300">{currentIndex + 1} / {items.length}</p>
        <button onClick={handleNext} className="p-3 rounded-full bg-zinc-200 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700 transition-colors">
          <ChevronRight className="h-6 w-6" />
        </button>
      </div>

      <style>{`
        .perspective-1000 { perspective: 1000px; }
        .transform-style-preserve-3d { transform-style: preserve-3d; }
        .rotate-y-180 { transform: rotateY(180deg); }
        .backface-hidden { backface-visibility: hidden; -webkit-backface-visibility: hidden; }
        .bg-grid-pattern {
            background-image: linear-gradient(rgba(255, 255, 255, 0.1) 1px, transparent 1px), linear-gradient(to right, rgba(255, 255, 255, 0.1) 1px, transparent 1px);
            background-size: 20px 20px;
        }
        .dark .bg-grid-pattern {
            background-image: linear-gradient(rgba(0, 0, 0, 0.1) 1px, transparent 1px), linear-gradient(to right, rgba(0, 0, 0, 0.1) 1px, transparent 1px);
        }
      `}</style>
    </div>
  );
};

export default FlashcardsView;
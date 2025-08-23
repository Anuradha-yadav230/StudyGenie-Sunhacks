import React, { useState } from 'react';
import { QuizItem } from '../types';

interface QuizViewProps {
  items: QuizItem[];
  onComplete: (score: number, totalQuestions: number) => void;
}

const QuizView: React.FC<QuizViewProps> = ({ items, onComplete }) => {
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [submitted, setSubmitted] = useState<boolean>(false);

  const handleAnswerChange = (questionIndex: number, answer: string) => {
    setAnswers({ ...answers, [questionIndex]: answer });
  };

  const calculateScore = () => {
    return items.reduce((score, item, index) => {
      return score + (answers[index] === item.correctAnswer ? 1 : 0);
    }, 0);
  };
  
  const handleSubmit = () => {
    setSubmitted(true);
    if(onComplete) {
      onComplete(calculateScore(), items.length);
    }
  };
  
  const handleReset = () => {
    setAnswers({});
    setSubmitted(false);
  };

  const getOptionClass = (questionIndex: number, option: string) => {
    if (!submitted) return 'hover:bg-primary-100 dark:hover:bg-primary-900/50';

    const isCorrect = option === items[questionIndex].correctAnswer;
    const isSelected = answers[questionIndex] === option;

    if (isCorrect) return 'bg-emerald-100 dark:bg-emerald-900/50 text-emerald-800 dark:text-emerald-300 ring-2 ring-emerald-500';
    if (isSelected && !isCorrect) return 'bg-red-100 dark:bg-red-900/50 text-red-800 dark:text-red-300 ring-2 ring-red-500';
    
    return 'bg-slate-100 dark:bg-slate-700';
  };

  return (
    <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-800 animate-fade-in">
      <h2 className="text-2xl font-bold mb-6 text-slate-800 dark:text-slate-100">Test Your Knowledge 🧠</h2>
      {items.map((item, index) => (
        <div key={index} className="mb-6 pb-6 border-b border-slate-200 dark:border-slate-800 last:border-b-0">
          <p className="font-semibold mb-3 text-slate-700 dark:text-slate-200">{index + 1}. {item.question}</p>
          <div className="space-y-2">
            {item.options.map((option, optionIndex) => (
              <button
                key={optionIndex}
                onClick={() => !submitted && handleAnswerChange(index, option)}
                disabled={submitted}
                className={`w-full text-left p-3 rounded-lg transition-all duration-200 cursor-pointer disabled:cursor-not-allowed ${getOptionClass(index, option)} ${answers[index] === option && !submitted ? 'ring-2 ring-primary-500 bg-primary-50 dark:bg-primary-900/30' : ''}`}
              >
                {option}
              </button>
            ))}
          </div>
        </div>
      ))}
      
      {!submitted && (
        <button 
          onClick={handleSubmit} 
          disabled={Object.keys(answers).length !== items.length}
          className="w-full bg-primary-500 hover:bg-primary-600 text-white font-bold py-3 px-4 rounded-lg transition-colors duration-200 disabled:bg-slate-400 disabled:cursor-not-allowed">
          Submit Answers
        </button>
      )}

      {submitted && (
        <div className="text-center p-6 bg-slate-100 dark:bg-slate-800/50 rounded-2xl">
          <h3 className="text-xl font-bold">Quiz Complete! 🎉</h3>
          <p className="text-2xl my-2">Your score: <span className="font-extrabold text-primary-500">{calculateScore()} / {items.length}</span></p>
          <button onClick={handleReset} className="mt-2 bg-slate-500 hover:bg-slate-600 text-white font-bold py-2 px-6 rounded-lg transition-colors duration-200">
            Try Again
          </button>
        </div>
      )}
    </div>
  );
};

export default QuizView;
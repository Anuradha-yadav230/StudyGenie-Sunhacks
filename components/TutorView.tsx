import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage } from '../types';

interface TutorViewProps {
  history: ChatMessage[];
  onSend: (message: string) => void;
  isLoading: boolean;
}

const TutorView: React.FC<TutorViewProps> = ({ history, onSend, isLoading }) => {
  const [input, setInput] = useState('');
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isLoading) {
      onSend(input);
      setInput('');
    }
  };

  return (
    <div className="p-0 sm:p-6 bg-white dark:bg-slate-900 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-800 animate-fade-in flex flex-col h-[60vh]">
      <h2 className="text-2xl font-bold mb-4 text-slate-800 dark:text-slate-100 px-6 pt-6 sm:px-0 sm:pt-0">Your Study Buddy 💬</h2>
      <div className="flex-1 overflow-y-auto pr-2 space-y-4 p-6 sm:p-0">
        {history.map((msg, index) => (
          <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-xs md:max-w-md lg:max-w-lg p-3 rounded-2xl ${msg.role === 'user' ? 'bg-primary-500 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100'}`}>
              <p className="text-sm leading-relaxed font-serif">{msg.text}</p>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
             <div className="max-w-xs md:max-w-md lg:max-w-lg p-3 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100">
                <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-slate-500 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-slate-500 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                    <div className="w-2 h-2 bg-slate-500 rounded-full animate-bounce [animation-delay:0.4s]"></div>
                </div>
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>
      <form onSubmit={handleSend} className="mt-4 p-6 sm:p-0">
        <div className="flex items-center space-x-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a question about the material..."
            className="flex-1 p-3 border border-slate-300 dark:border-slate-700 rounded-xl bg-slate-100 dark:bg-slate-800 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors"
            disabled={isLoading}
          />
          <button type="submit" disabled={isLoading || !input.trim()} className="bg-primary-500 hover:bg-primary-600 disabled:bg-slate-400 dark:disabled:bg-slate-600 text-white font-bold py-3 px-5 rounded-lg transition-colors">
            Send
          </button>
        </div>
      </form>
    </div>
  );
};

export default TutorView;
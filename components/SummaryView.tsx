import React, { useState } from 'react';
import { translateText } from '../services/geminiService';
import Loader from './Loader';

interface SummaryViewProps {
  summary: string;
}

const SummaryView: React.FC<SummaryViewProps> = ({ summary }) => {
  const [targetLanguage, setTargetLanguage] = useState('Hindi');
  const [translatedSummary, setTranslatedSummary] = useState<string | null>(null);
  const [isTranslating, setIsTranslating] = useState(false);
  const [translationError, setTranslationError] = useState<string | null>(null);

  const handleTranslate = async () => {
    setIsTranslating(true);
    setTranslationError(null);
    setTranslatedSummary(null);
    try {
      const result = await translateText(summary, targetLanguage);
      setTranslatedSummary(result);
    } catch (error) {
      setTranslationError(error instanceof Error ? error.message : 'An unknown error occurred.');
    } finally {
      setIsTranslating(false);
    }
  };

  const languages = ['Hindi', 'Marathi', 'Spanish', 'French', 'German', 'Japanese'];

  return (
    <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-800 animate-fade-in">
      <h2 className="text-2xl font-bold mb-4 text-slate-800 dark:text-slate-100">Key Takeaways ✨</h2>
      <div className="prose prose-slate dark:prose-invert max-w-none">
        {summary.split('\n').map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}
      </div>

      <div className="mt-8 border-t border-slate-200 dark:border-slate-800 pt-6">
        <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200">Translate Summary</h3>
        <div className="mt-3 flex items-center gap-2 flex-wrap">
          <select
            value={targetLanguage}
            onChange={(e) => setTargetLanguage(e.target.value)}
            className="rounded-lg border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm"
          >
            {languages.map(lang => <option key={lang} value={lang}>{lang}</option>)}
          </select>
          <button
            onClick={handleTranslate}
            disabled={isTranslating}
            className="bg-primary-500 hover:bg-primary-600 disabled:bg-slate-400 text-white font-bold py-2 px-4 rounded-lg transition-colors"
          >
            {isTranslating ? 'Translating...' : 'Translate'}
          </button>
        </div>
        {isTranslating && <div className="mt-4 flex justify-center"><Loader /></div>}
        {translationError && <p className="mt-4 text-red-500">{translationError}</p>}
        {translatedSummary && (
          <div className="mt-4 p-4 bg-slate-100 dark:bg-slate-800/50 rounded-lg">
            <h4 className="font-bold text-slate-800 dark:text-slate-100">Translation ({targetLanguage})</h4>
            <div className="prose prose-slate dark:prose-invert max-w-none mt-2">
                {translatedSummary.split('\n').map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SummaryView;
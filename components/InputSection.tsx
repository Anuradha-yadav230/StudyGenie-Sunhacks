import React from 'react';
import { UploadCloud, FileImage, XIcon, FileText, Microphone } from './IconComponents';

interface InputSectionProps {
  text: string;
  onTextChange: (text: string) => void;
  onGenerate: () => void;
  isLoading: boolean;
  onDocUploadClick: () => void;
  onImageUploadClick: () => void;
  onClearFile: () => void;
  uploadedFile: { name: string; type: 'image' | 'doc'; content: string; } | null;
  // New props for voice input
  isListening: boolean;
  onMicClick: () => void;
  onLanguageChange: (lang: string) => void;
  selectedLanguage: string;
  isSpeechSupported: boolean;
}

const LANGUAGES = [
  { code: 'en-US', name: 'English (US)' },
  { code: 'hi-IN', name: 'Hindi' },
  { code: 'mr-IN', name: 'Marathi' },
  { code: 'es-ES', name: 'Spanish' },
  { code: 'fr-FR', name: 'French' },
  { code: 'de-DE', name: 'German' },
  { code: 'ja-JP', name: 'Japanese' },
];

const InputSection: React.FC<InputSectionProps> = ({ 
  text, 
  onTextChange, 
  onGenerate, 
  isLoading,
  onDocUploadClick,
  onImageUploadClick,
  onClearFile,
  uploadedFile,
  isListening,
  onMicClick,
  onLanguageChange,
  selectedLanguage,
  isSpeechSupported
}) => {
  const hasContent = !!(text.trim() || uploadedFile);

  return (
    <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl shadow-lg border border-zinc-200 dark:border-zinc-800">
      <label htmlFor="study-material" className="block text-xl font-semibold mb-3 text-zinc-700 dark:text-zinc-200">
        Paste your study material here ✍️
      </label>
      <textarea
        id="study-material"
        value={text}
        onChange={(e) => onTextChange(e.target.value)}
        placeholder="e.g., notes from a history lecture, or add context for your uploaded file..."
        className="w-full h-48 p-4 border border-zinc-300 dark:border-zinc-700 rounded-xl bg-zinc-100 dark:bg-zinc-800 focus:ring-2 focus:ring-primary-400 focus:border-primary-400 transition-colors duration-200 text-zinc-700 dark:text-zinc-300 placeholder-zinc-400 dark:placeholder-zinc-500 font-serif"
        disabled={isLoading}
      />

      {uploadedFile && (
        <div className="mt-4 p-3 bg-zinc-100 dark:bg-zinc-800/50 rounded-xl flex items-center justify-between border border-zinc-200 dark:border-zinc-700">
          <div className="flex items-center gap-3 overflow-hidden">
            {uploadedFile.type === 'image' ? (
              <img src={uploadedFile.content} alt={uploadedFile.name} className="w-12 h-12 object-cover rounded-md" />
            ) : (
              <FileText className="w-8 h-8 text-zinc-500 flex-shrink-0" />
            )}
            <span className="text-sm font-medium text-zinc-700 dark:text-zinc-200 truncate">{uploadedFile.name}</span>
          </div>
          <button onClick={onClearFile} disabled={isLoading} className="p-1 rounded-full hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors">
            <XIcon className="w-5 h-5 text-zinc-500" />
          </button>
        </div>
      )}

      <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          onClick={onDocUploadClick}
          disabled={isLoading}
          className="w-full flex items-center justify-center gap-2 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-200 font-bold py-3 px-4 rounded-lg transition-colors duration-200 disabled:opacity-50"
        >
          <UploadCloud className="w-5 h-5"/>
          Upload Document
        </button>
        <button
          onClick={onImageUploadClick}
          disabled={isLoading}
          className="w-full flex items-center justify-center gap-2 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-200 font-bold py-3 px-4 rounded-lg transition-colors duration-200 disabled:opacity-50"
        >
          <FileImage className="w-5 h-5"/>
          Upload Image
        </button>
      </div>
      
      {isSpeechSupported && (
        <div className="mt-4 p-3 bg-zinc-100 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 rounded-xl flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <label htmlFor="language-select" className="text-sm font-semibold text-zinc-600 dark:text-zinc-300">Language:</label>
            <select
              id="language-select"
              value={selectedLanguage}
              onChange={(e) => onLanguageChange(e.target.value)}
              disabled={isLoading || isListening}
              className="rounded-lg border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-700 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm"
            >
              {LANGUAGES.map(lang => <option key={lang.code} value={lang.code}>{lang.name}</option>)}
            </select>
          </div>
          <button
            onClick={onMicClick}
            disabled={isLoading}
            className={`flex items-center justify-center gap-2 font-bold py-2 px-4 rounded-lg transition-all duration-200 disabled:opacity-50 ${
              isListening 
              ? 'bg-red-500 hover:bg-red-600 text-white animate-pulse' 
              : 'bg-primary-500 hover:bg-primary-600 text-white'
            }`}
          >
            <Microphone className="w-5 h-5"/>
            <span>{isListening ? 'Stop Listening' : 'Start Listening'}</span>
          </button>
        </div>
      )}

      <button
        onClick={onGenerate}
        disabled={isLoading || !hasContent}
        className="mt-6 w-full flex items-center justify-center bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 disabled:from-zinc-400 disabled:to-zinc-400 dark:disabled:from-zinc-600 dark:disabled:to-zinc-600 text-white font-bold py-3 px-4 rounded-lg transition-all duration-200 transform hover:scale-105 disabled:scale-100 disabled:cursor-not-allowed shadow-lg hover:shadow-primary-500/40 shadow-primary-500/20"
      >
        {isLoading ? (
          <>
            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Generating...
          </>
        ) : (
          '✨ Generate Study Aids'
        )}
      </button>
    </div>
  );
};

export default InputSection;
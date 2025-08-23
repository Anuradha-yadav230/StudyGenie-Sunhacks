import React, { useState, useCallback, useRef, useEffect } from 'react';
import { StudyAids, ChatMessage } from '../types';
import { generateStudyAids, getTutorResponse } from '../services/geminiService';
import InputSection from '../components/InputSection';
import Tabs from '../components/Tabs';
import SummaryView from '../components/SummaryView';
import QuizView from '../components/QuizView';
import FlashcardsView from '../components/FlashcardsView';
import TutorView from '../components/TutorView';
import MindMapView from '../components/MindMapView';
import Loader from '../components/Loader';
import { BrainCircuit, BookOpen, Layers, MessageSquare, GraduationCap, GitFork, XIcon } from '../components/IconComponents';

// Add this line at the top to make TypeScript happy with webkitSpeechRecognition
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

type Tab = 'summary' | 'quiz' | 'flashcards' | 'mindMap' | 'tutor';

interface UploadedFile {
  name: string;
  type: 'image' | 'doc';
  content: string; // base64 data url for image, text for doc
  mimeType?: string;
}

interface UploadNotesViewProps {
  onGenerateSuccess: () => void;
  onQuizComplete: (score: number, totalQuestions: number) => void;
}

const UploadNotesView: React.FC<UploadNotesViewProps> = ({ onGenerateSuccess, onQuizComplete }) => {
  const [studyText, setStudyText] = useState<string>('');
  const [activeTab, setActiveTab] = useState<Tab>('summary');
  const [generatedContent, setGeneratedContent] = useState<StudyAids | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [isTutorLoading, setIsTutorLoading] = useState<boolean>(false);
  const [uploadedFile, setUploadedFile] = useState<UploadedFile | null>(null);

  const [isListening, setIsListening] = useState<boolean>(false);
  const [selectedLanguage, setSelectedLanguage] = useState<string>('en-US');
  const [isSpeechSupported, setIsSpeechSupported] = useState<boolean>(false);

  const docInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const speechRecognition = useRef<any>(null);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      setIsSpeechSupported(true);
      speechRecognition.current = new SpeechRecognition();
      speechRecognition.current.continuous = true;
      speechRecognition.current.interimResults = true;
    } else {
      console.log('Speech Recognition not supported by this browser.');
    }
  }, []);

  const handleMicClick = useCallback(() => {
    if (!speechRecognition.current) return;
  
    if (isListening) {
      speechRecognition.current.stop();
    } else {
      speechRecognition.current.lang = selectedLanguage;
  
      speechRecognition.current.onresult = (event: any) => {
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          }
        }
        if (finalTranscript) {
            setStudyText(prev => prev ? `${prev.trim()} ${finalTranscript.trim()}` : finalTranscript.trim());
        }
      };
      
      speechRecognition.current.onend = () => {
          setIsListening(false);
      };
  
      speechRecognition.current.onerror = (event: any) => {
          console.error('Speech recognition error', event.error);
          let errorMessage = `An unknown speech recognition error occurred.`;
          switch (event.error) {
              case 'network':
                  errorMessage = "Speech recognition failed due to a network issue. Please check your internet connection and try again.";
                  break;
              case 'no-speech':
                  errorMessage = "No speech was detected. Please try again.";
                  break;
              case 'audio-capture':
                  errorMessage = "Could not start audio capture. Please ensure your microphone is working correctly.";
                  break;
              case 'not-allowed':
                  errorMessage = "Microphone access was denied. Please allow microphone access in your browser settings to use this feature.";
                  break;
              default:
                   errorMessage = `Speech recognition error: ${event.error}. Please try again.`;
          }
          setError(errorMessage);
          setIsListening(false);
      };
  
      setError(null); // Clear previous errors when starting mic
      speechRecognition.current.start();
      setIsListening(true);
    }
  }, [isListening, selectedLanguage]);


  const clearStateForNewGeneration = () => {
    setError(null);
    setGeneratedContent(null);
    setChatHistory([]);
  };

  const clearUploadedFile = () => {
    setUploadedFile(null);
    if (imageInputRef.current) imageInputRef.current.value = '';
    if (docInputRef.current) docInputRef.current.value = '';
  };

  const handleTextChange = (text: string) => {
    setStudyText(text);
    setError(null); // Clear errors when user types
    // If user starts typing after uploading a doc, disconnect the file state
    if (uploadedFile?.type === 'doc') {
      clearUploadedFile();
    }
  }

  const handleDocUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    clearStateForNewGeneration();
    clearUploadedFile();
    const reader = new FileReader();
    reader.onload = (e) => {
      const textContent = e.target?.result as string;
      setStudyText(textContent);
      setUploadedFile({ name: file.name, type: 'doc', content: textContent });
    };
    reader.onerror = () => {
      setError('Failed to read the document.');
    };
    reader.readAsText(file);
  };
  
  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    clearStateForNewGeneration();
    clearUploadedFile();
    const reader = new FileReader();
    reader.onload = (e) => {
      const base64Content = e.target?.result as string;
      setUploadedFile({ 
        name: file.name, 
        type: 'image', 
        content: base64Content,
        mimeType: file.type
      });
    };
    reader.onerror = () => {
      setError('Failed to read the image.');
    };
    reader.readAsDataURL(file);
  };

  const handleGenerate = useCallback(async () => {
    const hasContent = studyText.trim() || uploadedFile;
    if (!hasContent) {
      setError('Please enter some text or upload a file to generate study aids.');
      return;
    }
    setIsLoading(true);
    clearStateForNewGeneration();

    try {
      let result;
      if (uploadedFile?.type === 'image' && uploadedFile.mimeType) {
        const base64Data = uploadedFile.content.split(',')[1];
        result = await generateStudyAids(studyText, { data: base64Data, mimeType: uploadedFile.mimeType });
      } else {
        result = await generateStudyAids(studyText);
      }
      setGeneratedContent(result);
      setActiveTab('summary');
      onGenerateSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [studyText, onGenerateSuccess, uploadedFile]);

  const handleTutorSend = async (message: string) => {
    const context = studyText;
    if (!context.trim()) {
       setChatHistory(prev => [...prev, { role: 'model', text: `Sorry, the tutor can only answer questions about text-based material. Please provide some notes.` }]);
      return;
    }
    const updatedHistory: ChatMessage[] = [...chatHistory, { role: 'user', text: message }];
    setChatHistory(updatedHistory);
    setIsTutorLoading(true);

    try {
      const tutorResponse = await getTutorResponse(context, updatedHistory);
      setChatHistory(prev => [...prev, { role: 'model', text: tutorResponse }]);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to get response from tutor.';
      setChatHistory(prev => [...prev, { role: 'model', text: `Sorry, I encountered an error: ${errorMessage}` }]);
      console.error(err);
    } finally {
      setIsTutorLoading(false);
    }
  };

  const renderContent = () => {
    if (isLoading) {
      return <div className="flex flex-col items-center justify-center p-8 bg-white dark:bg-zinc-900 rounded-lg shadow-md"><Loader /><p className="mt-4 text-zinc-600 dark:text-zinc-300">Genie is thinking...</p></div>;
    }
    
    if (!generatedContent) {
      return (
        <div className="flex flex-col items-center justify-center p-8 bg-white dark:bg-zinc-900 rounded-2xl shadow-lg border border-zinc-200 dark:border-zinc-800 text-center">
            <GraduationCap className="w-16 h-16 text-primary-400 mb-4" />
            <h2 className="text-xl font-semibold text-zinc-700 dark:text-zinc-200">Let's Get Started!</h2>
            <p className="mt-2 text-zinc-500 dark:text-zinc-400 max-w-md mx-auto">Paste your study material, or upload a document/image, and click "Generate" to create your personalized study guide.</p>
        </div>
      );
    }

    switch (activeTab) {
      case 'summary':
        return <SummaryView summary={generatedContent.summary} />;
      case 'quiz':
        return <QuizView items={generatedContent.quiz} onComplete={onQuizComplete} />;
      case 'flashcards':
        return <FlashcardsView items={generatedContent.flashcards} />;
      case 'mindMap':
        return <MindMapView mindMap={generatedContent.mindMap} />;
      case 'tutor':
        return <TutorView history={chatHistory} onSend={handleTutorSend} isLoading={isTutorLoading} />;
      default:
        return null;
    }
  };

  const tabs = [
    { id: 'summary' as Tab, label: 'Summary', icon: BookOpen },
    { id: 'quiz' as Tab, label: 'Quiz', icon: BrainCircuit },
    { id: 'flashcards' as Tab, label: 'Flashcards', icon: Layers },
    { id: 'mindMap' as Tab, label: 'Mind Map', icon: GitFork },
    { id: 'tutor' as Tab, label: 'AI Tutor', icon: MessageSquare },
  ];

  return (
    <>
      <input 
        type="file" 
        ref={docInputRef} 
        onChange={handleDocUpload}
        accept=".txt,.md,.text"
        className="hidden" 
      />
      <input 
        type="file" 
        ref={imageInputRef} 
        onChange={handleImageUpload}
        accept="image/png, image/jpeg, image/jpg, image/webp"
        className="hidden" 
      />
      <InputSection
        text={studyText}
        onTextChange={handleTextChange}
        onGenerate={handleGenerate}
        isLoading={isLoading}
        onDocUploadClick={() => docInputRef.current?.click()}
        onImageUploadClick={() => imageInputRef.current?.click()}
        uploadedFile={uploadedFile}
        onClearFile={() => {
            const wasDoc = uploadedFile?.type === 'doc';
            clearUploadedFile();
            if (wasDoc) {
                setStudyText('');
            }
        }}
        isListening={isListening}
        onMicClick={handleMicClick}
        selectedLanguage={selectedLanguage}
        onLanguageChange={setSelectedLanguage}
        isSpeechSupported={isSpeechSupported}
      />

      {error && (
        <div className="mt-4 p-4 flex justify-between items-center text-red-600 bg-red-100 dark:bg-red-900/20 dark:text-red-400 rounded-lg shadow-md animate-fade-in">
            <span>{error}</span>
            <button onClick={() => setError(null)} className="p-1 rounded-full hover:bg-red-200 dark:hover:bg-red-800/50 transition-colors">
                <XIcon className="w-5 h-5" />
            </button>
        </div>
      )}

      {generatedContent && (
        <div className="mt-8">
          <Tabs tabs={tabs} activeTab={activeTab} onTabClick={(tabId) => setActiveTab(tabId as Tab)} />
          <div className="mt-4">
            {renderContent()}
          </div>
        </div>
      )}

      {!generatedContent && <div className="mt-8">{renderContent()}</div>}
    </>
  );
};

export default UploadNotesView;
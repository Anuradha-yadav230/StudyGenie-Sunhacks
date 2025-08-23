

export interface MindMapNode {
  topic: string;
  children?: MindMapNode[];
}

export interface MindMap {
  centralTopic: string;
  branches: MindMapNode[];
}

export interface QuizItem {
  question: string;
  options: string[];
  correctAnswer: string;
}

export interface Flashcard {
  term: string;
  definition: string;
}

export interface StudyAids {
  summary: string;
  quiz: QuizItem[];
  flashcards: Flashcard[];
  mindMap: MindMap;
}

export interface ChatMessage {
    role: 'user' | 'model';
    text: string;
}

export interface Task {
  id: string;
  text: string;
  time: string;
  completed: boolean;
}
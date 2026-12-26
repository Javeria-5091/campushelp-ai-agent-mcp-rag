export type MessageRole = 'user' | 'assistant' | 'error';

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: Date;
  errorMeta?: {
    label: string;
    retryInput?: string;
  };
}

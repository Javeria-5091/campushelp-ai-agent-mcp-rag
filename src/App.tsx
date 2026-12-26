/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  ArrowUpRight,
  Download,
  Moon,
  SendHorizontal,
  SlidersHorizontal,
  Sun,
} from 'lucide-react';
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import { CampusEmblem } from './components/CampusEmblem';
import { ChatMessageBubble } from './components/ChatMessageBubble';
import { QuickToolsSidebar } from './components/QuickToolsSidebar';
import { TypingIndicator } from './components/TypingIndicator';
import type { ChatMessage } from './types';

const WEBHOOK_URL =
  'https://rwu1234.app.n8n.cloud/webhook/b1598653-4143-40f1-8a71-1ccedae4c128/chat';

const EXAMPLE_QUESTIONS = [
  'What is the library late fine?',
  'I attended 20 out of 30 classes. Can I sit in the final?',
  'Who gets a merit scholarship?',
] as const;

const THEME_STORAGE_KEY = 'campushelp-theme';

type ThemeMode = 'dark' | 'light';

function createId(): string {
  return crypto.randomUUID();
}

function getInitialTheme(): ThemeMode {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') {
      return saved;
    }
  } catch {
    // Ignore storage access failures
  }
  return 'dark';
}

function buildTranscript(messages: ChatMessage[], sessionId: string): string {
  const exportedAt = new Date().toLocaleString();
  const header = [
    'CampusHelp Agent — Chat Transcript',
    `Exported: ${exportedAt}`,
    `Session ID: ${sessionId}`,
    '='.repeat(48),
    '',
  ].join('\n');

  const entries = messages.map((msg) => {
    const time = msg.timestamp.toLocaleTimeString([], {
      hour: 'numeric',
      minute: '2-digit',
    });
    const speaker =
      msg.role === 'user'
        ? 'You'
        : msg.role === 'assistant'
          ? 'CampusHelp Agent'
          : `Error (${msg.errorMeta?.label || 'Request failed'})`;
    return `[${time}] ${speaker}:\n${msg.content}\n`;
  });

  return `${header}${entries.join('\n')}`;
}

export default function App() {
  // Created once per page load and reused for every outgoing message.
  const [sessionId] = useState<string>(() => createId());
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', theme === 'dark' ? '#081711' : '#f3f1eb');
    }

    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage access failures
    }
  }, [theme]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, isLoading]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 144)}px`;
  }, [input]);

  const sendMessage = async (rawText: string, appendUserMessage = true) => {
    const text = rawText.trim();
    if (!text || isLoading) return;

    if (appendUserMessage) {
      setMessages((prev) => [
        ...prev,
        {
          id: createId(),
          role: 'user',
          content: text,
          timestamp: new Date(),
        },
      ]);
      setInput('');
    }

    setIsLoading(true);

    try {
      const response = await fetch(WEBHOOK_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'sendMessage',
          sessionId,
          chatInput: text,
        }),
      });

      if (!response.ok) {
        let errorDetail = `HTTP ${response.status}${response.statusText ? ` ${response.statusText}` : ''}`;
        try {
          const bodyText = (await response.text()).trim();
          if (bodyText) {
            try {
              const parsed = JSON.parse(bodyText) as Record<string, unknown>;
              const serverMsg =
                typeof parsed.message === 'string'
                  ? parsed.message
                  : typeof parsed.error === 'string'
                    ? parsed.error
                    : null;
              if (serverMsg) {
                errorDetail = `${errorDetail} — ${serverMsg}`;
              }
            } catch {
              const snippet =
                bodyText.length > 180 ? `${bodyText.slice(0, 180)}…` : bodyText;
              if (
                !snippet.toLowerCase().startsWith('<!doctype') &&
                !snippet.toLowerCase().startsWith('<html')
              ) {
                errorDetail = `${errorDetail} — ${snippet}`;
              }
            }
          }
        } catch {
          // Ignore body read failures and display HTTP status
        }

        setMessages((prev) => [
          ...prev,
          {
            id: createId(),
            role: 'error',
            content: errorDetail,
            timestamp: new Date(),
            errorMeta: {
              label: 'Request failed',
              retryInput: text,
            },
          },
        ]);
        return;
      }

      const data: unknown = await response.json();

      let reply: string;
      if (
        data &&
        typeof data === 'object' &&
        'output' in data &&
        (data as Record<string, unknown>).output !== undefined &&
        (data as Record<string, unknown>).output !== null
      ) {
        const rawOutput = (data as Record<string, unknown>).output;
        reply =
          typeof rawOutput === 'string'
            ? rawOutput
            : JSON.stringify(rawOutput, null, 2);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: createId(),
            role: 'error',
            content: 'Response JSON did not include an "output" field.',
            timestamp: new Date(),
            errorMeta: {
              label: 'Unexpected response',
              retryInput: text,
            },
          },
        ]);
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: createId(),
          role: 'assistant',
          content: reply,
          timestamp: new Date(),
        },
      ]);
    } catch (error) {
      const message =
        error instanceof Error && error.message
          ? error.message
          : 'Unable to reach the helpdesk server.';

      setMessages((prev) => [
        ...prev,
        {
          id: createId(),
          role: 'error',
          content: message,
          timestamp: new Date(),
          errorMeta: {
            label: 'Connection error',
            retryInput: text,
          },
        },
      ]);
    } finally {
      setIsLoading(false);
      window.setTimeout(() => {
        textareaRef.current?.focus();
      }, 0);
    }
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void sendMessage(input);
    }
  };

  const handleClear = () => {
    setMessages([]);
    setInput('');
    textareaRef.current?.focus();
  };

  const handleRetry = (text: string) => {
    void sendMessage(text, false);
  };

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleDownloadChat = () => {
    if (messages.length === 0) return;
    const content = buildTranscript(messages, sessionId);
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const dateStamp = new Date().toISOString().slice(0, 10);

    const link = document.createElement('a');
    link.href = url;
    link.download = `campushelp-chat-${dateStamp}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 100);
  };

  const isEmpty = messages.length === 0;

  return (
    <div className="campus-backdrop flex h-dvh w-full overflow-hidden text-[#0f2a20] dark:text-[#f2efe8]">
      {/* Quick Tools Sidebar (desktop fixed rail, mobile slide-over) */}
      <QuickToolsSidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        onSendPrompt={(prompt) => void sendMessage(prompt)}
        isLoading={isLoading}
        hasMessages={!isEmpty}
        onClearChat={handleClear}
      />

      {/* Main Chat Column */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Header */}
        <header className="shrink-0 border-b border-[#d4dfd7] bg-[#fbfaf6]/90 backdrop-blur-md dark:border-[#1e4233]/90 dark:bg-[#081711]/90">
          <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-3 sm:px-6 sm:py-3.5">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#c98515]/40 bg-[#ffffff] text-[#b3740e] dark:border-[#e0a334]/35 dark:bg-[#0e261c] dark:text-[#e0a334]">
                <CampusEmblem className="h-6 w-6" />
              </div>
              <div className="min-w-0">
                <h1 className="truncate font-display text-[19px] font-semibold leading-tight tracking-tight text-[#0f2a20] dark:text-[#faf8f2] sm:text-[22px]">
                  CampusHelp Agent
                </h1>
                <p className="truncate text-[12px] font-medium text-[#9a6209] dark:text-[#e8be6a] sm:text-[13px]">
                  AI Agent with MCP and RAG
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => setIsSidebarOpen(true)}
                className="inline-flex h-[38px] shrink-0 items-center justify-center gap-1.5 rounded-lg border border-[#c8d5cc] bg-[#ffffff] px-2.5 text-[13px] font-medium text-[#1b3a2e] transition-colors hover:border-[#b8770f]/60 hover:text-[#0f2a20] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c98515] whitespace-nowrap lg:hidden dark:border-[#1e4233] dark:bg-[#0e261c] dark:text-[#d5e2da] dark:hover:border-[#e0a334]/45 dark:hover:text-[#faf8f2] dark:focus-visible:ring-[#e0a334] sm:px-3"
                aria-label="Open quick tools"
                title="Quick tools"
              >
                <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">Tools</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadChat}
                disabled={isEmpty}
                className="inline-flex h-[38px] shrink-0 items-center justify-center gap-1.5 rounded-lg border border-[#c8d5cc] bg-[#ffffff] px-2.5 text-[13px] font-medium text-[#1b3a2e] transition-colors hover:border-[#b8770f]/60 hover:text-[#0f2a20] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c98515] disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap dark:border-[#1e4233] dark:bg-[#0e261c] dark:text-[#d5e2da] dark:hover:border-[#e0a334]/45 dark:hover:text-[#faf8f2] dark:focus-visible:ring-[#e0a334] sm:px-3"
                aria-label="Download chat"
                title={isEmpty ? 'Start a chat to download' : 'Download chat'}
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">Download chat</span>
              </button>

              <button
                type="button"
                onClick={handleToggleTheme}
                className="inline-flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-lg border border-[#c8d5cc] bg-[#ffffff] text-[#1b3a2e] transition-colors hover:border-[#b8770f]/60 hover:text-[#9a6209] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c98515] dark:border-[#1e4233] dark:bg-[#0e261c] dark:text-[#d5e2da] dark:hover:border-[#e0a334]/45 dark:hover:text-[#f5cc78] dark:focus-visible:ring-[#e0a334]"
                aria-label={
                  theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
                }
                title={
                  theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
                }
              >
                {theme === 'dark' ? (
                  <Sun className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Moon className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
        </header>

        {/* Scrollable Chat Region */}
        <main className="chat-scroll flex-1 overflow-y-auto">
          <div className="mx-auto flex min-h-full w-full max-w-4xl flex-col px-4 py-6 sm:px-6 sm:py-8">
            {isEmpty ? (
              <section className="my-auto flex flex-col items-start py-4 sm:py-8">
                <p className="text-[13px] font-medium text-[#9a6209] dark:text-[#e0a334]">
                  University Helpdesk
                </p>
                <h2 className="mt-2 max-w-xl font-display text-3xl font-medium leading-[1.15] tracking-tight text-[#0f2a20] dark:text-[#faf8f2] sm:text-4xl [text-wrap:balance]">
                  Answers on library rules, attendance, and scholarships.
                </h2>
                <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-[#425f51] dark:text-[#a8bdb1]">
                  Ask a question below, use a Quick Tool form, or pick a common student inquiry.
                </p>

                <div className="mt-8 grid w-full grid-cols-1 gap-3 sm:grid-cols-3">
                  {EXAMPLE_QUESTIONS.map((question) => (
                    <button
                      key={question}
                      type="button"
                      onClick={() => void sendMessage(question)}
                      disabled={isLoading}
                      className="group flex min-h-[84px] flex-col justify-between gap-3 rounded-xl border border-[#d4dfd7] bg-[#ffffff]/90 p-4 text-left shadow-xs transition-all duration-150 hover:border-[#c98515]/70 hover:bg-[#fbfaf6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c98515] disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#1e4233] dark:bg-[#0c2119]/90 dark:shadow-none dark:hover:border-[#e0a334]/60 dark:hover:bg-[#112b20] dark:focus-visible:ring-[#e0a334]"
                    >
                      <span className="text-[14px] font-medium leading-snug text-[#0f2a20] group-hover:text-[#081711] dark:text-[#f2efe8] dark:group-hover:text-[#faf8f2]">
                        {question}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[12px] font-medium text-[#9a6209] dark:text-[#e0a334]">
                        Ask this
                        <ArrowUpRight
                          className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                          aria-hidden="true"
                        />
                      </span>
                    </button>
                  ))}
                </div>
              </section>
            ) : (
              <div
                className="flex flex-col gap-5 pb-4"
                role="log"
                aria-live="polite"
                aria-label="Chat conversation"
              >
                {messages.map((message) => (
                  <ChatMessageBubble
                    key={message.id}
                    message={message}
                    onRetry={handleRetry}
                    disabledRetry={isLoading}
                  />
                ))}
                {isLoading && <TypingIndicator />}
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </main>

        {/* Input Composer */}
        <footer className="shrink-0 border-t border-[#d4dfd7] bg-[#fbfaf6]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md dark:border-[#1e4233]/90 dark:bg-[#081711]/95">
          <div className="mx-auto max-w-4xl px-4 py-3 sm:px-6 sm:py-4">
            <form
              onSubmit={handleSubmit}
              className="flex items-end gap-2.5 rounded-2xl border border-[#c8d5cc] bg-[#ffffff] p-2 transition-colors focus-within:border-[#b8770f] focus-within:ring-1 focus-within:ring-[#b8770f]/35 dark:border-[#234d3b] dark:bg-[#0c2119] dark:focus-within:border-[#e0a334]/75 dark:focus-within:ring-[#e0a334]/35"
            >
              <label htmlFor="chat-input" className="sr-only">
                Type your university helpdesk question
              </label>
              <textarea
                id="chat-input"
                ref={textareaRef}
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={isLoading}
                placeholder="Ask about fines, exams, or scholarships…"
                className="max-h-36 min-h-[44px] flex-1 resize-none bg-transparent px-3 py-2.5 text-[15px] leading-relaxed text-[#0f2a20] placeholder:text-[#637c6f] focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 dark:text-[#f2efe8] dark:placeholder:text-[#7c9788]"
              />
              <button
                type="submit"
                disabled={isLoading || !input.trim()}
                className="inline-flex h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl bg-[#e0a334] px-4 text-[14px] font-semibold text-[#081711] transition-colors duration-150 hover:bg-[#edb44a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c98515] focus-visible:ring-offset-2 focus-visible:ring-offset-[#ffffff] disabled:cursor-not-allowed disabled:bg-[#dce4de] disabled:text-[#667d70] whitespace-nowrap sm:px-5 dark:focus-visible:ring-[#f5cc78] dark:focus-visible:ring-offset-[#0c2119] dark:disabled:bg-[#1e4233] dark:disabled:text-[#7c9788]"
                aria-label="Send message"
              >
                <span>Send</span>
                <SendHorizontal className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>
            <p className="mt-2 hidden text-center text-[12px] text-[#567063] dark:text-[#7c9788] sm:block">
              Press Enter to send · Shift+Enter for a new line
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}

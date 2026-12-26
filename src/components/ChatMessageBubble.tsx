import { AlertCircle, Check, Copy, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import type { ChatMessage } from '../types';
import { CampusEmblem } from './CampusEmblem';
import { MessageContent } from './MessageContent';

interface ChatMessageBubbleProps {
  message: ChatMessage;
  onRetry?: (text: string) => void;
  disabledRetry?: boolean;
}

function formatTime(date: Date): string {
  return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

export function ChatMessageBubble({
  message,
  onRetry,
  disabledRetry = false,
}: ChatMessageBubbleProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  if (message.role === 'user') {
    return (
      <div className="flex flex-col items-end animate-msg-enter">
        <div className="max-w-[85%] rounded-2xl rounded-br-sm border border-[#123527] bg-[#123527] px-4 py-3 text-[15px] leading-[1.6] text-[#faf8f2] whitespace-pre-wrap break-words shadow-sm dark:border-[#e0a334]/25 dark:bg-[#173a2c] dark:text-[#f7f5f0] sm:max-w-[75%]">
          {message.content}
        </div>
        <span className="mt-1.5 px-1 text-[12px] text-[#4b6659] dark:text-[#8ea699] tabular-nums">
          You · {formatTime(message.timestamp)}
        </span>
      </div>
    );
  }

  if (message.role === 'error') {
    return (
      <div className="flex items-start gap-3 animate-msg-enter" role="alert">
        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-red-300 bg-red-50 text-red-700 dark:border-red-400/30 dark:bg-red-950/60 dark:text-red-300">
          <AlertCircle className="h-4 w-4" aria-hidden="true" />
        </div>
        <div className="flex max-w-[88%] flex-col items-start sm:max-w-[78%]">
          <div className="w-full rounded-2xl rounded-tl-sm border border-red-300 bg-[#fdf2f1] px-4 py-3 text-[#6c1e18] dark:border-red-400/30 dark:bg-[#231413] dark:text-[#f6dedb]">
            <p className="text-[13px] font-semibold text-red-800 dark:text-red-200">
              {message.errorMeta?.label || 'Request failed'}
            </p>
            <p className="mt-1 font-mono text-[13px] leading-relaxed text-red-900/90 break-words dark:text-red-100/90">
              {message.content}
            </p>
            {message.errorMeta?.retryInput && onRetry && (
              <button
                type="button"
                onClick={() => onRetry(message.errorMeta!.retryInput!)}
                disabled={disabledRetry}
                className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-[#c98515]/50 bg-[#e0a334]/15 px-3 py-1.5 text-[12px] font-medium text-[#7a4f06] transition-colors hover:bg-[#e0a334]/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c98515] disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap dark:border-[#e0a334]/40 dark:bg-[#e0a334]/12 dark:text-[#f5cc78] dark:hover:bg-[#e0a334]/22 dark:focus-visible:ring-[#e0a334]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Retry message
              </button>
            )}
          </div>
          <span className="mt-1.5 px-1 text-[12px] text-[#4b6659] dark:text-[#8ea699] tabular-nums">
            {formatTime(message.timestamp)}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="group flex items-start gap-3 animate-msg-enter">
      <div
        className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#c98515]/40 bg-[#fbfaf6] text-[#b3740e] dark:border-[#e0a334]/30 dark:bg-[#0d241b] dark:text-[#e0a334]"
        aria-hidden="true"
      >
        <CampusEmblem className="h-[18px] w-[18px]" />
      </div>
      <div className="flex max-w-[88%] flex-col items-start sm:max-w-[80%]">
        <div className="rounded-2xl rounded-tl-sm border border-[#d4dfd7] bg-[#ffffff] px-4 py-3 shadow-sm dark:border-[#1e4233] dark:bg-[#0e261c]">
          <MessageContent content={message.content} />
        </div>
        <div className="mt-1.5 flex items-center gap-2.5 px-1 text-[12px] text-[#4b6659] dark:text-[#8ea699] tabular-nums">
          <span>CampusHelp Agent · {formatTime(message.timestamp)}</span>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 rounded px-1 py-0.5 text-[#4b6659] transition-colors hover:text-[#9a6209] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#c98515] dark:text-[#8ea699] dark:hover:text-[#f5cc78] dark:focus-visible:ring-[#e0a334]"
            aria-label={copied ? 'Reply copied' : 'Copy reply'}
          >
            {copied ? (
              <>
                <Check
                  className="h-3 w-3 text-[#b3740e] dark:text-[#e0a334]"
                  aria-hidden="true"
                />
                <span className="text-[#8a5808] dark:text-[#f5cc78]">Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" aria-hidden="true" />
                <span className="hidden sm:inline">Copy</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

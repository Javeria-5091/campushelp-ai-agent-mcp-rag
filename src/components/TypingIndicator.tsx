import { CampusEmblem } from './CampusEmblem';

export function TypingIndicator() {
  return (
    <div
      className="flex items-start gap-3 animate-msg-enter"
      role="status"
      aria-live="polite"
    >
      <div
        className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#c98515]/40 bg-[#fbfaf6] text-[#b3740e] dark:border-[#e0a334]/30 dark:bg-[#0d241b] dark:text-[#e0a334]"
        aria-hidden="true"
      >
        <CampusEmblem className="h-[18px] w-[18px]" />
      </div>
      <div className="flex flex-col items-start">
        <div className="flex items-center gap-1.5 rounded-2xl rounded-tl-sm border border-[#d4dfd7] bg-[#ffffff] px-4 py-3.5 shadow-sm dark:border-[#1e4233] dark:bg-[#0e261c] dark:shadow-none">
          <span className="typing-dot h-2 w-2 rounded-full bg-[#b8770f] dark:bg-[#e0a334]" />
          <span className="typing-dot h-2 w-2 rounded-full bg-[#b8770f] dark:bg-[#e0a334]" />
          <span className="typing-dot h-2 w-2 rounded-full bg-[#b8770f] dark:bg-[#e0a334]" />
          <span className="sr-only">CampusHelp Agent is typing…</span>
        </div>
        <span className="mt-1.5 px-1 text-[12px] text-[#4b6659] dark:text-[#8ea699]">
          CampusHelp Agent is typing…
        </span>
      </div>
    </div>
  );
}

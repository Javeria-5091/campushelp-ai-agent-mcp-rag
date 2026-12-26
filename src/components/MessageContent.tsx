import type { ReactNode } from 'react';

interface MessageContentProps {
  content: string;
}

const INLINE_PATTERN =
  /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|https?:\/\/[^\s)<>]+)/g;

function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const parts = text.split(INLINE_PATTERN);
  return parts.map((part, idx) => {
    const key = `${keyPrefix}-${idx}`;
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong
          key={key}
          className="font-semibold text-[#0b2018] dark:text-[#faf8f2]"
        >
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={key} className="italic text-[#1d3d30] dark:text-[#e6e2d8]">
          {part.slice(1, -1)}
        </em>
      );
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={key}
          className="rounded bg-[#e8ede9] px-1.5 py-0.5 font-mono text-[0.875em] text-[#8a5808] dark:bg-[#07140f] dark:text-[#f5cc78]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (/^https?:\/\//.test(part)) {
      return (
        <a
          key={key}
          href={part}
          target="_blank"
          rel="noopener noreferrer"
          className="underline decoration-[#b8770f]/60 underline-offset-2 text-[#9a6209] hover:text-[#704604] dark:decoration-[#e0a334]/60 dark:text-[#f5cc78] dark:hover:text-[#fde68a] transition-colors break-all"
        >
          {part}
        </a>
      );
    }
    return <span key={key}>{part}</span>;
  });
}

function renderTextBlocks(block: string, blockIdx: number): ReactNode {
  const lines = block.split('\n');
  const elements: ReactNode[] = [];
  let listItems: { type: 'ul' | 'ol'; items: string[] } | null = null;

  const flushList = (keySuffix: string) => {
    if (!listItems) return;
    if (listItems.type === 'ul') {
      elements.push(
        <ul
          key={`ul-${blockIdx}-${keySuffix}`}
          className="my-2 list-disc space-y-1 pl-5 marker:text-[#b8770f] dark:marker:text-[#e0a334]"
        >
          {listItems.items.map((item, i) => (
            <li key={i} className="leading-relaxed">
              {renderInline(item, `ul-${blockIdx}-${keySuffix}-${i}`)}
            </li>
          ))}
        </ul>
      );
    } else {
      elements.push(
        <ol
          key={`ol-${blockIdx}-${keySuffix}`}
          className="my-2 list-decimal space-y-1 pl-5 marker:font-medium marker:text-[#b8770f] dark:marker:text-[#e0a334] tabular-nums"
        >
          {listItems.items.map((item, i) => (
            <li key={i} className="leading-relaxed">
              {renderInline(item, `ol-${blockIdx}-${keySuffix}-${i}`)}
            </li>
          ))}
        </ol>
      );
    }
    listItems = null;
  };

  lines.forEach((line, lineIdx) => {
    const trimmed = line.trim();

    if (!trimmed) {
      flushList(`gap-${lineIdx}`);
      return;
    }

    const bulletMatch = trimmed.match(/^[-•*]\s+(.*)$/);
    const orderedMatch = trimmed.match(/^\d+[.)]\s+(.*)$/);

    if (bulletMatch) {
      if (listItems && listItems.type !== 'ul') {
        flushList(`sw-${lineIdx}`);
      }
      if (!listItems) listItems = { type: 'ul', items: [] };
      listItems.items.push(bulletMatch[1]);
      return;
    }

    if (orderedMatch) {
      if (listItems && listItems.type !== 'ol') {
        flushList(`sw-${lineIdx}`);
      }
      if (!listItems) listItems = { type: 'ol', items: [] };
      listItems.items.push(orderedMatch[1]);
      return;
    }

    flushList(`p-${lineIdx}`);
    const headingMatch = trimmed.match(/^#{1,3}\s+(.*)$/);
    if (headingMatch) {
      elements.push(
        <p
          key={`h-${blockIdx}-${lineIdx}`}
          className="mt-3 mb-1 font-semibold text-[#0b2018] first:mt-0 dark:text-[#faf8f2]"
        >
          {renderInline(headingMatch[1], `h-${blockIdx}-${lineIdx}`)}
        </p>
      );
      return;
    }

    elements.push(
      <p
        key={`p-${blockIdx}-${lineIdx}`}
        className="mb-2 leading-[1.65] last:mb-0 whitespace-pre-wrap break-words"
      >
        {renderInline(line, `p-${blockIdx}-${lineIdx}`)}
      </p>
    );
  });

  flushList('end');
  return elements;
}

export function MessageContent({ content }: MessageContentProps) {
  const segments = content.split(/(```[\s\S]*?```)/g);

  return (
    <div className="text-[15px] text-[#17362a] dark:text-[#ebe8e0]">
      {segments.map((segment, idx) => {
        if (segment.startsWith('```') && segment.endsWith('```')) {
          const inner = segment.slice(3, -3).replace(/^[a-zA-Z0-9_-]+\n/, '');
          return (
            <pre
              key={`code-${idx}`}
              className="my-2.5 overflow-x-auto rounded-lg border border-[#d0dbd3] bg-[#f1f4f0] p-3 font-mono text-[13px] leading-relaxed text-[#7c4f06] dark:border-[#1e4233] dark:bg-[#06120d] dark:text-[#f5cc78]"
            >
              <code>{inner.trimEnd()}</code>
            </pre>
          );
        }
        return <div key={`txt-${idx}`}>{renderTextBlocks(segment, idx)}</div>;
      })}
    </div>
  );
}

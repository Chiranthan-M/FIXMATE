import React from 'react';

/**
 * Renders inline markdown tokens (`**bold**`, `*italic*`, `` `code` ``)
 * without leaving raw asterisks or broken escape artifacts.
 */
export function renderInlineAIMarkdown(text: string, strongClass = 'font-bold'): React.ReactNode[] {
  const tokenRegex = /(\*\*[^*]+\*\*|\*[^*\n]+\*|`[^`]+`)/g;
  return text
    .split(tokenRegex)
    .filter(Boolean)
    .map((part, index) => {
      if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
        return (
          <strong key={index} className={strongClass}>
            {part.slice(2, -2)}
          </strong>
        );
      }
      if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
        return (
          <em key={index} className="italic opacity-90">
            {part.slice(1, -1)}
          </em>
        );
      }
      if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
        return (
          <code
            key={index}
            className="rounded bg-studio-surfaceSecondary px-1 py-0.5 font-mono text-[0.9em]"
          >
            {part.slice(1, -1)}
          </code>
        );
      }
      return <React.Fragment key={index}>{part}</React.Fragment>;
    });
}

interface FormattedAIMarkdownProps {
  text: string;
  compact?: boolean;
}

/**
 * Shared block markdown renderer for all FixMate AI assistants
 * (`AIAssistantView`, `RepairAIChatPanel`, and `StudioChatPanel`).
 */
export const FormattedAIMarkdown: React.FC<FormattedAIMarkdownProps> = ({
  text,
  compact = false,
}) => {
  const strongClass = compact ? 'font-semibold text-studio-text' : 'font-bold text-studio-text';

  return (
    <div className={compact ? 'space-y-1' : 'space-y-1.5'}>
      {text.split('\n').map((line, index) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={index} className={compact ? 'h-1.5' : 'h-1'} />;

        if (/^[-*_]{3,}$/.test(trimmed)) {
          return <hr key={index} className="border-t border-studio-border/80 my-2" />;
        }

        if (trimmed.startsWith('### ')) {
          return (
            <h4
              key={index}
              className={
                compact
                  ? 'text-[11px] font-bold text-studio-text pt-1'
                  : 'text-sm font-bold text-studio-text pt-1'
              }
            >
              {renderInlineAIMarkdown(trimmed.slice(4), strongClass)}
            </h4>
          );
        }

        if (trimmed.startsWith('## ')) {
          return (
            <h3
              key={index}
              className={
                compact
                  ? 'text-xs font-bold text-studio-text pt-1'
                  : 'text-base font-bold text-studio-text pt-1'
              }
            >
              {renderInlineAIMarkdown(trimmed.slice(3), strongClass)}
            </h3>
          );
        }

        if (trimmed.startsWith('# ')) {
          return (
            <h3
              key={index}
              className={
                compact
                  ? 'text-sm font-bold text-studio-text pt-1'
                  : 'text-base font-bold text-studio-text pt-1'
              }
            >
              {renderInlineAIMarkdown(trimmed.slice(2), strongClass)}
            </h3>
          );
        }

        const bulletMatch = trimmed.match(/^(?:\u2022|-|\*|\u00e2\u20ac\u00a2)\s+(.*)$/);
        if (bulletMatch) {
          return (
            <div key={index} className="flex items-start gap-2">
              <span className="text-studio-accent shrink-0 select-none" aria-hidden="true">
                {'\u2022'}
              </span>
              <span className="min-w-0 flex-1">
                {renderInlineAIMarkdown(bulletMatch[1], strongClass)}
              </span>
            </div>
          );
        }

        const numbered = trimmed.match(/^(\d+)\.\s+(.*)$/);
        if (numbered) {
          return (
            <div key={index} className="flex items-start gap-2">
              <span className="font-mono font-bold text-studio-accent shrink-0">
                {numbered[1]}.
              </span>
              <span className="min-w-0 flex-1">
                {renderInlineAIMarkdown(numbered[2], strongClass)}
              </span>
            </div>
          );
        }

        return (
          <p key={index} className="min-w-0">
            {renderInlineAIMarkdown(trimmed, strongClass)}
          </p>
        );
      })}
    </div>
  );
};

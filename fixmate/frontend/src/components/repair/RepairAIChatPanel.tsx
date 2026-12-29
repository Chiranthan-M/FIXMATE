import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Sparkles, Send, X, Bot, User, Wrench, AlertTriangle, Loader2 } from 'lucide-react';
import { apiService } from '../../services/api';

export interface RepairAIContext {
  deviceName?: string;
  guideTitle?: string;
  stepTitle?: string;
  stepInstructions?: string;
  componentName?: string;
  componentKey?: string;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  streaming?: boolean;
}

interface Props {
  open: boolean;
  onClose: () => void;
  deviceId: string;
  context?: RepairAIContext;
}

function renderInline(text: string) {
  return text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).filter(Boolean).map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={index} className="font-bold">{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return <code key={index} className="rounded bg-studio-surfaceSecondary px-1 py-0.5 font-mono text-[0.9em]">{part.slice(1, -1)}</code>;
    }
    return <React.Fragment key={index}>{part}</React.Fragment>;
  });
}

const FormattedMessage: React.FC<{ text: string }> = ({ text }) => (
  <div className="space-y-1.5">
    {text.split('\n').map((line, index) => {
      const trimmed = line.trim();
      if (!trimmed) return <div key={index} className="h-1" />;
      if (trimmed.startsWith('### ')) {
        return <h4 key={index} className="text-xs font-bold text-studio-text mt-2">{renderInline(trimmed.slice(4))}</h4>;
      }
      if (trimmed.startsWith('## ')) {
        return <h3 key={index} className="text-sm font-bold text-studio-text mt-2">{renderInline(trimmed.slice(3))}</h3>;
      }
      if (trimmed.startsWith('# ')) {
        return <h3 key={index} className="text-sm font-bold text-studio-text mt-2">{renderInline(trimmed.slice(2))}</h3>;
      }
      if (trimmed.startsWith('• ') || trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
        return (
          <div key={index} className="flex gap-1.5">
            <span className="text-studio-accent shrink-0">•</span>
            <span>{renderInline(trimmed.slice(2))}</span>
          </div>
        );
      }
      const numbered = trimmed.match(/^(\d+)\.\s+(.*)$/);
      if (numbered) {
        return (
          <div key={index} className="flex gap-1.5">
            <span className="font-mono font-bold text-studio-accent shrink-0">{numbered[1]}.</span>
            <span>{renderInline(numbered[2])}</span>
          </div>
        );
      }
      return <p key={index}>{renderInline(trimmed)}</p>;
    })}
  </div>
);

const uniqueId = () => `msg_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

export const RepairAIChatPanel: React.FC<Props> = ({ open, onClose, deviceId, context }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const contextBlock = useMemo(() => {
    if (!context) return '';
    return [
      context.deviceName ? `Device: ${context.deviceName}` : '',
      context.guideTitle ? `Guide: ${context.guideTitle}` : '',
      context.componentName ? `Component being repaired: ${context.componentName}` : '',
      context.stepTitle ? `Current step: ${context.stepTitle}` : '',
      context.stepInstructions ? `Step instructions: ${context.stepInstructions}` : ''
    ]
      .filter(Boolean)
      .join('\n');
  }, [context]);

  const welcomeText = useMemo(() => {
    const scope = [
      context?.deviceName ? `**${context.deviceName}**` : 'this repair',
      context?.componentName ? ` — ${context.componentName}` : '',
      context?.stepTitle ? `\n\nCurrent step: *${context.stepTitle}*` : ''
    ].join('');

    return `I'm **FixMate AI**, monitoring ${scope}.\n\nAsk me anything while you work — I can explain the current step, call out hazards, identify a part, or tell you what to check before reassembly.`;
  }, [context]);

  useEffect(() => {
    if (!open) return;
    setMessages((previous) =>
      previous.length === 0 ? [{ id: 'welcome', role: 'assistant', text: welcomeText }] : previous
    );
  }, [open, welcomeText]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isStreaming]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (open) window.setTimeout(() => inputRef.current?.focus(), 120);
  }, [open]);

  if (!open) return null;

  const suggestions = context?.stepTitle
    ? ['Explain this step simply', 'What can go wrong here?', 'How do I test it before reassembly?', 'Which tools do I need?']
    : context?.componentName
      ? ['How do I know this part is faulty?', 'What tools do I need for this?', 'Where can I buy this component?', 'Show me the safest removal order']
      : ['What should I check first?', 'Which guide should I follow?', 'What tools do I need?', 'How do I avoid damaging the device?'];

  const send = async (raw?: string) => {
    const text = (raw ?? input).trim();
    if (!text || isStreaming) return;

    const history = messages
      .filter((message) => !message.streaming && message.id !== 'welcome' && message.text.trim())
      .slice(-8)
      .map((message) => ({ role: message.role, content: message.text }));

    const userMessage: ChatMessage = { id: uniqueId(), role: 'user', text };
    const assistantId = uniqueId();

    setMessages((previous) => [
      ...previous,
      userMessage,
      { id: assistantId, role: 'assistant', text: '', streaming: true }
    ]);
    setInput('');
    setIsStreaming(true);

    const apiQuery = contextBlock ? `${text}\n\n[Repair session context]\n${contextBlock}` : text;
    let accumulated = '';

    try {
      await apiService.streamAIChat(
        {
          device_id: deviceId,
          query: apiQuery,
          component_key: context?.componentKey,
          history: history.length ? history : undefined
        },
        {
          onDelta: (delta) => {
            accumulated += delta;
            setMessages((previous) =>
              previous.map((message) =>
                message.id === assistantId ? { ...message, text: accumulated } : message
              )
            );
          }
        }
      );

      if (!accumulated.trim()) {
        throw new Error('Empty assistant response');
      }

      setMessages((previous) =>
        previous.map((message) =>
          message.id === assistantId ? { ...message, streaming: false } : message
        )
      );
    } catch (error) {
      console.warn('[RepairAI] chat failed:', error);
      setMessages((previous) =>
        previous.map((message) =>
          message.id === assistantId
            ? {
                ...message,
                streaming: false,
                text:
                  accumulated.trim() ||
                  "I couldn't reach the repair assistant just now.\n\n• Check that the FixMate API is running on port 8000\n• Confirm the AI provider key is configured\n• Try the question again\n\nIn the meantime, the verified guide steps and the Sourcing console below the step contain the procedure and parts list."
              }
            : message
        )
      );
    } finally {
      setIsStreaming(false);
    }
  };

  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-studio-dark/25 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        className="fixed inset-y-0 right-0 z-50 flex w-full max-w-[420px] flex-col bg-studio-panel border-l border-studio-border shadow-2xl"
        role="dialog"
        aria-label="FixMate AI repair assistant"
      >
        <header className="h-16 shrink-0 px-4 flex items-center justify-between border-b border-studio-border bg-studio-surface/70">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-studio-accent/10 border border-studio-accent/30 text-studio-accent flex items-center justify-center shrink-0">
              <Sparkles className="w-4.5 h-4.5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h3 className="text-sm font-bold text-studio-text leading-none">FixMate AI</h3>
                <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded bg-studio-success/10 border border-studio-success/30 text-studio-success">
                  Repair copilot
                </span>
              </div>
              <p className="text-[10px] font-mono text-studio-muted truncate mt-1">
                {[context?.deviceName, context?.componentName].filter(Boolean).join(' · ') || 'Live repair session'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="Close AI assistant"
            className="p-2 rounded-lg border border-studio-border bg-studio-card hover:bg-studio-surfaceSecondary text-studio-muted hover:text-studio-text transition-colors shrink-0 fm-variant-icon"
          >
            <X className="w-4 h-4" />
          </button>
        </header>

        {context?.stepTitle && (
          <div className="px-4 py-2 border-b border-studio-border bg-studio-accent/5 flex items-start gap-2 shrink-0">
            <Wrench className="w-3.5 h-3.5 text-studio-accent shrink-0 mt-0.5" />
            <span className="text-[10px] font-mono text-studio-muted leading-snug">
              Context locked to <strong className="text-studio-text">{context.stepTitle}</strong>
            </span>
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex gap-2 ${message.role === 'user' ? 'flex-row-reverse' : ''}`}
            >
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 border ${
                  message.role === 'user'
                    ? 'bg-studio-accent text-white border-studio-accent'
                    : 'bg-studio-accent/10 text-studio-accent border-studio-accent/30'
                }`}
              >
                {message.role === 'user' ? <User className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5" />}
              </div>

              <div
                className={`rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed max-w-[85%] ${
                  message.role === 'user'
                    ? 'bg-studio-accent text-white rounded-tr-sm'
                    : 'bg-studio-card border border-studio-border text-studio-text rounded-tl-sm'
                }`}
              >
                {message.role === 'user' ? (
                  <p className="whitespace-pre-wrap">{message.text}</p>
                ) : message.text ? (
                  <FormattedMessage text={message.text} />
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-studio-muted font-mono text-[11px]">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Reading the repair data...
                  </span>
                )}
                {message.streaming && message.text && (
                  <span className="inline-block w-1.5 h-3.5 ml-0.5 align-middle bg-studio-accent animate-pulse" />
                )}
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {messages.length <= 1 && (
          <div className="px-4 pb-2 flex flex-wrap gap-1.5 shrink-0">
            {suggestions.map((suggestion) => (
              <button
                key={suggestion}
                onClick={() => send(suggestion)}
                className="text-[10px] font-medium px-2.5 py-1.5 rounded-full bg-studio-card border border-studio-border text-studio-muted hover:text-studio-accent hover:border-studio-accent/40 transition-colors fm-variant-secondary"
              >
                {suggestion}
              </button>
            ))}
          </div>
        )}

        <div className="p-3 border-t border-studio-border bg-studio-surface/50 shrink-0">
          <div className="flex items-end gap-2">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !event.shiftKey) {
                  event.preventDefault();
                  send();
                }
              }}
              rows={2}
              placeholder="Ask about this step, part or tool..."
              aria-label="Ask the repair assistant"
              className="flex-1 resize-none rounded-xl bg-studio-card border border-studio-border px-3 py-2 text-xs text-studio-text placeholder:text-studio-muted focus:outline-none focus:border-studio-accent transition-colors"
            />
            <button
              onClick={() => send()}
              disabled={!input.trim() || isStreaming}
              aria-label="Send message"
              className="h-9 w-9 rounded-xl bg-studio-accent text-white flex items-center justify-center disabled:opacity-40 disabled:pointer-events-none hover:opacity-90 transition-opacity shrink-0 fm-variant-primary"
            >
              {isStreaming ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            </button>
          </div>
          <p className="text-[9px] font-mono text-studio-muted mt-1.5 flex items-center gap-1">
            <AlertTriangle className="w-2.5 h-2.5" />
            Verify AI guidance against the verified guide before touching hardware.
          </p>
        </div>
      </aside>
    </>
  );
};

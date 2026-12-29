import React, { useState, useRef, useEffect } from 'react';
import {
  Sparkles,
  Send,
  Camera,
  Bot,
  User,
  RefreshCw,
  Copy,
  Check,
  Plus,
  MessageSquare,
  Trash2,
  ChevronRight,
  ShieldCheck,
  AlertTriangle,
  ArrowRight,
  Cpu,
  Layers,
  Wrench,
  X,
  Square
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { apiService } from '../../services/api';
import { FixMatePip } from '../studio3d/FixMatePip';
import { FormattedAIMarkdown } from './FormattedAIMarkdown';

interface Message {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
  image?: string;
  deviceId?: string;
  componentIds?: string[];
  suggestedGuideId?: string;
  isStreaming?: boolean;
}

interface Props {
  onNavigateTo3D?: (deviceId: string, componentKey: string) => void;
  onNavigateToGuide?: (deviceId: string, guideId: string) => void;
}

const WELCOME_MESSAGE: Message = {
  id: 'welcome',
  sender: 'ai',
  text: `Hi — I'm **FixMate AI**, one assistant for the entire device catalogue.\n\nAsk me about any brand or model, compare generations, explain a symptom, or ask which repair path is realistic. Name the device in your question (for example **iPhone 15**, **Galaxy S24 Ultra** or **Pixel 9 Pro**) and I'll detect it automatically.\n\nI only reference parts, guides and 3D records that actually exist in FixMate's verified catalogue — if a model has no teardown or guide, I'll say so.`,
  timestamp: 'Now'
};

export const AIAssistantView: React.FC<Props> = ({
  onNavigateTo3D,
  onNavigateToGuide
}) => {
  const [inputQuery, setInputQuery] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [attachedImage, setAttachedImage] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Per-thread conversation state so switching/starting threads isolates history
  const [threads, setThreads] = useState([
    { id: '1', title: 'New conversation', date: 'Just now' }
  ]);
  const [activeThreadId, setActiveThreadId] = useState('1');
  const [threadMessages, setThreadMessages] = useState<Record<string, Message[]>>({
    '1': [WELCOME_MESSAGE]
  });

  const messages = threadMessages[activeThreadId] || [WELCOME_MESSAGE];
  const updateActiveMessages = (updater: (prev: Message[]) => Message[], threadId = activeThreadId) => {
    setThreadMessages((prevMap) => ({
      ...prevMap,
      [threadId]: updater(prevMap[threadId] || [WELCOME_MESSAGE])
    }));
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isGenerating]);

  const handleSend = async (queryText?: string) => {
    if (isGenerating) return;
    const textToSend = queryText || inputQuery;
    if (!textToSend.trim() && !attachedImage) return;

    const conversationHistory = messages
      .filter((message) => message.id !== 'welcome' && message.text.trim() && !message.isStreaming)
      .slice(-8)
      .map((message) => ({
        role: message.sender === 'user' ? 'user' as const : 'assistant' as const,
        content: message.text
      }));

    const targetThreadId = activeThreadId;
    const userMessage: Message = {
      id: `msg_${Date.now()}`,
      sender: 'user',
      text: textToSend,
      image: attachedImage || undefined,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    updateActiveMessages((prev) => [...prev, userMessage], targetThreadId);
    setThreads((prev) => prev.map((t) => (
      t.id === targetThreadId && t.title === 'New conversation'
        ? { ...t, title: textToSend.slice(0, 36) + (textToSend.length > 36 ? '...' : '') }
        : t
    )));
    setInputQuery('');
    const curImg = attachedImage;
    setAttachedImage(null);
    setIsGenerating(true);

    const aiMessageId = `msg_${Date.now() + 1}`;
    let accumulated = '';
    updateActiveMessages((prev) => [
      ...prev,
      {
        id: aiMessageId,
        sender: 'ai',
        text: '',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isStreaming: true
      }
    ], targetThreadId);

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const metadata = await apiService.streamAIChat(
        {
          query: textToSend,
          history: conversationHistory.length ? conversationHistory : undefined,
          images: curImg ? [curImg] : undefined
        },
        {
          onDelta: (delta) => {
            accumulated += delta;
            updateActiveMessages((prev) => prev.map((message) => (
              message.id === aiMessageId ? { ...message, text: accumulated } : message
            )), targetThreadId);
          },
          signal: controller.signal
        }
      );

      if (!accumulated.trim()) {
        throw new Error('The assistant returned an empty response');
      }

      updateActiveMessages((prev) => prev.map((message) => (
        message.id === aiMessageId
          ? {
              ...message,
              text: accumulated.trim(),
              isStreaming: false,
              deviceId: metadata?.device_id || undefined,
              componentIds: metadata?.component_ids,
              suggestedGuideId: metadata?.guide_ids?.[0]
            }
          : message
      )), targetThreadId);
    } catch (err) {
      const wasAborted = controller.signal.aborted;
      if (!wasAborted) {
        console.warn('[AI Assistant] Streaming response failed:', err);
      }
      updateActiveMessages((prev) => prev.map((message) => (
        message.id === aiMessageId
          ? {
              ...message,
              text: accumulated.trim() || (wasAborted ? 'Generation stopped.' : 'I could not complete that answer. Please retry the question, or check the local API connection.'),
              isStreaming: false
            }
          : message
      )), targetThreadId);
    } finally {
      abortControllerRef.current = null;
      setIsGenerating(false);
    }
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const quickPromptChips = [
    'Compare iPhone 15 vs iPhone 16 battery life',
    'My Galaxy M31s is overheating',
    'How do I replace a Steam Deck OLED screen?',
    'Which laptops are easiest to repair?',
    'Diagnose a Pixel 9 Pro charging port'
  ];

  return (
    <div className="flex h-full w-full bg-studio-bg font-ui select-none overflow-hidden">
      {/* 1. LEFT CONVERSATION SIDEBAR */}
      <aside className="w-72 bg-white border-r border-studio-border flex flex-col shrink-0 hidden md:flex">
        {/* Sidebar Header */}
        <div className="p-4 border-b border-studio-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-studio-accent/10 text-studio-accent flex items-center justify-center font-bold text-xs shadow-xs border border-studio-accent/30">
              <Bot className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-studio-text tracking-tight">FixMate AI</h3>
              <span className="text-[10px] font-mono text-studio-muted">One catalogue-wide assistant</span>
            </div>
          </div>

          <button
            onClick={() => {
              const newId = String(Date.now());
              setThreads((prev) => [{ id: newId, title: 'New conversation', date: 'Just now' }, ...prev]);
              setThreadMessages((prev) => ({ ...prev, [newId]: [WELCOME_MESSAGE] }));
              setActiveThreadId(newId);
            }}
            className="p-1.5 rounded-lg border border-studio-border hover:bg-studio-surfaceSecondary text-studio-muted hover:text-studio-text transition-colors shadow-xs fm-variant-icon"
            title="Start new conversation"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        {/* One catalogue-wide context; no per-device chat scope */}
        <div className="p-3 border-b border-studio-border bg-studio-surfaceSecondary/50">
          <span className="text-[10px] font-mono uppercase text-studio-muted font-bold block mb-1.5">
            Catalogue-wide context
          </span>
          <div className="flex items-center gap-2.5 rounded-xl border border-studio-border bg-white px-3 py-2.5 shadow-xs">
            <div className="w-7 h-7 rounded-lg bg-studio-accent/10 text-studio-accent flex items-center justify-center shrink-0">
              <Layers className="w-3.5 h-3.5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-studio-text">All FixMate devices</p>
              <p className="text-[10px] font-mono text-studio-muted leading-snug">One assistant · detects the model from your question</p>
            </div>
          </div>
        </div>

        {/* Saved Conversation Threads */}
        <div className="flex-1 overflow-y-auto p-3 space-y-1">
          <span className="text-[10px] font-mono uppercase text-studio-muted font-bold px-2 block mb-1">
            Recent Conversations
          </span>
          {threads.map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveThreadId(t.id)}
              className={`w-full text-left px-3 py-2 rounded-xl text-xs flex items-center justify-between transition-all fm-variant-ghost ${
                activeThreadId === t.id
                  ? 'bg-studio-accent/10 text-studio-accent font-semibold border border-studio-accent/30 shadow-xs'
                  : 'text-studio-text hover:bg-studio-surfaceSecondary hover:text-studio-accent'
              }`}
            >
              <div className="flex items-center gap-2 truncate">
                <MessageSquare className="w-3.5 h-3.5 shrink-0 opacity-70" />
                <span className="truncate">{t.title}</span>
              </div>
              <span className="text-[10px] font-mono text-studio-muted shrink-0">{t.date}</span>
            </button>
          ))}
        </div>

        {/* Sidebar Footer info */}
        <div className="p-3.5 border-t border-studio-border bg-studio-surfaceSecondary/40 text-[11px] font-mono text-studio-muted flex items-center justify-between">
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-studio-success" />
            <span>OEM Grounded</span>
          </span>
          <span>Gemini + verified fallback</span>
        </div>
      </aside>

      {/* 2. MAIN CONVERSATIONAL WORKSPACE */}
      <main className="relative flex-1 flex flex-col h-full overflow-hidden bg-studio-bg">
        {/* Top Chat Sub-Header */}
        <div className="h-14 px-4 sm:px-6 bg-white border-b border-studio-border flex items-center justify-between shrink-0 shadow-xs">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-studio-accent text-white flex items-center justify-center font-bold text-xs shadow-xs">
              <Sparkles className="w-3.5 h-3.5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h4 className="text-xs sm:text-sm font-bold text-studio-text tracking-tight">
                  FixMate AI
                </h4>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-studio-accent/10 text-studio-accent border border-studio-accent/30">
                  Beta
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono text-studio-muted hidden sm:inline-block">
              All devices · auto-detects the model
            </span>
          </div>
        </div>

        {/* Messages Stream */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          <AnimatePresence initial={false}>
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className={`flex gap-3 max-w-3xl ${msg.sender === 'user' ? 'ml-auto flex-row-reverse' : 'mr-auto'}`}
              >
                {/* Avatar */}
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-xs font-bold shadow-xs ${
                    msg.sender === 'user'
                      ? 'bg-studio-dark text-white'
                      : 'bg-studio-accent text-white'
                  }`}
                >
                  {msg.sender === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>

                {/* Bubble Container */}
                <div className={`space-y-2 flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
                  {/* Attached photo thumbnail if user sent image */}
                  {msg.image && (
                    <div className="max-w-xs rounded-xl overflow-hidden border border-studio-border bg-studio-surfaceSecondary shadow-xs mb-1">
                      <img src={msg.image} alt="User Attachment" className="w-full h-auto object-cover max-h-48" />
                    </div>
                  )}

                  {/* Text Card */}
                  <div
                    className={`p-4 rounded-2xl text-xs sm:text-sm leading-relaxed transition-all select-text ${
                      msg.sender === 'user'
                        ? 'bg-studio-accent/10 text-studio-text border border-studio-accent/30 rounded-tr-none shadow-xs'
                        : 'bg-white text-studio-text border border-studio-border rounded-tl-none shadow-card'
                    }`}
                  >
                    <div className="text-sm leading-relaxed">
                      {msg.isStreaming && !msg.text ? (
                        <span className="flex items-center gap-2 text-studio-muted font-mono text-xs">
                          <RefreshCw className="w-3.5 h-3.5 animate-spin text-studio-accent" />
                          Connecting to the verified hardware engine...
                        </span>
                      ) : (
                        <>
                          <FormattedAIMarkdown text={msg.text} />
                          {msg.isStreaming && (
                            <span className="inline-block w-1.5 h-4 ml-0.5 align-middle bg-studio-accent animate-pulse" aria-label="Response streaming" />
                          )}
                        </>
                      )}
                    </div>

                    {/* Integrated 3D & Guide CTAs */}
                    {msg.deviceId && msg.componentIds && msg.componentIds.length > 0 && onNavigateTo3D && (
                      <div className="mt-3 pt-2.5 border-t border-studio-border/60 flex flex-wrap items-center gap-2">
                        {msg.componentIds.map((cId) => (
                          <button
                            key={cId}
                            onClick={() => onNavigateTo3D(msg.deviceId!, cId)}
                            className="px-2.5 py-1 rounded-lg bg-studio-accent/10 hover:bg-studio-accent/15 border border-studio-accent/30 text-studio-accent text-xs font-mono font-bold flex items-center gap-1 transition-colors shadow-xs fm-variant-outline"
                          >
                            <Cpu className="w-3 h-3" />
                            <span>Inspect {cId} in 3D &rarr;</span>
                          </button>
                        ))}
                      </div>
                    )}

                    {msg.deviceId && msg.suggestedGuideId && onNavigateToGuide && (
                      <div className="mt-2 flex items-center">
                        <button
                          onClick={() => onNavigateToGuide(msg.deviceId!, msg.suggestedGuideId!)}
                          className="px-2.5 py-1 rounded-lg bg-studio-success/10 hover:bg-studio-success/15 border border-studio-success/30 text-studio-success text-xs font-mono font-bold flex items-center gap-1 transition-colors shadow-xs fm-variant-secondary"
                        >
                          <Wrench className="w-3 h-3" />
                          <span>Open Step-by-Step Guide &rarr;</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Message Meta & Action Bar */}
                  <div className="flex items-center gap-2 text-[10px] font-mono text-studio-muted px-1">
                    <span>{msg.timestamp}</span>
                    {msg.sender === 'ai' && !msg.isStreaming && msg.id !== 'welcome' && (
                      <>
                        {msg.deviceId && (
                          <span className="px-1.5 py-0.5 rounded bg-studio-accent/10 border border-studio-accent/25 text-studio-accent text-[9px]">
                            {msg.deviceId}
                          </span>
                        )}
                        <button
                          onClick={() => handleCopy(msg.id, msg.text)}
                          className="hover:text-studio-accent flex items-center gap-0.5 transition-colors fm-variant-icon"
                          title="Copy message"
                        >
                          {copiedId === msg.id ? <Check className="w-3 h-3 text-studio-success" /> : <Copy className="w-3 h-3" />}
                          <span>{copiedId === msg.id ? 'Copied' : 'Copy'}</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {isGenerating && !messages.some((message) => message.isStreaming) && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex gap-3 max-w-xl"
            >
              <div className="w-8 h-8 rounded-full bg-studio-accent text-white flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4" />
              </div>
              <div className="p-3.5 rounded-2xl bg-white border border-studio-border rounded-tl-none shadow-xs flex items-center gap-2 text-xs font-mono text-studio-muted">
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-studio-accent" />
                <span>FixMate AI is retrieving verified hardware schematics...</span>
              </div>
            </motion.div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Suggestion Chips Row */}
        <div className="px-4 sm:px-6 pt-2 pb-1 bg-studio-bg flex items-center gap-2 overflow-x-auto no-scrollbar">
          <span className="text-[10px] font-mono text-studio-muted font-bold shrink-0">Suggestions:</span>
          {quickPromptChips.map((chip, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(chip)}
              className="px-2.5 py-1 rounded-full bg-white hover:bg-studio-surfaceSecondary border border-studio-border hover:border-studio-accent/40 text-[11px] text-studio-text hover:text-studio-accent font-medium shrink-0 transition-all shadow-xs fm-variant-secondary"
            >
              {chip}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <div className="p-4 sm:p-5 bg-white border-t border-studio-border">
          {/* Image preview before sending */}
          {attachedImage && (
            <div className="mb-2.5 flex items-center gap-2 p-1.5 bg-studio-accent/10 border border-studio-accent/30 rounded-xl w-fit text-xs font-mono text-studio-text">
              <Check className="w-3.5 h-3.5 text-studio-accent" />
              <span>Hardware photo attached</span>
              <button
                onClick={() => setAttachedImage(null)}
                className="p-1 hover:text-rose-600 rounded fm-variant-icon"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <div className="relative flex items-center bg-studio-surfaceSecondary border border-studio-border rounded-2xl focus-within:border-studio-accent focus-within:ring-2 focus-within:ring-studio-accent/20 transition-all shadow-subtle">
            <input
              type="file"
              ref={fileInputRef}
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  const reader = new FileReader();
                  reader.onload = (ev) => setAttachedImage(ev.target?.result as string);
                  reader.readAsDataURL(e.target.files[0]);
                }
              }}
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="p-3 text-studio-muted hover:text-studio-accent transition-colors fm-variant-icon"
              title="Attach hardware photo"
            >
              <Camera className="w-5 h-5" />
            </button>

            <input
              type="text"
              placeholder="Ask about any device, symptom, comparison or repair..."
              value={inputQuery}
              onChange={(e) => setInputQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
              className="flex-1 bg-transparent py-3.5 pr-14 text-xs sm:text-sm text-studio-text placeholder-studio-muted focus:outline-none"
            />

            {isGenerating ? (
              <button
                type="button"
                onClick={() => abortControllerRef.current?.abort()}
                className="absolute right-2.5 p-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white transition-all shadow-xs"
                title="Stop generating"
              >
                <Square className="w-4 h-4 fill-current" />
              </button>
            ) : (
              <button
                onClick={() => handleSend()}
                disabled={!inputQuery.trim() && !attachedImage}
                className="absolute right-2.5 p-2 rounded-xl bg-studio-accent hover:bg-studio-accentHover disabled:opacity-40 text-white transition-all shadow-xs fm-variant-primary"
              >
                <Send className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="mt-2 flex items-center justify-between text-[11px] font-mono text-studio-muted">
            <span>Powered by official Google Gemini multimodal inference</span>
            <span>Press Enter to send</span>
          </div>
        </div>

        {/* A small reactive companion in one corner, clear of the composer. */}
        <div className="pointer-events-none absolute bottom-36 right-3 z-20 sm:right-6">
          <div className="pointer-events-auto">
            <FixMatePip />
          </div>
        </div>
      </main>
    </div>
  );
};

import React, { useState, useEffect, useRef } from 'react';
import {
  MessageSquare,
  X,
  Send,
  Eye,
  Sparkles,
  Bot,
  User,
  Image as ImageIcon,
  Loader2,
  Minimize2,
  Maximize2,
  HelpCircle,
  Play,
  RotateCcw
} from 'lucide-react';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  imageUrl?: string;
  isImage?: boolean;
  timestamp: string;
  inspectTarget?: string;
}

const renderBoldText = (text: string) => {
  const parts = text.split(/(\*\*.*?\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={i} className="font-bold text-[#1e3a8a] bg-sky-50 px-1 py-0.2 rounded font-mono border border-sky-100">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return part;
  });
};

const FormattedMessage: React.FC<{ text: string; isUser: boolean; onExpandImage?: (url: string) => void }> = ({ text, isUser, onExpandImage }) => {
  if (isUser) {
    return <div className="whitespace-pre-wrap leading-relaxed">{text}</div>;
  }

  const lines = text.split('\n');

  return (
    <div className="space-y-1.5 leading-relaxed text-xs">
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={idx} className="h-0.5" />;

        // Check for markdown image: ![alt](url)
        const imgMatch = trimmed.match(/^!\[(.*?)\]\((.*?)\)$/);
        if (imgMatch) {
          return (
            <div key={idx} className="my-2 border border-slate-300 rounded overflow-hidden bg-slate-900">
              <img
                src={imgMatch[2]}
                alt={imgMatch[1] || 'Medical Visual'}
                className="w-full h-auto max-h-48 object-cover cursor-pointer hover:opacity-90 transition-opacity"
                onClick={() => onExpandImage && onExpandImage(imgMatch[2])}
              />
              <div className="p-1 bg-slate-800 text-slate-300 text-[10px] text-center font-mono">
                {imgMatch[1] || 'Medical Visual (Click to Expand)'}
              </div>
            </div>
          );
        }

        // Check for list bullet (* or -)
        if (trimmed.startsWith('* ') || trimmed.startsWith('- ')) {
          const bulletContent = trimmed.substring(2);
          return (
            <div key={idx} className="flex items-start gap-1.5 pl-1 my-0.5">
              <span className="text-sky-600 font-bold shrink-0">•</span>
              <span className="flex-1">{renderBoldText(bulletContent)}</span>
            </div>
          );
        }

        // Check for numbered list (1. 2.)
        if (/^\d+\.\s/.test(trimmed)) {
          const numMatch = trimmed.match(/^(\d+\.)\s*(.*)$/);
          if (numMatch) {
            return (
              <div key={idx} className="flex items-start gap-1.5 pl-1 my-0.5">
                <span className="text-sky-700 font-bold font-mono text-[11px] shrink-0">{numMatch[1]}</span>
                <span className="flex-1">{renderBoldText(numMatch[2])}</span>
              </div>
            );
          }
        }

        // Check for section header (# or ##)
        if (trimmed.startsWith('#')) {
          const headerText = trimmed.replace(/^#+\s*/, '');
          return (
            <div key={idx} className="font-bold text-xs text-[#1e3a8a] mt-2 mb-1 border-b border-sky-100 pb-0.5 flex items-center gap-1">
              {renderBoldText(headerText)}
            </div>
          );
        }

        return <div key={idx}>{renderBoldText(trimmed)}</div>;
      })}
    </div>
  );
};

interface GeminiChatbotProps {
  isInspectActive: boolean;
  onToggleInspect: () => void;
  inspectContext: { title: string; description: string } | null;
  onClearInspect: () => void;
  onStartTour: () => void;
  tourMessage?: string | null;
}

export const GeminiChatbot: React.FC<GeminiChatbotProps> = ({
  isInspectActive,
  onToggleInspect,
  inspectContext,
  onClearInspect,
  onStartTour,
  tourMessage,
}) => {
  const [isOpen, setIsOpen] = useState<boolean>(true);
  const [isMinimized, setIsMinimized] = useState<boolean>(false);
  const [input, setInput] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [imageModalUrl, setImageModalUrl] = useState<string | null>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'init-1',
      role: 'assistant',
      text: "👋 Welcome! I am your AI Medical Billing & EHR Instructor powered by Gemini.\n\nAsk me any billing question, CPT/ICD coding rules, or click 'Inspect UI' to select any element in the simulator to learn its exact function!",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  // Handle auto-generated tour messages
  useEffect(() => {
    if (tourMessage) {
      setMessages((prev) => [
        ...prev,
        {
          id: `tour-${Date.now()}`,
          role: 'assistant',
          text: `🎬 [Auto-Pilot Tour]: ${tourMessage}`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
      setIsOpen(true);
      setIsMinimized(false);
    }
  }, [tourMessage]);

  // Handle incoming inspect context
  useEffect(() => {
    if (inspectContext) {
      const inspectPrompt = `Explain what this UI section does in medical billing:\n\nSection: ${inspectContext.title}\nDetails: ${inspectContext.description}`;
      handleSend(inspectPrompt, inspectContext.title);
      onClearInspect();
    }
  }, [inspectContext]);

  const handleSend = async (customMessage?: string, inspectTitle?: string) => {
    const textToSend = customMessage || input.trim();
    if (!textToSend || loading) return;

    if (!customMessage) {
      setInput('');
    }

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      inspectTarget: inspectTitle,
    };

    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);

    try {
      const historyForApi = messages.slice(-8).map((m) => ({
        role: m.role,
        text: m.text,
      }));

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: textToSend,
          history: historyForApi,
          inspectContext: inspectTitle ? { title: inspectTitle } : undefined,
        }),
      });

      const data = await res.json();

      if (data.error) {
        throw new Error(data.error);
      }

      const botMsg: ChatMessage = {
        id: `bot-${Date.now()}`,
        role: 'assistant',
        text: data.reply || 'I processed your request.',
        imageUrl: data.imageUrl,
        isImage: data.isImage,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, botMsg]);
    } catch (err: any) {
      console.error('Chatbot error:', err);
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          text: `⚠️ Error: ${err.message || 'Unable to connect to Gemini Assistant. Please ensure your GEMINI_API_KEY is configured.'}`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateImagePrompt = () => {
    const prompt = window.prompt(
      'Enter a clinical image prompt for Gemini (e.g., "Show me an EKG for I10", "Clinical illustration of a skin rash", "Spirometry graph"):'
    );
    if (prompt) {
      handleSend(`Generate an image of: ${prompt}`);
    }
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-4 right-4 z-50 bg-[#2c5282] hover:bg-[#1e3a8a] text-white p-3 rounded-full shadow-2xl flex items-center gap-2 border-2 border-sky-400 group cursor-pointer animate-bounce"
        title="Open Gemini Medical Billing Instructor"
      >
        <div className="relative">
          <Bot className="w-6 h-6 text-amber-300" />
          <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-400 rounded-full animate-ping" />
        </div>
        <span className="font-bold text-xs pr-1 hidden sm:inline">Billing AI Instructor</span>
      </button>
    );
  }

  return (
    <>
      <div
        className={`fixed right-4 bottom-4 z-50 bg-white border-2 border-[#2c5282] shadow-2xl rounded-lg flex flex-col transition-all duration-300 font-sans text-xs ${
          isMinimized ? 'w-80 h-12' : 'w-96 h-[520px] max-h-[85vh]'
        }`}
      >
        {/* CHATBOT HEADER */}
        <div className="bg-[#2c5282] text-white px-3 py-2 flex items-center justify-between rounded-t-sm shrink-0 border-b border-sky-700">
          <div className="flex items-center gap-2">
            <div className="p-1 bg-sky-900 rounded border border-sky-600">
              <Bot className="w-4 h-4 text-amber-300" />
            </div>
            <div>
              <h3 className="font-bold text-xs leading-none flex items-center gap-1.5">
                <span>Medical Billing Instructor</span>
                <span className="bg-emerald-500/30 text-emerald-200 text-[9px] px-1 py-0.2 rounded font-mono border border-emerald-400/40">
                  Gemini 3.6
                </span>
              </h3>
              <p className="text-[10px] text-sky-200 mt-0.5">Interactive EHR & Billing Tutor</p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            {/* INSPECT UI TOGGLE BUTTON */}
            <button
              onClick={onToggleInspect}
              className={`px-2 py-0.5 rounded text-[10px] font-bold flex items-center gap-1 border transition-all cursor-pointer ${
                isInspectActive
                  ? 'bg-amber-400 text-slate-950 border-amber-300 ring-2 ring-amber-300 animate-pulse'
                  : 'bg-sky-900/80 hover:bg-sky-800 text-sky-100 border-sky-600'
              }`}
              title="Click an element in the EHR app to ask Gemini about it"
            >
              <Eye className="w-3 h-3" />
              <span>{isInspectActive ? 'Inspecting...' : 'Inspect UI'}</span>
            </button>

            {/* AUTO TOUR BUTTON */}
            <button
              onClick={onStartTour}
              className="p-1 hover:bg-sky-800 rounded text-sky-200 transition-colors cursor-pointer"
              title="Start Guided Auto-Pilot Tour"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
            </button>

            <button
              onClick={() => setIsMinimized(!isMinimized)}
              className="p-1 hover:bg-sky-800 rounded text-sky-200 transition-colors cursor-pointer"
            >
              {isMinimized ? <Maximize2 className="w-3.5 h-3.5" /> : <Minimize2 className="w-3.5 h-3.5" />}
            </button>

            <button
              onClick={() => setIsOpen(false)}
              className="p-1 hover:bg-red-800/80 rounded text-sky-200 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {!isMinimized && (
          <>
            {/* INSPECT UI ACTIVE BANNER */}
            {isInspectActive && (
              <div className="bg-amber-100 border-b border-amber-300 px-3 py-1.5 text-[11px] text-amber-900 font-medium flex items-center justify-between shrink-0">
                <span className="flex items-center gap-1.5">
                  <Eye className="w-3.5 h-3.5 text-amber-700 animate-spin" />
                  <span><strong>Inspect UI Mode Active:</strong> Click any button or card in the app!</span>
                </span>
                <button
                  onClick={onToggleInspect}
                  className="text-[10px] bg-amber-200 hover:bg-amber-300 text-amber-900 font-bold px-1.5 py-0.5 rounded cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}

            {/* MESSAGES THREAD */}
            <div className="flex-1 overflow-y-auto p-3 space-y-3 bg-slate-50 min-h-0">
              {messages.map((m) => {
                const isUser = m.role === 'user';
                return (
                  <div
                    key={m.id}
                    className={`flex gap-2 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
                  >
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5 text-white ${
                        isUser ? 'bg-sky-700' : 'bg-[#2c5282]'
                      }`}
                    >
                      {isUser ? <User className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5 text-amber-300" />}
                    </div>

                    <div
                      className={`max-w-[82%] rounded-lg p-2.5 shadow-xs text-xs space-y-1.5 ${
                        isUser
                          ? 'bg-[#2c5282] text-white rounded-tr-none'
                          : 'bg-white text-slate-800 border border-slate-200 rounded-tl-none'
                      }`}
                    >
                      {m.inspectTarget && (
                        <div className="text-[10px] bg-amber-100 text-amber-900 border border-amber-300 px-1.5 py-0.5 rounded font-mono font-bold flex items-center gap-1">
                          <Eye className="w-3 h-3 text-amber-700" />
                          <span>Inspecting: {m.inspectTarget}</span>
                        </div>
                      )}

                      <FormattedMessage text={m.text} isUser={isUser} onExpandImage={(url) => setImageModalUrl(url)} />

                      {/* CLINICAL GENERATED IMAGE */}
                      {m.imageUrl && (
                        <div className="mt-2 border border-slate-300 rounded overflow-hidden bg-slate-900">
                          <img
                            src={m.imageUrl}
                            alt="Generated Clinical Illustration"
                            className="w-full h-auto max-h-48 object-cover cursor-pointer hover:opacity-90 transition-opacity"
                            onClick={() => setImageModalUrl(m.imageUrl || null)}
                          />
                          <div className="p-1 bg-slate-800 text-slate-300 text-[10px] text-center font-mono flex items-center justify-center gap-1">
                            <Sparkles className="w-3 h-3 text-amber-400" />
                            <span>Simulated Medical Visual (Click to Expand)</span>
                          </div>
                        </div>
                      )}

                      <div
                        className={`text-[9px] text-right ${
                          isUser ? 'text-sky-200' : 'text-slate-400'
                        }`}
                      >
                        {m.timestamp}
                      </div>
                    </div>
                  </div>
                );
              })}

              {loading && (
                <div className="flex gap-2 items-center text-slate-500 text-xs py-2 bg-white border border-slate-200 rounded p-2.5">
                  <Loader2 className="w-4 h-4 animate-spin text-[#2c5282]" />
                  <span className="font-medium text-[#2c5282]">Gemini is analyzing medical billing logic...</span>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* QUICK SUGGESTIONS CHIPS */}
            <div className="bg-slate-100 border-t border-slate-200 px-2 py-1.5 flex gap-1.5 overflow-x-auto shrink-0 text-[10px]">
              <button
                onClick={() => handleSend('What is the RVU Based section and how does RVU pricing work?')}
                className="bg-white hover:bg-sky-50 text-slate-700 border border-slate-300 px-2 py-0.5 rounded-full whitespace-nowrap cursor-pointer shrink-0"
              >
                💡 RVU Explanation
              </button>
              <button
                onClick={() => handleSend('Show me an EKG image for I10 hypertension patient')}
                className="bg-white hover:bg-sky-50 text-slate-700 border border-slate-300 px-2 py-0.5 rounded-full whitespace-nowrap cursor-pointer shrink-0 flex items-center gap-1"
              >
                <ImageIcon className="w-3 h-3 text-emerald-600" />
                <span>EKG for I10</span>
              </button>
              <button
                onClick={() => handleSend('How do I code 99051 After Hours and weekend visits?')}
                className="bg-white hover:bg-sky-50 text-slate-700 border border-slate-300 px-2 py-0.5 rounded-full whitespace-nowrap cursor-pointer shrink-0"
              >
                ⏰ 99051 After Hours
              </button>
              <button
                onClick={() => handleSend('Explain CPT 99214 vs CPT 99213 Medical Decision Making rules')}
                className="bg-white hover:bg-sky-50 text-slate-700 border border-slate-300 px-2 py-0.5 rounded-full whitespace-nowrap cursor-pointer shrink-0"
              >
                📊 99214 vs 99213 MDM
              </button>
            </div>

            {/* CHAT INPUT AREA */}
            <div className="p-2 bg-white border-t border-slate-300 flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={handleGenerateImagePrompt}
                className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded border border-slate-300 transition-colors cursor-pointer"
                title="Generate Clinical Medical Image"
              >
                <ImageIcon className="w-4 h-4 text-emerald-600" />
              </button>

              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSend();
                }}
                placeholder="Ask billing instructor or request clinical image..."
                className="flex-1 bg-slate-50 border border-slate-300 rounded px-2.5 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-[#2c5282] text-slate-900"
              />

              <button
                type="button"
                onClick={() => handleSend()}
                disabled={loading || !input.trim()}
                className="bg-[#2c5282] hover:bg-[#1e3a8a] text-white p-1.5 rounded transition-colors disabled:opacity-50 cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </>
        )}
      </div>

      {/* FULL IMAGE EXPAND MODAL */}
      {imageModalUrl && (
        <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border-2 border-slate-800 max-w-2xl w-full p-3 rounded shadow-2xl relative space-y-2">
            <div className="flex justify-between items-center border-b pb-2">
              <h4 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <span>Simulated Medical Visual (Gemini Image Model)</span>
              </h4>
              <button
                onClick={() => setImageModalUrl(null)}
                className="p-1 text-slate-500 hover:text-slate-800 rounded"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-slate-950 p-2 flex justify-center rounded border">
              <img src={imageModalUrl} alt="Clinical Visual Full" className="max-h-[70vh] object-contain" />
            </div>
          </div>
        </div>
      )}
    </>
  );
};

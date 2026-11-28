import React, { useState, useRef, useEffect } from 'react';

interface Props {
  patientId: number | null;
  predictionId: string | null;
}

interface RagSource {
  id: string;
  title: string;
  category: string;
  content: string;
  citation: string;
  relevance_percentage: number;
}

interface Message {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: Date;
  rag_sources?: RagSource[];
  latency_ms?: number;
}

const MedicalCopilot: React.FC<Props> = ({ patientId, predictionId }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      sender: 'ai',
      text: 'Hello Doctor. I am your Medical LLM Copilot with Vector DB RAG capability. I can query ophthalmic clinical guidelines and analyze patient biomarkers. How can I assist you?',
      timestamp: new Date()
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const handleSend = async () => {
    if (!inputText.trim() || !patientId) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      sender: 'user',
      text: inputText.trim(),
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setLoading(true);

    try {
      const dbRequest = {
        patient_id: patientId,
        question: userMsg.text,
        prediction_id: predictionId || undefined
      };

      const res = await fetch('http://localhost:8000/copilot/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dbRequest)
      });

      if (!res.ok) throw new Error('Copilot API error');
      
      const data = await res.json();
      
      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        text: data.response,
        timestamp: new Date(),
        rag_sources: data.rag_sources,
        latency_ms: data.vector_search_latency_ms
      };
      
      setMessages(prev => [...prev, aiMsg]);
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        text: '⚠️ I encountered an error connecting to the clinical database. Please check the connection.',
        timestamp: new Date()
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const toggleRecording = () => {
    setIsRecording(!isRecording);
  };

  return (
    <>
      {/* Floating Action Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-50 bg-gradient-to-r from-teal-500 to-emerald-600 text-white p-4 rounded-full shadow-2xl hover:scale-110 active:scale-95 transition-all flex items-center gap-3 border border-teal-400/30"
        >
          <span className="text-xl">🤖</span>
          <span className="font-black text-xs uppercase tracking-widest hidden md:inline">Medical AI Copilot</span>
          <span className="w-2.5 h-2.5 bg-emerald-300 rounded-full animate-ping"></span>
        </button>
      )}

      {/* Copilot Chat Drawer */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 z-50 w-full max-w-md bg-gray-900 border border-gray-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col h-[600px] transition-all">
          {/* Header */}
          <div className="bg-gray-800/80 backdrop-blur-md p-4 border-b border-gray-700 flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-teal-500/10 rounded-2xl flex items-center justify-center border border-teal-500/20">
                <span className="text-lg">🤖</span>
              </div>
              <div>
                <h3 className="text-sm font-black text-white flex items-center gap-2">
                  Medical AI Copilot <span className="text-[10px] px-2 py-0.5 bg-teal-500/20 text-teal-400 rounded-full border border-teal-500/30">Vector RAG</span>
                </h3>
                <p className="text-[10px] text-gray-400 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 bg-teal-400 rounded-full animate-pulse"></span> Guideline Knowledge DB Active
                </p>
              </div>
            </div>
            <button 
              onClick={() => setIsOpen(false)}
              className="text-gray-400 hover:text-white transition-colors p-1"
            >
              ✕
            </button>
          </div>

          {/* Warning/Context Banner */}
          {!patientId && (
            <div className="bg-yellow-900/40 border-b border-yellow-700/50 p-2 text-center text-xs text-yellow-500 flex items-center justify-center gap-2">
              <span>⚠️</span> Please select a patient to activate context.
            </div>
          )}

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-900/50">
            {messages.map(msg => (
              <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[88%] rounded-2xl px-4 py-3 ${
                  msg.sender === 'user' 
                    ? 'bg-teal-600 text-white rounded-br-sm shadow-md' 
                    : 'bg-gray-800 border border-gray-700/80 text-gray-200 rounded-bl-sm shadow-md'
                }`}>
                  <p className="text-xs whitespace-pre-wrap leading-relaxed">{msg.text}</p>
                  
                  {/* RAG Sources Citations */}
                  {msg.sender === 'ai' && msg.rag_sources && msg.rag_sources.length > 0 && (
                    <div className="mt-3 pt-2 border-t border-gray-700/60 space-y-2">
                      <div className="flex items-center justify-between text-[10px] font-bold text-teal-400 uppercase tracking-wider">
                        <span>📚 Vector DB Citations</span>
                        {msg.latency_ms !== undefined && (
                          <span className="text-[9px] text-gray-500 font-mono">{msg.latency_ms}ms vector search</span>
                        )}
                      </div>
                      {msg.rag_sources.map(source => (
                        <div key={source.id} className="bg-gray-900/60 p-2 rounded-xl border border-gray-700/40 text-[11px]">
                          <div className="flex justify-between items-start gap-1">
                            <p className="font-bold text-gray-300">{source.title}</p>
                            <span className="bg-teal-500/20 text-teal-300 px-1.5 py-0.5 rounded text-[9px] font-mono shrink-0">
                              {source.relevance_percentage}% match
                            </span>
                          </div>
                          <p className="text-gray-400 text-[10px] italic mt-1">{source.citation}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  <span className="text-[10px] opacity-40 mt-2 block text-right">
                    {msg.timestamp.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                  </span>
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-gray-800 border border-gray-700 rounded-2xl rounded-bl-sm px-4 py-3 flex items-center gap-2">
                  <div className="flex gap-1">
                    <div className="w-1.5 h-1.5 bg-teal-500 rounded-full animate-bounce"></div>
                    <div className="w-1.5 h-1.5 bg-teal-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                    <div className="w-1.5 h-1.5 bg-teal-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  </div>
                  <span className="text-xs text-gray-400 italic ml-1">Performing Vector RAG Search...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-4 bg-gray-800 border-t border-gray-700">
            <div className="flex items-end gap-2 bg-gray-900 border border-gray-700 rounded-xl p-1 focus-within:ring-1 focus-within:ring-teal-500 focus-within:border-teal-500 transition-all">
              <button 
                onClick={toggleRecording}
                className={`p-2 rounded-lg transition-colors ${
                  isRecording 
                    ? 'bg-red-500/20 text-red-400 animate-pulse' 
                    : 'text-gray-400 hover:text-white hover:bg-gray-800'
                }`}
              >
                🎙️
              </button>
              
              <textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={handleKeyPress}
                placeholder={isRecording ? "Listening..." : "Ask about history, risks, or treatments..."}
                className="flex-1 bg-transparent text-white text-sm p-2 resize-none outline-none max-h-32 min-h-[40px]"
                rows={1}
                disabled={!patientId || isRecording}
              />
              
              <button
                onClick={handleSend}
                disabled={!inputText.trim() || !patientId || loading}
                className={`p-2 rounded-lg transition-colors flex items-center justify-center ${
                  !inputText.trim() || !patientId || loading
                    ? 'text-gray-600 cursor-not-allowed'
                    : 'bg-teal-600 text-white hover:bg-teal-500 shadow-lg shadow-teal-500/20'
                }`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                  <path d="M3.478 2.404a.75.75 0 00-.926.941l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94 60.519 60.519 0 0018.445-8.986.75.75 0 000-1.218A60.517 60.517 0 003.478 2.404z" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default MedicalCopilot;

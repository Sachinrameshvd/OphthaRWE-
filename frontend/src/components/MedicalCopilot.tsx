import React, { useState, useRef, useEffect } from 'react';

interface Props {
  patientId: number | null;
  predictionId: string | null;
}

interface Message {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: Date;
}

const MedicalCopilot: React.FC<Props> = ({ patientId, predictionId }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      sender: 'ai',
      text: 'Hello Doctor. I am your Medical LLM Copilot. I have analyzed the current patient record and AI biomarkers. How can I assist you?',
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
        timestamp: new Date()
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
    // Mocking voice recording for UI purposes
    if (!isRecording) {
      setTimeout(() => {
        setIsRecording(false);
        setInputText("Summarize the patient's injection history and why they might develop tachyphylaxis.");
      }, 3000);
    }
  };

  if (!isOpen) {
    return (
      <button 
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 z-50 bg-gradient-to-r from-teal-500 to-blue-600 text-white rounded-full p-4 shadow-2xl hover:scale-110 transition-transform flex items-center justify-center group"
      >
        <div className="relative">
          <span className="text-2xl">🤖</span>
          {patientId && (
            <span className="absolute -top-1 -right-2 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-300 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-teal-400"></span>
            </span>
          )}
        </div>
      </button>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 z-50 w-full max-w-sm md:max-w-md h-[550px] bg-gray-900 border border-gray-700 rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom-5">
      {/* Header */}
      <div className="bg-gray-800 border-b border-gray-700 p-4 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="bg-teal-500/20 p-2 rounded-full border border-teal-500/30">
            <span className="text-xl">🩺</span>
          </div>
          <div>
            <h3 className="text-white font-bold text-md">Medical LLM Copilot</h3>
            <p className="text-teal-400 text-xs flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-teal-400 rounded-full"></span> Online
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
            <div className={`max-w-[85%] rounded-2xl px-4 py-3 ${
              msg.sender === 'user' 
                ? 'bg-blue-600 text-white rounded-br-sm' 
                : 'bg-gray-800 border border-gray-700 text-gray-200 rounded-bl-sm shadow-md'
            }`}>
              <p className="text-sm whitespace-pre-wrap leading-relaxed">{msg.text}</p>
              <span className="text-[10px] opacity-50 mt-2 block text-right">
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
              <span className="text-xs text-gray-500 italic ml-1">Analyzing charts...</span>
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
        <div className="text-center mt-2">
          <span className="text-[10px] text-gray-500">
            Powered by Ophtha-RWE Medical Context Engine
          </span>
        </div>
      </div>
    </div>
  );
};

export default MedicalCopilot;

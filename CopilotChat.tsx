
import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, Chat, GenerateContentResponse } from "@google/genai";
import { db } from '../lib/mockDb';

interface Message {
  role: 'user' | 'model';
  text: string;
}

const CopilotChat: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', text: "Detective here. I've analyzed your latest sessions. We're seeing a spike in abandonment for Android users on Gateway G1. How can I help you investigate?" }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const chatRef = useRef<Chat | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const initChat = () => {
    const API_KEY = process.env.API_KEY;
    if (!API_KEY || API_KEY === "demo_key") return;

    const ai = new GoogleGenAI({ apiKey: API_KEY });
    
    const stats = {
      totalSessions: db.sessions.length,
      insights: db.insights.map(i => ({ title: i.title, impact: i.impactScore, segment: i.segmentName })),
      topSegments: db.sessions.slice(0, 50).map(s => ({ device: s.device, outcome: s.outcome }))
    };

    const systemInstruction = `
      You are the "Drop-off Detective" AI Copilot. You are a world-class e-commerce analyst.
      Your goal is to help users understand why their checkout conversion is dropping.
      Current App State: ${JSON.stringify(stats)}
      
      Rules:
      1. Be concise, professional, and data-driven.
      2. If the user asks about specific segments, refer to the provided state.
      3. Suggest actionable experiments or technical fixes.
      4. Use a helpful "detective" persona without being cheesy.
    `;

    chatRef.current = ai.chats.create({
      model: 'gemini-3-pro-preview',
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });
  };

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMessage = input;
    const API_KEY = process.env.API_KEY;
    
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setLoading(true);

    if (!API_KEY || API_KEY === "demo_key") {
      // Mock response if no API key
      setTimeout(() => {
        setMessages(prev => [...prev, { 
          role: 'model', 
          text: `(Demo Mode) I analyzed the "${userMessage}" query. Based on current data, the ${db.insights[0]?.segmentName || 'main'} segment shows high friction. I recommend checking the payment gateway logs.` 
        }]);
        setLoading(false);
      }, 1000);
      return;
    }

    if (!chatRef.current) initChat();

    try {
      const stream = await chatRef.current!.sendMessageStream({ message: userMessage });
      let fullText = '';
      
      setMessages(prev => [...prev, { role: 'model', text: '' }]);
      
      for await (const chunk of stream) {
        const c = chunk as GenerateContentResponse;
        const textChunk = c.text || '';
        fullText += textChunk;
        setMessages(prev => {
          const newMessages = [...prev];
          newMessages[newMessages.length - 1].text = fullText;
          return newMessages;
        });
      }
    } catch (error) {
      console.error("Chat failed", error);
      setMessages(prev => [...prev, { role: 'model', text: "I encountered an error while analyzing. Please try again or check your API key." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-indigo-600 rounded-2xl flex flex-col h-[480px] text-white shadow-xl shadow-indigo-200 overflow-hidden border border-indigo-500">
      <div className="p-5 border-b border-white/10 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M11 15h2v2h-2zm0-8h2v6h-2zm.99-5C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8z" />
            </svg>
          </div>
          <div>
            <h3 className="font-bold text-sm">AI RCA Copilot</h3>
            <p className="text-[10px] text-indigo-200 uppercase tracking-widest font-bold">Deep Analysis Engine</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
           <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></div>
           <span className="text-[10px] font-bold text-indigo-100">AI READY</span>
        </div>
      </div>

      <div ref={scrollRef} className="flex-grow overflow-y-auto p-5 space-y-4 scrollbar-hide">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] p-3 rounded-2xl text-sm leading-relaxed ${
              msg.role === 'user' 
                ? 'bg-indigo-500 text-white rounded-tr-none' 
                : 'bg-white/10 text-indigo-50 rounded-tl-none border border-white/10'
            }`}>
              {msg.text || (loading && idx === messages.length - 1 ? "Thinking..." : "")}
            </div>
          </div>
        ))}
        {loading && messages[messages.length-1].role === 'user' && (
           <div className="flex justify-start">
             <div className="bg-white/10 p-3 rounded-2xl rounded-tl-none border border-white/10">
               <div className="flex space-x-1">
                 <div className="w-1.5 h-1.5 bg-indigo-200 rounded-full animate-bounce"></div>
                 <div className="w-1.5 h-1.5 bg-indigo-200 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                 <div className="w-1.5 h-1.5 bg-indigo-200 rounded-full animate-bounce [animation-delay:0.4s]"></div>
               </div>
             </div>
           </div>
        )}
      </div>

      <div className="p-4 bg-indigo-700/50 border-t border-white/10">
        <div className="relative">
          <input 
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask about segment performance..."
            className="w-full bg-indigo-900/50 border border-white/10 rounded-xl py-3 pl-4 pr-12 text-sm focus:outline-none focus:ring-2 focus:ring-white/20 transition-all placeholder:text-indigo-300"
          />
          <button 
            onClick={handleSend}
            disabled={loading}
            className="absolute right-2 top-2 p-1.5 bg-white text-indigo-600 rounded-lg shadow-sm hover:bg-indigo-50 transition-colors disabled:opacity-50"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 10l7-7m0 0l7 7m-7-7v18" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};

export default CopilotChat;

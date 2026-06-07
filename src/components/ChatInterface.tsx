import React, { useState, useRef, useEffect } from "react";
import { MessageBubble } from "./MessageBubble";
import { Message } from "../types";
import { Send, Loader2, Sparkles } from "lucide-react";
import { motion } from "motion/react";

export function ChatInterface() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'model',
      text: 'Hello! I am an AI assistant powered by Gemini. How can I help you today?'
    }
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isTyping) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      text: input.trim()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setIsTyping(true);

    const modelMessageId = (Date.now() + 1).toString();
    setMessages(prev => [...prev, {
      id: modelMessageId,
      role: 'model',
      text: '',
      isStreaming: true
    }]);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          history: messages,
          message: userMessage.text
        })
      });

      if (!response.ok) {
        throw new Error('Failed to fetch response');
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder('utf-8');

      if (!reader) throw new Error('No reader available');

      let currentText = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        const chunks = decoder.decode(value, { stream: true });
        const lines = chunks.split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ') && line !== 'data: [DONE]') {
            const dataStr = line.slice(6);
            if (!dataStr) continue;
            
            try {
              const data = JSON.parse(dataStr);
              if (data.error) {
                 throw new Error(data.error);
              }
              if (data.text) {
                currentText += data.text;
                setMessages(prev => prev.map(msg => 
                  msg.id === modelMessageId 
                    ? { ...msg, text: currentText }
                    : msg
                ));
              }
            } catch (e) {
              console.error('Error parsing stream data:', e);
            }
          }
        }
      }
      
      setMessages(prev => prev.map(msg => 
        msg.id === modelMessageId 
          ? { ...msg, isStreaming: false }
          : msg
      ));

    } catch (err: any) {
      setMessages(prev => prev.map(msg => 
        msg.id === modelMessageId 
          ? { ...msg, text: `Error: ${err.message || "Failed to receive response"}`, isError: true, isStreaming: false }
          : msg
      ));
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="flex flex-col h-screen max-h-screen bg-gray-50 text-gray-900 font-sans">
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between shrink-0 shadow-sm z-10">
        <div className="flex items-center gap-2">
          <div className="bg-blue-600 text-white p-1.5 rounded-lg shadow-sm">
            <Sparkles size={20} className="mt-0.5" />
          </div>
          <h1 className="font-semibold text-lg tracking-tight">AI Chat</h1>
        </div>
      </header>

      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-4 py-8 sm:px-6 lg:px-8 bg-gray-50/50"
      >
        <div className="max-w-3xl mx-auto flex flex-col gap-8 pb-4">
          {messages.map(message => (
            <MessageBubble key={message.id} message={message} />
          ))}
          
          {isTyping && messages[messages.length - 1]?.role !== 'model' && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-3 text-gray-400 max-w-3xl mx-auto"
            >
               <Loader2 className="animate-spin" size={20} />
               <span className="text-sm font-medium tracking-tight">AI is thinking...</span>
            </motion.div>
          )}
        </div>
      </div>

      <div className="bg-white border-t border-gray-200 p-4 shrink-0 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <form 
            onSubmit={handleSubmit}
            className="flex items-end gap-3 bg-gray-50 p-2 rounded-2xl border border-gray-200 shadow-sm focus-within:ring-2 focus-within:ring-blue-500/20 focus-within:border-blue-500 transition-all"
          >
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit(e);
                }
              }}
              placeholder="Message Gemini..."
              className="w-full bg-transparent resize-none outline-none border-none max-h-32 min-h-[44px] px-3 py-2.5 text-gray-900 placeholder:text-gray-400 shadow-none"
              rows={1}
            />
            <button 
              type="submit"
              disabled={!input.trim() || isTyping}
              className="flex items-center justify-center w-11 h-11 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:hover:bg-blue-600 transition-colors shrink-0 shadow-sm"
            >
              <Send size={18} className="translate-x-[-1px] translate-y-[1px]"/>
            </button>
          </form>
          <div className="text-center mt-3 mb-1">
            <span className="text-[11px] text-gray-500 font-medium">AI can make mistakes. Verify important information.</span>
          </div>
        </div>
      </div>
    </div>
  );
}

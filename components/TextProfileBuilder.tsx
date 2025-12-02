import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, Chat, GenerateContentResponse } from "@google/genai";
import { Send, User, Bot, Loader2 } from 'lucide-react';
import { Button } from './Button';
import { SYSTEM_INSTRUCTION_PROFILE_BUILDER } from '../constants';

interface TextProfileBuilderProps {
  onComplete: (transcript: string) => void;
  onCancel: () => void;
}

export const TextProfileBuilder: React.FC<TextProfileBuilderProps> = ({ onComplete, onCancel }) => {
  const [messages, setMessages] = useState<{role: 'user' | 'model', text: string}[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const chatRef = useRef<Chat | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Initialize Chat
  useEffect(() => {
    const initChat = async () => {
      setIsLoading(true);
      try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const chat = ai.chats.create({
          model: 'gemini-2.5-flash',
          config: {
            systemInstruction: SYSTEM_INSTRUCTION_PROFILE_BUILDER,
          },
        });
        chatRef.current = chat;
        
        // Initial greeting
        const response: GenerateContentResponse = await chat.sendMessage({ message: "Hello" });
        setMessages([{ role: 'model', text: response.text || '' }]);
      } catch (error) {
        console.error("Chat init error", error);
        setMessages([{ role: 'model', text: "Sorry, I'm having trouble connecting right now. Please try again." }]);
      } finally {
        setIsLoading(false);
      }
    };
    initChat();
  }, []);

  // Auto-scroll
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSend = async () => {
    if (!inputText.trim() || !chatRef.current || isLoading) return;

    const userMessage = inputText;
    setInputText('');
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setIsLoading(true);

    try {
      const response: GenerateContentResponse = await chatRef.current.sendMessage({ message: userMessage });
      setMessages(prev => [...prev, { role: 'model', text: response.text || '' }]);
    } catch (error) {
      console.error("Send message error", error);
      // In a real app, show a toast or error message
    } finally {
      setIsLoading(false);
    }
  };

  const handleFinish = () => {
    const transcript = messages.map(m => `${m.role === 'user' ? 'Candidate' : 'AI'}: ${m.text}`).join('\n');
    onComplete(transcript);
  };

  return (
    <div className="flex flex-col h-[600px] bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
      {/* Header */}
      <div className="p-4 bg-orange-500 text-white flex justify-between items-center">
        <div>
          <h3 className="font-bold text-lg">Profile Builder (Text Chat)</h3>
          <p className="text-sm opacity-90 text-white/90">Ate Anna is ready to help!</p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 bg-gray-50 space-y-4" ref={scrollRef}>
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`flex max-w-[80%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'} items-start gap-2`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                msg.role === 'user' ? 'bg-blue-100 text-blue-600' : 'bg-orange-100 text-orange-600'
              }`}>
                {msg.role === 'user' ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
              </div>
              <div className={`p-3 rounded-2xl text-sm ${
                msg.role === 'user' 
                  ? 'bg-blue-600 text-white rounded-tr-none' 
                  : 'bg-white border border-gray-200 text-gray-800 rounded-tl-none shadow-sm'
              }`}>
                {msg.text}
              </div>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
             <div className="bg-gray-200 rounded-full px-4 py-2 flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-gray-500" />
                <span className="text-xs text-gray-500">Ate Anna is typing...</span>
             </div>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="p-4 bg-white border-t border-gray-200">
        <div className="flex gap-2 mb-4">
          <input
            type="text"
            className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-orange-500 focus:outline-none"
            placeholder="Type your answer here..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            disabled={isLoading}
          />
          <Button onClick={handleSend} disabled={!inputText.trim() || isLoading} className="w-12 px-0 flex items-center justify-center">
            <Send className="w-5 h-5" />
          </Button>
        </div>
        
        <div className="grid grid-cols-2 gap-3">
          <Button variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button variant="secondary" onClick={handleFinish}>
            Finish & Save Profile
          </Button>
        </div>
      </div>
    </div>
  );
};

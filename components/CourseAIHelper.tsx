
import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI, Chat, Type, GenerateContentResponse } from '@google/genai';
import { Course } from '../types';
import { LightbulbIcon, CheckSquareIcon, SendIcon, SparklesIcon } from '../constants';

type AIMode = 'tutor' | 'quiz';

interface Message {
  role: 'user' | 'model';
  text: string;
}

interface QuizQuestion {
    question: string;
    options: string[];
    correct_answer_index: number;
    explanation: string;
}

const CourseAIHelper: React.FC<{ course: Course }> = ({ course }) => {
    const [mode, setMode] = useState<AIMode>('tutor');
    const [messages, setMessages] = useState<Message[]>([]);
    const [chat, setChat] = useState<Chat | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [quizQuestion, setQuizQuestion] = useState<QuizQuestion | null>(null);
    const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
    const [isAnswered, setIsAnswered] = useState(false);

    const chatContainerRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    const systemInstruction = `You are a helpful and patient tutor for a course on "${course.title}". The course content is as follows: "${course.content}". Your role is to answer the user's questions clearly and provide examples when helpful, based only on the provided course content. If a question is outside the scope of this specific course, politely state that you can only answer questions related to the "${course.title}" course material.`;

    useEffect(() => {
        // Reset state when course changes
        setMessages([{ role: 'model', text: `Hi! Ask me anything about ${course.title}.` }]);
        setQuizQuestion(null);
        setSelectedAnswer(null);
        setIsAnswered(false);
        setError(null);
        setIsLoading(true);

        const initializeChat = async () => {
            if (!process.env.API_KEY) {
                setError("API_KEY not configured. AI features are disabled.");
                setIsLoading(false);
                return;
            }
            try {
                const ai = new GoogleGenAI({ 
                    apiKey: process.env.API_KEY,
                    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
                });
                const newChat = ai.chats.create({
                    model: 'gemini-3.6-flash',
                    config: { systemInstruction }
                });
                setChat(newChat);
            } catch (err) {
                console.error("Chat initialization error:", err);
                setError("Failed to initialize AI tutor.");
            } finally {
                setIsLoading(false);
            }
        };

        initializeChat();
    }, [course]);
    
    useEffect(() => {
        chatContainerRef.current?.scrollTo(0, chatContainerRef.current.scrollHeight);
    }, [messages]);

    const handleSendMessage = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        const userInput = formData.get('message') as string;
        if (!userInput.trim() || isLoading || !chat) return;

        event.currentTarget.reset();
        setMessages(prev => [...prev, { role: 'user', text: userInput }]);
        setIsLoading(true);

        try {
            const stream = await chat.sendMessageStream({ message: userInput });
            setMessages(prev => [...prev, { role: 'model', text: '' }]);
            let modelResponse = '';

            for await (const chunk of stream) {
                modelResponse += chunk.text;
                setMessages(prev => {
                    const newMessages = [...prev];
                    newMessages[newMessages.length - 1].text = modelResponse;
                    return newMessages;
                });
            }
        } catch (error) {
            console.error("Error sending message:", error);
            setMessages(prev => [...prev, { role: 'model', text: "Sorry, an error occurred. Please try again." }]);
        } finally {
            setIsLoading(false);
            inputRef.current?.focus();
        }
    };

    const handleGenerateQuiz = async () => {
        setIsLoading(true);
        setError(null);
        setQuizQuestion(null);
        setSelectedAnswer(null);
        setIsAnswered(false);

        if (!process.env.API_KEY) {
            setError("API_KEY not configured. This feature is disabled.");
            setIsLoading(false);
            return;
        }

        try {
            const ai = new GoogleGenAI({ 
                apiKey: process.env.API_KEY,
                httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
            });
            const schema = {
                type: Type.OBJECT,
                properties: {
                    question: { type: Type.STRING },
                    options: { type: Type.ARRAY, items: { type: Type.STRING } },
                    correct_answer_index: { type: Type.INTEGER },
                    explanation: { type: Type.STRING, description: "A brief explanation for why the correct answer is right." }
                },
                required: ["question", "options", "correct_answer_index", "explanation"]
            };

            const response = await ai.models.generateContent({
                model: 'gemini-3.6-flash',
                contents: `Generate one multiple-choice question with 4 options based on this content: "${course.content}"`,
                config: {
                    responseMimeType: "application/json",
                    responseSchema: schema,
                }
            });
            
            const json = JSON.parse(response.text);
            setQuizQuestion(json);

        } catch (err) {
            console.error("Quiz generation error:", err);
            setError("Failed to generate a quiz question. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleAnswerSubmit = (optionIndex: number) => {
        if (isAnswered) return;
        setSelectedAnswer(optionIndex);
        setIsAnswered(true);
    };

    return (
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700 flex flex-col h-full max-h-[80vh]">
            {/* Header Tabs */}
            <div className="flex-shrink-0 border-b border-slate-200 dark:border-slate-700 p-2 flex">
                <button 
                    onClick={() => setMode('tutor')}
                    className={`flex-1 flex items-center justify-center gap-2 p-3 rounded-lg text-sm font-semibold transition-colors ${mode === 'tutor' ? 'bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-300' : 'text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-700'}`}
                >
                    <LightbulbIcon className="w-5 h-5"/> AI Tutor
                </button>
                <button 
                    onClick={() => setMode('quiz')}
                    className={`flex-1 flex items-center justify-center gap-2 p-3 rounded-lg text-sm font-semibold transition-colors ${mode === 'quiz' ? 'bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-300' : 'text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-700'}`}
                >
                   <CheckSquareIcon className="w-5 h-5" /> Knowledge Check
                </button>
            </div>
            
            {/* Body */}
            <div className="flex-1 overflow-y-auto">
                {mode === 'tutor' && (
                    <div className="flex flex-col h-full">
                        <div ref={chatContainerRef} className="flex-1 p-4 space-y-4">
                             {messages.map((msg, index) => (
                                <div key={index} className={`flex items-start gap-2.5 ${msg.role === 'user' ? 'justify-end' : ''}`}>
                                    {msg.role === 'model' && <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-500 flex-shrink-0 shadow-md"></div>}
                                    <div className={`max-w-xs md:max-w-sm p-3 rounded-2xl shadow-sm prose prose-sm prose-invert max-w-none ${msg.role === 'user' ? 'bg-blue-600 text-white rounded-br-none' : 'bg-slate-100 text-slate-800 dark:bg-slate-700 dark:text-slate-200 rounded-bl-none'}`}>
                                        <p className="text-sm" dangerouslySetInnerHTML={{ __html: msg.text.replace(/\n/g, '<br/>') }} />
                                        {isLoading && msg.role === 'model' && messages.length - 1 === index && <span className="inline-block w-1 h-4 bg-slate-500 dark:bg-slate-400 ml-1 animate-pulse"></span>}
                                    </div>
                                </div>
                            ))}
                        </div>
                        <footer className="p-4 border-t border-slate-200 dark:border-slate-700 flex-shrink-0 bg-white dark:bg-slate-800">
                          <form onSubmit={handleSendMessage} className="flex items-center gap-2">
                            <input ref={inputRef} type="text" name="message" placeholder="Ask a question..."
                              className="w-full px-4 py-2 bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500"
                              disabled={isLoading || !chat || !!error} autoComplete="off" />
                            <button type="submit" disabled={isLoading || !chat || !!error}
                              className="p-3 bg-blue-600 text-white rounded-full hover:bg-blue-700 disabled:bg-slate-400 transition-colors" aria-label="Send message">
                              <SendIcon className="w-5 h-5"/>
                            </button>
                          </form>
                           {error && <p className="text-xs text-red-500 mt-2 text-center">{error}</p>}
                        </footer>
                    </div>
                )}
                {mode === 'quiz' && (
                    <div className="p-6 text-center flex flex-col items-center justify-center h-full">
                        {isLoading && <div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-500 rounded-full animate-spin"></div>}
                        {error && <p className="text-red-500">{error}</p>}
                        
                        {!isLoading && !error && !quizQuestion && (
                            <>
                                <h4 className="text-lg font-semibold text-slate-800 dark:text-slate-200 mb-2">Ready to test your knowledge?</h4>
                                <p className="text-slate-500 dark:text-slate-400 mb-6">Click the button below to generate a question based on the course material.</p>
                                <button onClick={handleGenerateQuiz} className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-6 rounded-full transition-colors">
                                    <SparklesIcon className="w-5 h-5"/> Generate Question
                                </button>
                            </>
                        )}

                        {quizQuestion && (
                            <div className="w-full text-left">
                                <p className="font-semibold text-slate-800 dark:text-slate-200 mb-4">{quizQuestion.question}</p>
                                <div className="space-y-3">
                                    {quizQuestion.options.map((option, index) => {
                                        let buttonClass = 'bg-white dark:bg-slate-700 hover:bg-slate-100 dark:hover:bg-slate-600 border-slate-300 dark:border-slate-600';
                                        if(isAnswered) {
                                            if (index === quizQuestion.correct_answer_index) {
                                                buttonClass = 'bg-green-100 border-green-500 text-green-800 dark:bg-green-900/50 dark:border-green-600 dark:text-green-300';
                                            } else if (index === selectedAnswer) {
                                                buttonClass = 'bg-red-100 border-red-500 text-red-800 dark:bg-red-900/50 dark:border-red-600 dark:text-red-300';
                                            }
                                        }

                                        return (
                                            <button key={index} onClick={() => handleAnswerSubmit(index)} disabled={isAnswered}
                                                className={`w-full text-left p-3 border rounded-lg transition-colors text-slate-700 dark:text-slate-300 ${buttonClass}`}>
                                                {option}
                                            </button>
                                        );
                                    })}
                                </div>
                                {isAnswered && (
                                    <div className={`mt-4 p-4 rounded-lg ${selectedAnswer === quizQuestion.correct_answer_index ? 'bg-green-50 dark:bg-green-900/20' : 'bg-red-50 dark:bg-red-900/20'}`}>
                                        <h5 className="font-bold">{selectedAnswer === quizQuestion.correct_answer_index ? 'Correct!' : 'Not Quite'}</h5>
                                        <p className="text-sm mt-1">{quizQuestion.explanation}</p>
                                    </div>
                                )}
                                <button onClick={handleGenerateQuiz} disabled={isLoading} className="w-full mt-6 text-sm text-indigo-600 dark:text-indigo-400 hover:underline font-semibold">
                                    {isLoading ? 'Generating...' : 'Generate a new question'}
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default CourseAIHelper;
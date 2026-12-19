
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality, Blob } from '@google/genai';
import { SparklesIcon, MicrophoneIcon, MicrophoneOffIcon, CloseIcon, PulseIcon } from '../constants';

interface LiveConsultantProps {
    isCompact?: boolean;
}

const LiveConsultant: React.FC<LiveConsultantProps> = ({ isCompact = false }) => {
    const [isActive, setIsActive] = useState(false);
    const [isConnecting, setIsConnecting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [transcription, setTranscription] = useState<string[]>([]);
    
    const audioContextRef = useRef<AudioContext | null>(null);
    const sessionRef = useRef<any>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const nextStartTimeRef = useRef<number>(0);
    const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

    const decode = (base64: string) => {
        const binaryString = atob(base64);
        const bytes = new Uint8Array(binaryString.length);
        for (let i = 0; i < binaryString.length; i++) {
            bytes[i] = binaryString.charCodeAt(i);
        }
        return bytes;
    };

    const encode = (bytes: Uint8Array) => {
        let binary = '';
        for (let i = 0; i < bytes.byteLength; i++) {
            binary += String.fromCharCode(bytes[i]);
        }
        return btoa(binary);
    };

    const decodeAudioData = async (data: Uint8Array, ctx: AudioContext): Promise<AudioBuffer> => {
        const dataInt16 = new Int16Array(data.buffer);
        const buffer = ctx.createBuffer(1, dataInt16.length, 24000);
        const channelData = buffer.getChannelData(0);
        for (let i = 0; i < dataInt16.length; i++) {
            channelData[i] = dataInt16[i] / 32768.0;
        }
        return buffer;
    };

    const createBlob = (data: Float32Array): Blob => {
        const int16 = new Int16Array(data.length);
        for (let i = 0; i < data.length; i++) {
            int16[i] = data[i] * 32768;
        }
        return {
            data: encode(new Uint8Array(int16.buffer)),
            mimeType: 'audio/pcm;rate=16000',
        };
    };

    const stopSession = useCallback(() => {
        if (sessionRef.current) {
            sessionRef.current.close();
            sessionRef.current = null;
        }
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(t => t.stop());
            streamRef.current = null;
        }
        sourcesRef.current.forEach(s => s.stop());
        sourcesRef.current.clear();
        setIsActive(false);
        setIsConnecting(false);
    }, []);

    const startConsultation = async () => {
        if (!process.env.API_KEY) {
            setError("API Key not found.");
            return;
        }

        setIsConnecting(true);
        setError(null);
        setTranscription([]);

        try {
            const ai = new GoogleGenAI({ 
                apiKey: process.env.API_KEY,
                httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
            });
            const inputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
            const outputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
            audioContextRef.current = outputAudioContext;

            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            streamRef.current = stream;

            const sessionPromise = ai.live.connect({
                model: 'gemini-3.1-flash-live-preview',
                callbacks: {
                    onopen: () => {
                        setIsConnecting(false);
                        setIsActive(true);
                        
                        const source = inputAudioContext.createMediaStreamSource(stream);
                        const scriptProcessor = inputAudioContext.createScriptProcessor(4096, 1, 1);
                        
                        scriptProcessor.onaudioprocess = (e) => {
                            const inputData = e.inputBuffer.getChannelData(0);
                            const pcmBlob = createBlob(inputData);
                            sessionPromise.then(session => {
                                session.sendRealtimeInput({ media: pcmBlob });
                            });
                        };
                        
                        source.connect(scriptProcessor);
                        scriptProcessor.connect(inputAudioContext.destination);
                    },
                    onmessage: async (message: LiveServerMessage) => {
                        if (message.serverContent?.outputTranscription) {
                            const text = message.serverContent.outputTranscription.text;
                            setTranscription(prev => [...prev.slice(-4), `Architect: ${text}`]);
                        }
                        
                        const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
                        if (base64Audio) {
                            const buffer = await decodeAudioData(decode(base64Audio), outputAudioContext);
                            const source = outputAudioContext.createBufferSource();
                            source.buffer = buffer;
                            source.connect(outputAudioContext.destination);
                            
                            const now = outputAudioContext.currentTime;
                            const startTime = Math.max(now, nextStartTimeRef.current);
                            source.start(startTime);
                            nextStartTimeRef.current = startTime + buffer.duration;
                            
                            sourcesRef.current.add(source);
                            source.onended = () => sourcesRef.current.delete(source);
                        }

                        if (message.serverContent?.interrupted) {
                            sourcesRef.current.forEach(s => s.stop());
                            sourcesRef.current.clear();
                            nextStartTimeRef.current = 0;
                        }
                    },
                    onerror: (e) => {
                        console.error("Live API Error:", e);
                        setError("Neural link unstable. Recalibrating...");
                        stopSession();
                    },
                    onclose: () => stopSession()
                },
                config: {
                    responseModalities: [Modality.AUDIO],
                    speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Puck' } } },
                    systemInstruction: "You are Anthony's Senior Lead Architect Consultant. You are expert in full-stack engineering, cloud architecture, and UI/UX. Your goal is to talk to visitors about their project ideas, provide architectural feedback, and explain why Anthony is the right engineer to build it. Keep responses concise and spoken-word friendly. Be technical, authoritative, yet helpful.",
                    outputAudioTranscription: {},
                }
            });

            sessionRef.current = await sessionPromise;

        } catch (err) {
            console.error(err);
            setError("Access denied. Check microphone permissions.");
            setIsConnecting(false);
        }
    };

    return (
        <div className={`flex flex-col items-center justify-center relative overflow-hidden transition-all ${
            isCompact ? 'p-4 sm:p-6 min-h-[360px]' : 'h-full p-6 bg-slate-50 dark:bg-slate-950'
        }`}>
            {/* Visualizer Background */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-20">
                <div className={`${isCompact ? 'w-[280px] h-[280px]' : 'w-[500px] h-[500px]'} rounded-full border border-indigo-500/20 transition-all duration-1000 ${isActive ? 'scale-150 animate-pulse' : 'scale-100'}`}></div>
                <div className={`absolute ${isCompact ? 'w-[180px] h-[180px]' : 'w-[300px] h-[300px]'} rounded-full border border-purple-500/10 transition-all duration-700 ${isActive ? 'scale-125 animate-pulse-slow' : 'scale-90'}`}></div>
            </div>

            <div className="max-w-2xl w-full text-center relative z-10">
                <div className={`inline-flex items-center gap-2 px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 rounded-full ${
                    isCompact ? 'mb-3' : 'mb-8'
                }`}>
                    <PulseIcon className={`w-4 h-4 text-indigo-500 ${isActive ? 'animate-pulse' : ''}`} />
                    <span className="text-[9px] font-black uppercase tracking-[0.25em] text-indigo-600 dark:text-indigo-400">Live_Voice_Node_0x4F</span>
                </div>
                
                <h1 className={`font-black tracking-tight mb-2 ${
                    isCompact ? 'text-2xl sm:text-3xl' : 'text-4xl sm:text-6xl text-slate-900 dark:text-white mb-6'
                }`}>
                    TALK TO THE <span className="text-indigo-600">ARCHITECT</span>
                </h1>
                
                <p className={`text-slate-600 dark:text-slate-400 mx-auto leading-relaxed ${
                    isCompact ? 'text-xs max-w-sm mb-6' : 'text-lg mb-12 max-w-lg'
                }`}>
                    Initiate a real-time voice briefing with my AI Lead Architect to discuss project scope, technical stack feasibility, and strategic implementation.
                </p>

                <div className="flex flex-col items-center gap-6">
                    {!isActive ? (
                        <button
                            onClick={startConsultation}
                            disabled={isConnecting}
                            className={`group relative flex items-center justify-center rounded-full transition-all duration-500 ${
                                isCompact ? 'w-20 h-20' : 'w-24 h-24'
                            } ${isConnecting ? 'bg-slate-200 dark:bg-slate-800' : 'bg-indigo-600 hover:bg-indigo-500 hover:scale-110 shadow-2xl shadow-indigo-500/40'}`}
                        >
                            {isConnecting ? (
                                <div className="w-7 h-7 border-3 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin"></div>
                            ) : (
                                <MicrophoneIcon className={`${isCompact ? 'w-8 h-8' : 'w-10 h-10'} text-white`} />
                            )}
                            <span className="absolute top-full mt-3 text-[9px] font-black uppercase tracking-[0.3em] text-slate-400 group-hover:text-indigo-500 transition-colors">
                                {isConnecting ? 'Connecting...' : 'Start Briefing'}
                            </span>
                        </button>
                    ) : (
                        <div className="space-y-6 w-full max-w-md mx-auto">
                            <div className="flex items-center justify-center gap-6">
                                <div className="flex flex-col items-center">
                                    <div className="flex gap-1 h-10 items-end mb-2">
                                        {[...Array(12)].map((_, i) => (
                                             <div key={i} className="w-1.5 bg-indigo-500 rounded-full animate-voice-bar" style={{ height: `${Math.random() * 100}%`, animationDelay: `${i * 0.1}s` }}></div>
                                        ))}
                                    </div>
                                    <span className="text-[9px] font-mono text-indigo-500 font-bold">VOICE_INPUT_ACTIVE</span>
                                </div>
                                <button
                                    onClick={stopSession}
                                    className="w-12 h-12 bg-red-500 hover:bg-red-400 rounded-full flex items-center justify-center shadow-xl transition-all hover:scale-110 text-white"
                                    title="End Consultation"
                                >
                                    <CloseIcon className="w-5 h-5 text-white" />
                                </button>
                            </div>
                            
                            <div className="bg-slate-900/10 dark:bg-black/40 backdrop-blur-md rounded-2xl p-4 border border-slate-200 dark:border-white/10 h-28 flex flex-col justify-end overflow-hidden text-left">
                                {transcription.map((line, i) => (
                                    <p key={i} className="text-xs font-mono text-slate-600 dark:text-slate-300 mb-1 last:text-indigo-600 dark:last:text-indigo-400 last:font-bold opacity-90 truncate">
                                        {line}
                                    </p>
                                ))}
                                {transcription.length === 0 && (
                                    <p className="text-slate-400 italic text-xs animate-pulse text-center">Awaiting your voice input...</p>
                                )}
                            </div>
                        </div>
                    )}
                </div>

                {error && (
                    <div className="mt-8 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-500 text-xs font-bold uppercase tracking-widest animate-shake">
                        {error}
                    </div>
                )}
            </div>

            <style>{`
                @keyframes voice-bar {
                    0%, 100% { height: 10%; }
                    50% { height: 100%; }
                }
                .animate-voice-bar {
                    animation: voice-bar 0.8s ease-in-out infinite;
                }
                .animate-shake {
                    animation: shake 0.5s cubic-bezier(.36,.07,.19,.97) both;
                }
                @keyframes shake {
                    10%, 90% { transform: translate3d(-1px, 0, 0); }
                    20%, 80% { transform: translate3d(2px, 0, 0); }
                    30%, 50%, 70% { transform: translate3d(-4px, 0, 0); }
                    40%, 60% { transform: translate3d(4px, 0, 0); }
                }
            `}</style>
        </div>
    );
};

export default LiveConsultant;

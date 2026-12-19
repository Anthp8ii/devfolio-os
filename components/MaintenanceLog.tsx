
import React, { useState, useEffect } from 'react';
import { GoogleGenAI } from '@google/genai';

const MaintenanceLog: React.FC = () => {
    const [logs, setLogs] = useState<string[]>(["SYSTEM_INITIALIZED", "KERNEL_UPLINK_ESTABLISHED"]);

    // AI Log Generation
    useEffect(() => {
        if (!process.env.API_KEY) return;

        const generateLog = async () => {
            try {
                const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
                const response = await ai.models.generateContent({
                    model: 'gemini-3-flash-preview',
                    contents: "Generate a cryptic, high-tech, cyberpunk system log message (max 6 words). Examples: 'NEURAL_HANDSHAKE_COMPLETE', 'OPTIMIZING_V8_TURBINES'. Uppercase only.",
                });
                const text = response.text?.trim() || 'DATA_STREAM_ACTIVE';
                setLogs(prev => [...prev.slice(-5), text]); // Keep last 6 logs
            } catch (e) {
                // Silent fail to maintain UI stability
            }
        };

        // Generate a log every 4 seconds
        const interval = setInterval(generateLog, 4000);
        generateLog(); // Initial call

        return () => clearInterval(interval);
    }, []);

    return (
        <div className="bg-slate-100 dark:bg-black/40 rounded-2xl p-4 font-mono text-[9px] border border-slate-200 dark:border-white/5 h-full flex flex-col justify-end overflow-hidden relative group">
             {/* Gradient fade at top */}
             <div className="absolute top-0 left-0 w-full h-8 bg-gradient-to-b from-slate-50 dark:from-slate-900 to-transparent opacity-90 z-10"></div>
            
            <div className="flex items-center justify-between mb-2 text-indigo-600 dark:text-indigo-500 font-bold opacity-80 z-20 border-b border-indigo-500/10 pb-1">
                <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse"></span>
                    KERNEL_STREAM_ACTIVE
                </div>
                <span className="text-[7px] opacity-50">V_2.0.4</span>
            </div>
            
            <div className="space-y-1 relative z-0">
                {logs.map((log, i) => (
                    <div key={i} className={`flex gap-3 transition-opacity duration-500 ${i === logs.length - 1 ? 'text-slate-900 dark:text-white font-bold opacity-100' : 'text-slate-500 dark:text-slate-600 opacity-60'}`}>
                        <span className="opacity-30 select-none">::</span>
                        <span className={`truncate ${i === logs.length - 1 ? 'animate-pulse' : ''}`}>{log}</span>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default MaintenanceLog;

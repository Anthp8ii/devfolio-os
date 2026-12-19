import React, { useEffect, useCallback } from 'react';
import { GoogleGenAI } from '@google/genai';
import { GlobeIcon } from '../constants';

const NetworkWidget: React.FC<{ onShowToast: (message: string) => void }> = ({ onShowToast }) => {

    const generateAlert = useCallback(async () => {
        if (!process.env.API_KEY) {
            console.warn("API_KEY not configured. Network alerts disabled.");
            return;
        }
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            const response = await ai.models.generateContent({
                model: 'gemini-3-flash-preview',
                contents: "Generate a short, fictional, slightly technical system security alert for a network monitoring widget. Make it sound plausible but not overly alarming. For example: 'Anomalous traffic pattern detected from a new region. Monitoring...' or 'High-latency packets rerouted through secondary node.'",
            });
            const text = response.text;
            if (text) {
              onShowToast(text);
            }
        } catch (err) {
            console.error("Failed to generate network alert:", err);
            // Don't show an error to the user, just fail silently.
        }
    }, [onShowToast]);
    
    useEffect(() => {
        // Generate an alert shortly after the component mounts
        const initialTimeout = setTimeout(() => {
            generateAlert();
        }, 5000); // 5 seconds after mount

        const interval = setInterval(() => {
            generateAlert();
        }, 45000); // then every 45 seconds

        return () => {
            clearTimeout(initialTimeout);
            clearInterval(interval);
        };
    }, [generateAlert]);

    return (
        <div className="network-widget fixed bottom-16 left-4 z-50 p-4 bg-slate-800/50 backdrop-blur-md rounded-xl shadow-2xl border border-white/10 w-64 h-48 hidden md:block">
            <h4 className="text-sm font-bold text-slate-200 mb-2">Global Network Activity</h4>
            <div className="relative w-full h-full flex items-center justify-center">
                <GlobeIcon className="w-24 h-24 text-cyan-400/50 animate-pulse-slow" />
                <div className="absolute inset-0">
                    {Array.from({ length: 8 }).map((_, i) => (
                      <div key={i} className="globe-beam" style={{ '--angle': `${i * 45}deg`, '--delay': `${i * 0.2}s` } as React.CSSProperties}></div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default NetworkWidget;
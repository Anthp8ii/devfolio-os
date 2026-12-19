
import React, { useState, useCallback } from 'react';
import { GoogleGenAI } from '@google/genai';
import { Volume2Icon } from '../../constants';

interface SpeakButtonProps {
    text: string;
    className?: string;
}

const SpeakButton: React.FC<SpeakButtonProps> = ({ text, className = "" }) => {
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const decode = (base64: string) => {
        const binaryString = atob(base64);
        const len = binaryString.length;
        const bytes = new Uint8Array(len);
        for (let i = 0; i < len; i++) {
            bytes[i] = binaryString.charCodeAt(i);
        }
        return bytes;
    };

    const decodeAudioData = async (
        data: Uint8Array,
        ctx: AudioContext,
        sampleRate: number,
        numChannels: number,
    ): Promise<AudioBuffer> => {
        const dataInt16 = new Int16Array(data.buffer);
        const frameCount = dataInt16.length / numChannels;
        const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

        for (let channel = 0; channel < numChannels; channel++) {
            const channelData = buffer.getChannelData(channel);
            for (let i = 0; i < frameCount; i++) {
                channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
            }
        }
        return buffer;
    };

    const handleSpeak = useCallback(async () => {
        if (isSpeaking || isLoading || !process.env.API_KEY) return;

        setIsLoading(true);
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            const response = await ai.models.generateContent({
                model: "gemini-2.5-flash-preview-tts",
                contents: [{ parts: [{ text: `Read this technical briefing clearly: ${text}` }] }],
                config: {
                    responseModalities: ['AUDIO'],
                    speechConfig: {
                        voiceConfig: {
                            prebuiltVoiceConfig: { voiceName: 'Zephyr' },
                        },
                    },
                },
            });

            const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
            if (base64Audio) {
                const outputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
                const audioBuffer = await decodeAudioData(
                    decode(base64Audio),
                    outputAudioContext,
                    24000,
                    1,
                );
                const source = outputAudioContext.createBufferSource();
                source.buffer = audioBuffer;
                source.connect(outputAudioContext.destination);
                source.onended = () => setIsSpeaking(false);
                
                setIsSpeaking(true);
                source.start();
            }
        } catch (error) {
            console.error("TTS Synthesis Error:", error);
        } finally {
            setIsLoading(false);
        }
    }, [text, isSpeaking, isLoading]);

    return (
        <button
            onClick={handleSpeak}
            disabled={isLoading}
            className={`group/speak relative p-2 rounded-full transition-all duration-300 ${
                isSpeaking ? 'bg-indigo-600 text-white shadow-[0_0_15px_rgba(79,70,229,0.5)] scale-110' : 
                'bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-indigo-500'
            } ${className}`}
            title="Neural Audio Uplink"
        >
            {isLoading ? (
                <div className="w-4 h-4 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
            ) : (
                <>
                    <Volume2Icon className={`w-4 h-4 ${isSpeaking ? 'animate-pulse' : ''}`} />
                    {isSpeaking && (
                        <span className="absolute inset-0 rounded-full border-2 border-indigo-500 animate-ping opacity-20"></span>
                    )}
                </>
            )}
        </button>
    );
};

export default SpeakButton;

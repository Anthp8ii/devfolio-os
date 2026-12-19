import React, { useState, useEffect, useCallback } from 'react';
import { GoogleGenAI, Type } from '@google/genai';
import { GeneratedCourse } from '../types';
import { CloseIcon, GoogleDriveIcon, FolderIcon, SparklesIcon } from '../constants';

declare const google: any;
declare const gapi: any;

interface GoogleDriveCourseModalProps {
    isOpen: boolean;
    onClose: () => void;
    onCourseGenerated: (course: GeneratedCourse) => void;
}

type Status = 'initial' | 'authenticating' | 'authenticated' | 'fetching' | 'processing' | 'generating' | 'error';
type ConfigStatus = 'ok' | 'missing_client_id' | 'missing_api_key';

const GoogleDriveCourseModal: React.FC<GoogleDriveCourseModalProps> = ({ isOpen, onClose, onCourseGenerated }) => {
    const [status, setStatus] = useState<Status>('initial');
    const [error, setError] = useState<string | null>(null);
    const [tokenClient, setTokenClient] = useState<any>(null);
    const [folders, setFolders] = useState<any[]>([]);
    const [configStatus, setConfigStatus] = useState<ConfigStatus>('ok');

    const gapiReady = useCallback(() => {
        // Fix: Cast window to any to access gapi property which is not defined on the standard Window type.
        if (!(window as any).gapi) return;
        // Fix: Cast window to any to access gapi property which is not defined on the standard Window type.
        (window as any).gapi.client.init({
            discoveryDocs: ['https://www.googleapis.com/discovery/v1/apis/drive/v3/rest'],
        }).catch((err: any) => {
            setError('Could not initialize Google Drive client.');
            setStatus('error');
        });
    }, []);

    useEffect(() => {
        if (!isOpen) {
            // Reset state on close
            setStatus('initial');
            setError(null);
            setFolders([]);
            setConfigStatus('ok');
            return;
        };
        
        if (!process.env.GOOGLE_OAUTH_CLIENT_ID) {
            setConfigStatus('missing_client_id');
            setStatus('error');
            setError("Google OAuth Client ID is not configured. This feature is disabled.");
            return;
        }
        
        if (!process.env.API_KEY) {
            setConfigStatus('missing_api_key');
        } else {
            setConfigStatus('ok');
        }
        
        const gisScript = document.querySelector('script[src="https://accounts.google.com/gsi/client"]') as (HTMLScriptElement | null);
        const gapiScript = document.querySelector('script[src="https://apis.google.com/js/api.js"]') as (HTMLScriptElement | null);
        
        const initializeClients = () => {
            const currentGapi = (window as any).gapi;
            const currentGoogle = (window as any).google;

             // GAPI
            if(currentGapi) {
                 currentGapi.load('client', gapiReady);
            }
           
            // GIS
            if(currentGoogle && currentGoogle.accounts && currentGoogle.accounts.oauth2) {
                const client = currentGoogle.accounts.oauth2.initTokenClient({
                    client_id: process.env.GOOGLE_OAUTH_CLIENT_ID,
                    scope: 'https://www.googleapis.com/auth/drive.readonly',
                    callback: async (tokenResponse: any) => {
                        if (tokenResponse.error) {
                            setError(tokenResponse.error);
                            setStatus('error');
                        } else {
                            setStatus('authenticated');
                            await fetchFolders();
                        }
                    },
                });
                setTokenClient(client);
            }
        };
        
        const checkAndInit = () => {
            if ((window as any).gapi && (window as any).google) {
                initializeClients();
            }
        };

        if (gapiScript && gisScript) {
            gapiScript.onload = checkAndInit;
            gisScript.onload = checkAndInit;
        }

        checkAndInit();

    }, [isOpen, gapiReady]);
    
    const handleAuthClick = () => {
        setStatus('authenticating');
        if (tokenClient) {
            tokenClient.requestAccessToken();
        } else {
             setError("Google client is not ready. Please try again in a moment.");
             setStatus('error');
        }
    };

    const fetchFolders = async () => {
        if (!(window as any).gapi) return;
        setStatus('fetching');
        try {
            const response = await (window as any).gapi.client.drive.files.list({
                q: "mimeType='application/vnd.google-apps.folder' and 'root' in parents and trashed = false",
                fields: 'files(id, name)',
            });
            setFolders(response.result.files);
            setStatus('authenticated');
        } catch (err) {
            setError('Failed to fetch folders from Google Drive.');
            setStatus('error');
        }
    };

    const handleSelectFolder = async (folderId: string) => {
        if (!(window as any).gapi) return;
        if (configStatus === 'missing_api_key') {
            setError("Course generation failed. A Gemini API Key is required for this step but was not found. Please ensure the API_KEY environment variable is set correctly.");
            setStatus('error');
            return;
        }
        
        try {
            setStatus('processing');
            // 1. Fetch files in the folder
            const filesResponse = await (window as any).gapi.client.drive.files.list({
                q: `'${folderId}' in parents and trashed = false`,
                fields: 'files(id, name, mimeType)',
            });
            const files = filesResponse.result.files;

            if (files.length === 0) {
                setError("The selected folder is empty. Please choose a folder with content.");
                setStatus('authenticated'); // Go back to folder selection
                return;
            }

            const contentParts: any[] = [];
            
            // 2. Process files and build content parts for Gemini
            for (const file of files) {
                if (file.mimeType.startsWith('image/')) {
                    const res = await (window as any).gapi.client.drive.files.get({ fileId: file.id, alt: 'media' });
                    const blob = new Blob([res.body], { type: file.mimeType });
                    const reader = new FileReader();
                    const base64String = await new Promise<string>((resolve, reject) => {
                        reader.onload = () => resolve((reader.result as string).split(',')[1]);
                        reader.onerror = error => reject(error);
                        reader.readAsDataURL(blob);
                    });
                    contentParts.push({ inlineData: { mimeType: file.mimeType, data: base64String }});
                    contentParts.push({ text: `\n\nImage reference: ${file.name}\n\n` });
                } else if (file.mimeType === 'application/vnd.google-apps.document') {
                    const res = await (window as any).gapi.client.drive.files.export({ fileId: file.id, mimeType: 'text/plain' });
                    contentParts.push({ text: `\n\n--- Content from ${file.name} ---\n${res.body}\n--- End of content ---` });
                } else if (file.mimeType.startsWith('text/')) {
                    const res = await (window as any).gapi.client.drive.files.get({ fileId: file.id, alt: 'media' });
                    contentParts.push({ text: `\n\n--- Content from ${file.name} ---\n${res.body}\n--- End of content ---` });
                } else {
                     contentParts.push({ text: `\n\n[Unsupported File: ${file.name} (${file.mimeType})]` });
                }
            }
            
            setStatus('generating');
            // 3. Call Gemini API to generate the course
            const ai = new GoogleGenAI({ 
                apiKey: process.env.API_KEY,
                httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
            });

            const response = await ai.models.generateContent({
                model: 'gemini-3.6-flash',
                contents: { parts: contentParts },
                config: {
                    systemInstruction: "You are an expert instructional designer. Create a comprehensive training course from the provided materials. The materials include text excerpts and images from a user's folder. Structure the output as a JSON object with a title, description, and modules. Each module should have a title, learning content formatted in markdown, and a multiple-choice quiz question with an explanation.",
                    responseMimeType: 'application/json',
                    responseSchema: {
                        type: Type.OBJECT,
                        properties: {
                          title: { type: Type.STRING, description: "A creative and relevant title for the entire course." },
                          description: { type: Type.STRING, description: "A one-paragraph overview of what the course covers." },
                          modules: {
                            type: Type.ARRAY, description: "A list of learning modules.",
                            items: {
                              type: Type.OBJECT,
                              properties: {
                                title: { type: Type.STRING },
                                content: { type: Type.STRING, description: "Learning content in markdown format." },
                                quiz: {
                                  type: Type.OBJECT,
                                  properties: {
                                    question: { type: Type.STRING },
                                    options: { type: Type.ARRAY, items: { type: Type.STRING } },
                                    correct_answer_index: { type: Type.INTEGER },
                                    explanation: { type: Type.STRING },
                                  },
                                  required: ["question", "options", "correct_answer_index", "explanation"],
                                }
                              },
                              required: ["title", "content", "quiz"],
                            }
                          }
                        },
                        required: ["title", "description", "modules"],
                    },
                },
            });
            const text = response.text;
            if (!text) throw new Error("No course data returned from AI");
            const courseData = JSON.parse(text);
            onCourseGenerated(courseData);

        } catch (err: any) {
            console.error("Course generation process error:", err);
            setError(`An error occurred: ${err.message || 'Please try again.'}`);
            setStatus('error');
        }
    };
    
    if (!isOpen) return null;

    const renderContent = () => {
        switch (status) {
            case 'initial':
                return (
                    <div className="text-center">
                        <GoogleDriveIcon className="w-24 h-24 mx-auto text-slate-500 mb-4" />
                        <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200">Create a Course from Google Drive</h3>
                        <p className="text-slate-600 dark:text-slate-400 my-4">Connect your Google Drive account to select a folder. The app will use its contents (docs, text, images) to generate a unique training course with AI.</p>
                        <button onClick={handleAuthClick} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-full transition-colors">Connect to Google Drive</button>
                        {configStatus === 'missing_api_key' && (
                            <div className="mt-4 p-3 bg-yellow-100 dark:bg-yellow-900/30 border border-yellow-300 dark:border-yellow-700 rounded-lg text-xs text-yellow-800 dark:text-yellow-300 text-left">
                                <strong>Note:</strong> A Gemini API Key is not detected. You will be able to connect your Google account and browse folders, but course generation will be disabled.
                            </div>
                        )}
                    </div>
                );
            case 'authenticating':
            case 'fetching':
                 return <div className="text-center"><div className="w-10 h-10 border-4 border-slate-200 border-t-blue-500 rounded-full animate-spin mx-auto"></div><p className="mt-4 text-slate-500">Connecting to Google Drive...</p></div>
            case 'authenticated':
                return (
                    <div>
                        <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200 mb-4">Select a Folder</h3>
                         {configStatus === 'missing_api_key' && (
                            <div className="mb-4 p-2 bg-yellow-100 dark:bg-yellow-900/30 border border-yellow-300 dark:border-yellow-700 rounded-lg text-xs text-yellow-800 dark:text-yellow-300 text-left">
                                <strong>Warning:</strong> API Key not found. Course generation will fail if you proceed.
                            </div>
                        )}
                        <div className="space-y-2 max-h-64 overflow-y-auto pr-2">
                           {folders.map(folder => (
                                <button key={folder.id} onClick={() => handleSelectFolder(folder.id)} className="w-full flex items-center gap-3 p-3 rounded-lg text-left bg-slate-100 dark:bg-slate-800 hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-colors">
                                    <FolderIcon className="w-6 h-6 text-blue-500 flex-shrink-0" />
                                    <span className="truncate">{folder.name}</span>
                                </button>
                           ))}
                           {folders.length === 0 && <p className="text-slate-500 text-center">No folders found in your root directory.</p>}
                        </div>
                    </div>
                );
            case 'processing':
            case 'generating':
                return (
                    <div className="text-center">
                        <SparklesIcon className="w-16 h-16 mx-auto text-blue-500 animate-pulse-slow mb-4" />
                        <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200">{status === 'processing' ? 'Processing Files...' : 'Generating Course...'}</h3>
                        <p className="text-slate-600 dark:text-slate-400 mt-2">The AI is working its magic. This may take a moment.</p>
                    </div>
                )
            case 'error':
                 return (
                    <div className="text-center text-red-500">
                        <h3 className="font-bold">An Error Occurred</h3>
                        <p className="text-sm mt-2">{error}</p>
                        <button
                            onClick={() => {
                                if (configStatus === 'missing_client_id') {
                                    onClose();
                                } else {
                                    setStatus('initial');
                                    setError(null);
                                }
                            }}
                            className="mt-4 bg-slate-600 hover:bg-slate-700 text-white font-bold py-2 px-6 rounded-full">
                            {configStatus === 'missing_client_id' ? 'Close' : 'Try Again'}
                        </button>
                    </div>
                 );
        }
    }

    return (
        <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4 transition-opacity duration-300 animate-fade-in" onClick={onClose} role="dialog" aria-modal="true">
            <div className="relative bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-lg transform transition-all duration-300 animate-slide-up" onClick={(e) => e.stopPropagation()}>
                <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 z-10" aria-label="Close modal">
                    <CloseIcon className="w-7 h-7" />
                </button>
                <div className="p-8 min-h-[300px] flex items-center justify-center">
                    {renderContent()}
                </div>
            </div>
        </div>
    );
};

export default GoogleDriveCourseModal;
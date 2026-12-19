
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
    BellIcon, 
    InfoIcon, 
    CheckCircleIcon, 
    AlertTriangleIcon, 
    CpuChipIcon,
    ZapIcon,
    ActivityIcon
} from '../constants';

interface Notification {
    id: string;
    title: string;
    message: string;
    type: 'info' | 'success' | 'warning' | 'system';
    timestamp: Date;
}

const NotificationCenter: React.FC = () => {
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [isOpen, setIsOpen] = useState(false);

    const addNotification = (notif: Omit<Notification, 'id' | 'timestamp'>) => {
        const newNotif = {
            ...notif,
            id: Math.random().toString(36).substr(2, 9),
            timestamp: new Date()
        };
        setNotifications(prev => [newNotif, ...prev].slice(0, 20));
    };

    // Simulate live activity
    useEffect(() => {
        const events = [
            { title: "Neural Sync", message: "Optimized 42 data vectors in core memory.", type: "system" },
            { title: "GitHub Update", message: "New commit detected in 'DevFolio-OS' repository.", type: "success" },
            { title: "Security Scan", message: "Firewall integrity verified. 0 threats detected.", type: "info" },
            { title: "System Load", message: "Neural processing at 84% capacity.", type: "warning" },
            { title: "Persona Shift", message: "UI adaptation complete for current user profile.", type: "system" },
            { title: "Package Install", message: "D3.js integration successful.", type: "success" }
        ];

        const interval = setInterval(() => {
            if (Math.random() > 0.7) {
                const event = events[Math.floor(Math.random() * events.length)];
                addNotification(event as any);
            }
        }, 15000);

        return () => clearInterval(interval);
    }, []);

    const getIcon = (type: string) => {
        switch (type) {
            case 'success': return <CheckCircleIcon className="w-4 h-4 text-green-500" />;
            case 'warning': return <AlertTriangleIcon className="w-4 h-4 text-amber-500" />;
            case 'system': return <CpuChipIcon className="w-4 h-4 text-indigo-500" />;
            default: return <InfoIcon className="w-4 h-4 text-blue-500" />;
        }
    };

    return (
        <div className="relative">
            <button 
                onClick={() => setIsOpen(!isOpen)}
                className={`p-2 rounded-lg transition-all relative ${isOpen ? 'bg-white/10 text-white' : 'text-white/60 hover:text-white'}`}
            >
                <BellIcon className="w-5 h-5" />
                {notifications.length > 0 && (
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-slate-900"></span>
                )}
            </button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        className="absolute bottom-14 right-0 w-80 max-h-[500px] bg-slate-900/95 backdrop-blur-2xl border border-white/10 rounded-3xl shadow-2xl overflow-hidden flex flex-col z-[100]"
                    >
                        <div className="p-6 border-b border-white/5 flex justify-between items-center">
                            <div className="flex items-center gap-3">
                                <ActivityIcon className="w-4 h-4 text-indigo-400" />
                                <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-white">Live Activity</h3>
                            </div>
                            <button 
                                onClick={() => setNotifications([])}
                                className="text-[8px] font-black uppercase text-slate-500 hover:text-white transition-colors"
                            >
                                Clear All
                            </button>
                        </div>

                        <div className="flex-grow overflow-y-auto custom-scrollbar p-4 space-y-3">
                            {notifications.length === 0 ? (
                                <div className="py-12 flex flex-col items-center justify-center text-center">
                                    <ZapIcon className="w-8 h-8 text-slate-700 mb-4" />
                                    <p className="text-[10px] font-bold uppercase text-slate-600 tracking-widest">No Active Signals</p>
                                </div>
                            ) : (
                                notifications.map(notif => (
                                    <div key={notif.id} className="p-4 bg-white/5 border border-white/5 rounded-2xl hover:bg-white/10 transition-all group">
                                        <div className="flex items-start gap-3">
                                            <div className="mt-0.5">{getIcon(notif.type)}</div>
                                            <div className="flex-grow">
                                                <div className="flex justify-between items-start mb-1">
                                                    <h4 className="text-[10px] font-black uppercase text-white tracking-wider">{notif.title}</h4>
                                                    <span className="text-[8px] font-mono text-slate-500">
                                                        {notif.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                    </span>
                                                </div>
                                                <p className="text-[11px] text-slate-400 leading-relaxed">
                                                    {notif.message}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>

                        <div className="p-4 bg-black/20 border-t border-white/5 text-center">
                            <span className="text-[8px] font-mono text-slate-600 uppercase tracking-widest">Telemetry Stream Active</span>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default NotificationCenter;

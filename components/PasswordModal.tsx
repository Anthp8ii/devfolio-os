import React, { useState } from 'react';
import { CloseIcon } from '../constants';

interface PasswordModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

const PasswordModal: React.FC<PasswordModalProps> = ({ isOpen, onClose, onSuccess }) => {
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    if (!isOpen) return null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        // Simulate async check
        setTimeout(() => {
            if (password === process.env.ADMIN_PASSWORD) {
                onSuccess();
            } else {
                setError('Incorrect password. Please try again.');
            }
            setIsLoading(false);
        }, 500);
    };

    return (
        <div
            className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4 transition-opacity duration-300 animate-fade-in"
            onClick={onClose}
            role="dialog"
            aria-modal="true"
        >
            <div
                className="relative bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-sm transform transition-all duration-300 animate-slide-up"
                onClick={(e) => e.stopPropagation()}
            >
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 z-10"
                    aria-label="Close modal"
                >
                    <CloseIcon className="w-7 h-7" />
                </button>
                <form onSubmit={handleSubmit} className="p-8">
                    <h2 className="text-2xl font-bold text-center text-slate-900 dark:text-slate-100 mb-4">
                        Admin Access
                    </h2>
                    <p className="text-center text-slate-600 dark:text-slate-400 mb-6">
                        Enter the password to create a new article.
                    </p>
                    
                    <div>
                        <label htmlFor="password-admin" className="sr-only">Password</label>
                        <input
                            id="password-admin"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full px-4 py-3 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="Password"
                            autoFocus
                        />
                    </div>

                    {error && <p className="text-red-500 text-sm text-center mt-4">{error}</p>}
                    
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full mt-6 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition-colors disabled:bg-slate-400"
                    >
                        {isLoading ? 'Verifying...' : 'Authorize'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default PasswordModal;

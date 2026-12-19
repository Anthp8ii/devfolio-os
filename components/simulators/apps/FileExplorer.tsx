import React from 'react';

const FileExplorerIcon: React.FC<{ type: 'folder' | 'file'; className?: string }> = ({ type, className }) => (
  <span className={`text-2xl ${className}`}>{type === 'folder' ? '📁' : '📄'}</span>
);

const FileExplorerApp: React.FC = () => {
    return (
        <div className="flex h-full bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200">
            {/* Sidebar */}
            <div className="w-48 bg-slate-300 dark:bg-slate-900/50 p-2 flex-shrink-0">
                <h3 className="font-bold px-2 mb-2">Favorites</h3>
                <ul>
                    <li className="p-2 rounded-md bg-blue-500/20 text-blue-800 dark:text-blue-300">Desktop</li>
                    <li className="p-2 rounded-md hover:bg-slate-400/20">Documents</li>
                    <li className="p-2 rounded-md hover:bg-slate-400/20">Downloads</li>
                    <li className="p-2 rounded-md hover:bg-slate-400/20">Pictures</li>
                </ul>
            </div>
            {/* Main Content */}
            <div className="flex-1 p-4 grid grid-cols-4 gap-4 content-start">
                 <div className="flex flex-col items-center p-2 rounded-md hover:bg-blue-500/10">
                    <FileExplorerIcon type="folder" />
                    <span className="text-xs mt-1 text-center">Projects</span>
                </div>
                 <div className="flex flex-col items-center p-2 rounded-md hover:bg-blue-500/10">
                    <FileExplorerIcon type="folder" />
                    <span className="text-xs mt-1 text-center">Screenshots</span>
                </div>
                 <div className="flex flex-col items-center p-2 rounded-md hover:bg-blue-500/10">
                    <FileExplorerIcon type="file" />
                    <span className="text-xs mt-1 text-center">notes.txt</span>
                </div>
            </div>
        </div>
    );
};

export default FileExplorerApp;

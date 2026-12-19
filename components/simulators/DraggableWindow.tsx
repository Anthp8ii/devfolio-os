
import React, { useState, useRef, MouseEvent, ReactNode, useEffect } from 'react';

interface DraggableWindowProps {
  id: string;
  title: string;
  initialPosition?: { x: number, y: number };
  initialSize?: { width: number | string, height: number | string };
  onClose: () => void;
  onMinimize?: () => void;
  onFocus: () => void;
  isFocused: boolean;
  children: ReactNode;
  headerColor?: string;
  isDesktopShell?: boolean;
}

const DraggableWindow: React.FC<DraggableWindowProps> = ({ 
    id,
    title, 
    children, 
    onClose, 
    onMinimize,
    onFocus,
    isFocused,
    initialPosition = { x: 100, y: 100 }, 
    initialSize = { width: 800, height: 600 },
    headerColor = 'bg-slate-200 dark:bg-slate-700',
    isDesktopShell = false,
}) => {
    const [position, setPosition] = useState(initialPosition);
    const [size, setSize] =useState(initialSize);
    const [isDragging, setIsDragging] = useState(false);
    const [isMobile, setIsMobile] = useState(false);
    const [isMaximized, setIsMaximized] = useState(false);
    const dragStartPos = useRef({ x: 0, y: 0 });
    const windowRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const checkMobile = () => {
            const mobile = window.innerWidth < 768;
            setIsMobile(mobile);
            if (mobile) {
                setIsMaximized(true);
            }
        };
        checkMobile();
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, []);
    
    const handleToggleMaximize = () => {
        if (isMobile) return; // Prevent toggling on mobile
        setIsMaximized(p => !p);
        onFocus();
    };

    const shouldCenter = isDesktopShell;

    const handleMouseDown = (e: MouseEvent<HTMLDivElement>) => {
        if (shouldCenter || isMaximized || isMobile) return; // Disable dragging
        if (e.button !== 0) return; // Only allow left-click drags
        setIsDragging(true);
        onFocus();
        dragStartPos.current = {
            x: e.clientX - position.x,
            y: e.clientY - position.y,
        };
    };

    const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
        if (isDragging && windowRef.current) {
            const parent = windowRef.current.parentElement?.getBoundingClientRect();
            if (!parent) return;

            let newX = e.clientX - dragStartPos.current.x;
            let newY = e.clientY - dragStartPos.current.y;
            
            const windowWidth = typeof size.width === 'number' ? size.width : windowRef.current.offsetWidth;
            const windowHeight = typeof size.height === 'number' ? size.height : windowRef.current.offsetHeight;

            // Constrain movement within the parent
            newX = Math.max(0, Math.min(newX, parent.width - windowWidth));
            newY = Math.max(0, Math.min(newY, parent.height - windowHeight));

            setPosition({ x: newX, y: newY });
        }
    };

    const handleMouseUp = () => {
        setIsDragging(false);
    };

    const zIndex = isFocused ? 50 : 40;
    
    const isEffectivelyMaximized = isMaximized || isMobile;

    let windowStyle: React.CSSProperties;
    
    if (isEffectivelyMaximized) {
        windowStyle = {
            position: isDesktopShell ? 'relative' : 'absolute',
            top: isDesktopShell ? undefined : 0,
            left: isDesktopShell ? undefined : 0,
            width: '100%',
            height: '100%',
            zIndex,
            borderRadius: 0,
        };
    } else if (shouldCenter) {
        windowStyle = {
            position: 'relative',
            width: size.width,
            height: size.height,
            zIndex,
        };
    } else {
        windowStyle = {
            position: 'absolute',
            top: position.y,
            left: position.x,
            width: size.width,
            height: size.height,
            maxWidth: '100vw',
            maxHeight: 'calc(100dvh - 3rem)',
            zIndex,
            cursor: isDragging ? 'grabbing' : 'default'
        };
    }

    return (
        <div
            ref={windowRef}
            className={`shadow-2xl flex flex-col draggable-window-wrapper glass-morphism ${isEffectivelyMaximized ? '' : 'rounded-lg overflow-hidden'}`}
            style={windowStyle}
            onMouseMove={isEffectivelyMaximized || shouldCenter ? undefined : handleMouseMove}
            onMouseUp={isEffectivelyMaximized || shouldCenter ? undefined : handleMouseUp}
            onMouseLeave={isEffectivelyMaximized || shouldCenter ? undefined : handleMouseUp}
            onMouseDown={onFocus}
        >
            <div
                className={`flex items-center p-2 flex-shrink-0 bg-slate-200/50 dark:bg-slate-700/50 backdrop-blur-md draggable-window-header ${isEffectivelyMaximized ? '' : 'rounded-t-lg'}`}
                style={{ cursor: (shouldCenter || isEffectivelyMaximized) ? 'default' : 'grab' }}
                onMouseDown={handleMouseDown}
            >
                <div className="flex space-x-1.5 pl-1">
                    <button onClick={onClose} className="w-3.5 h-3.5 rounded-full bg-red-500 hover:bg-red-600 border border-red-700/50 cursor-pointer"></button>
                    <button onClick={onMinimize} className="w-3.5 h-3.5 rounded-full bg-yellow-500 hover:bg-yellow-600 border border-yellow-700/50 cursor-pointer"></button>
                    <button onClick={handleToggleMaximize} disabled={isMobile} className="w-3.5 h-3.5 rounded-full bg-green-500 hover:bg-green-600 border border-green-700/50 cursor-pointer disabled:opacity-50"></button>
                </div>
                <div className="flex-1 text-center text-sm text-slate-800 dark:text-slate-300 font-sans select-none truncate px-4">
                    {title}
                </div>
                <div className="w-12"></div>
            </div>
            <div className={`flex-1 text-sm overflow-auto bg-white/40 dark:bg-slate-800/40 draggable-window-content ${isEffectivelyMaximized ? '' : 'rounded-b-lg'}`}>
                {children}
            </div>
        </div>
    );
};

export default DraggableWindow;
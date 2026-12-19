
import React, { useRef, useEffect } from 'react';

interface MagneticButtonProps extends React.HTMLAttributes<HTMLElement> {
    children: React.ReactNode;
    href?: string;
    target?: string;
    rel?: string;
    disabled?: boolean;
    type?: "button" | "submit" | "reset";
}

const MagneticButton: React.FC<MagneticButtonProps> = ({ children, className, href, ...props }) => {
    const wrapperRef = useRef<HTMLDivElement>(null);
    const elementRef = useRef<HTMLElement>(null);

    useEffect(() => {
        const wrapper = wrapperRef.current;
        const element = elementRef.current;
        if (!wrapper || !element) return;

        const onMouseMove = (e: MouseEvent) => {
            const rect = wrapper.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;
            
            element.style.transition = 'transform 0.1s ease-out';
            element.style.transform = `translate(${x * 0.2}px, ${y * 0.2}px)`;
        };

        const onMouseLeave = () => {
            element.style.transition = 'transform 0.3s cubic-bezier(0.23, 1, 0.32, 1)';
            element.style.transform = 'translate(0px, 0px)';
        };

        wrapper.addEventListener('mousemove', onMouseMove);
        wrapper.addEventListener('mouseleave', onMouseLeave);

        return () => {
            if (wrapper) {
                wrapper.removeEventListener('mousemove', onMouseMove);
                wrapper.removeEventListener('mouseleave', onMouseLeave);
            }
        };
    }, []);

    return (
        <div ref={wrapperRef} style={{ display: 'inline-block' }}>
            {href ? (
                <a 
                    ref={elementRef as React.RefObject<HTMLAnchorElement>} 
                    href={href} 
                    className={className} 
                    {...(props as React.AnchorHTMLAttributes<HTMLAnchorElement>)}
                >
                    {children}
                </a>
            ) : (
                <button 
                    ref={elementRef as React.RefObject<HTMLButtonElement>} 
                    className={className} 
                    {...(props as React.ButtonHTMLAttributes<HTMLButtonElement>)}
                >
                    {children}
                </button>
            )}
        </div>
    );
};

export default MagneticButton;

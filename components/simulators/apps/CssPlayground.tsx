import React, { useState, useMemo } from 'react';
import { ToolWindow } from '../../../pages/Toolkit';

const SHADOWS = {
    none: 'none',
    sm: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
    md: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
    lg: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
    xl: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
};

const FONTS = {
    'sans-serif': 'Inter, sans-serif',
    'serif': 'Georgia, serif',
    'monospace': 'monospace',
};

const ControlSlider: React.FC<{label: string, value: number, onChange: (v: number) => void, min?: number, max?: number, unit: string}> = ({ label, value, onChange, min = 0, max = 50, unit }) => (
    <div>
        <label className="flex justify-between text-xs text-slate-400">
            <span>{label}</span>
            <span>{value}{unit}</span>
        </label>
        <input 
            type="range"
            min={min}
            max={max}
            value={value}
            onChange={e => onChange(parseInt(e.target.value))}
            className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer"
        />
    </div>
);

const ControlColor: React.FC<{label: string, value: string, onChange: (v: string) => void}> = ({ label, value, onChange }) => (
     <div>
        <label className="text-xs text-slate-400">{label}</label>
        <div className="flex items-center gap-2 p-1 bg-slate-700 rounded-md">
             <input type="color" value={value} onChange={e => onChange(e.target.value)} className="w-8 h-8 p-0 border-none bg-transparent" />
             <input type="text" value={value} onChange={e => onChange(e.target.value)} className="w-full bg-transparent text-xs outline-none" />
        </div>
    </div>
);

const CssPlayground: React.FC = () => {
    const [text, setText] = useState('Click Me');
    const [paddingY, setPaddingY] = useState(12);
    const [paddingX, setPaddingX] = useState(24);
    const [borderRadius, setBorderRadius] = useState(8);
    const [fontSize, setFontSize] = useState(16);
    const [bgColor, setBgColor] = useState('#4f46e5');
    const [textColor, setTextColor] = useState('#ffffff');
    const [boxShadow, setBoxShadow] = useState('lg');
    const [fontFamily, setFontFamily] = useState('sans-serif');
    
    const [activeTab, setActiveTab] = useState<'html' | 'css'>('css');

    const buttonStyle = useMemo(() => ({
        padding: `${paddingY}px ${paddingX}px`,
        borderRadius: `${borderRadius}px`,
        fontSize: `${fontSize}px`,
        backgroundColor: bgColor,
        color: textColor,
        boxShadow: SHADOWS[boxShadow as keyof typeof SHADOWS],
        fontFamily: FONTS[fontFamily as keyof typeof FONTS],
        border: 'none',
        cursor: 'pointer',
        transition: 'transform 0.2s',
    }), [paddingY, paddingX, borderRadius, fontSize, bgColor, textColor, boxShadow, fontFamily]);
    
    const cssCode = `button {
  background-color: ${bgColor};
  color: ${textColor};
  font-size: ${fontSize}px;
  font-family: ${FONTS[fontFamily as keyof typeof FONTS]};
  padding: ${paddingY}px ${paddingX}px;
  border-radius: ${borderRadius}px;
  border: none;
  box-shadow: ${SHADOWS[boxShadow as keyof typeof SHADOWS]};
  cursor: pointer;
  transition: all 0.2s ease-in-out;
}

button:hover {
  transform: scale(1.05);
}`;

    const htmlCode = `<button class="my-button">
  ${text}
</button>`;

    return (
        <ToolWindow title="CSS Component Playground" hasPadding={false} content={
            <div className="flex flex-col md:flex-row h-full">
                {/* Controls */}
                <div className="w-full md:w-80 bg-slate-800 p-4 space-y-4 overflow-y-auto border-r border-slate-700">
                    <h3 className="font-bold text-white">Button Controls</h3>
                    <div>
                         <label className="text-xs text-slate-400">Button Text</label>
                         <input type="text" value={text} onChange={e => setText(e.target.value)} className="w-full p-2 bg-slate-700 rounded-md mt-1 text-sm" />
                    </div>
                    <ControlSlider label="Padding (Y)" value={paddingY} onChange={setPaddingY} unit="px" />
                    <ControlSlider label="Padding (X)" value={paddingX} onChange={setPaddingX} unit="px" />
                    <ControlSlider label="Border Radius" value={borderRadius} onChange={setBorderRadius} unit="px" />
                    <ControlSlider label="Font Size" value={fontSize} onChange={setFontSize} min={12} max={32} unit="px" />
                     <div>
                        <label className="text-xs text-slate-400">Font Family</label>
                        <select value={fontFamily} onChange={e => setFontFamily(e.target.value)} className="w-full p-2 bg-slate-700 rounded-md mt-1 text-sm">
                            {Object.keys(FONTS).map(f => <option key={f} value={f}>{f}</option>)}
                        </select>
                    </div>
                    <ControlColor label="Background Color" value={bgColor} onChange={setBgColor} />
                    <ControlColor label="Text Color" value={textColor} onChange={setTextColor} />
                     <div>
                        <label className="text-xs text-slate-400">Box Shadow</label>
                        <select value={boxShadow} onChange={e => setBoxShadow(e.target.value)} className="w-full p-2 bg-slate-700 rounded-md mt-1 text-sm">
                            {Object.keys(SHADOWS).map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                    </div>
                </div>
                {/* Preview & Code */}
                <div className="flex-1 flex flex-col min-w-0">
                    <div className="flex-1 flex items-center justify-center p-8 bg-slate-900/50">
                        <button style={buttonStyle}>{text}</button>
                    </div>
                    <div className="h-64 flex flex-col bg-slate-800 border-t border-slate-700">
                         <div className="flex-shrink-0 border-b border-slate-700 flex">
                            <button onClick={() => setActiveTab('css')} className={`px-4 py-2 text-xs ${activeTab === 'css' ? 'bg-slate-700 text-white' : 'text-slate-400'}`}>style.css</button>
                            <button onClick={() => setActiveTab('html')} className={`px-4 py-2 text-xs ${activeTab === 'html' ? 'bg-slate-700 text-white' : 'text-slate-400'}`}>index.html</button>
                         </div>
                         <div className="flex-1 overflow-auto p-4">
                            <pre className="text-xs whitespace-pre-wrap">
                                <code>{activeTab === 'css' ? cssCode : htmlCode}</code>
                            </pre>
                         </div>
                    </div>
                </div>
            </div>
        }/>
    );
};

export default CssPlayground;

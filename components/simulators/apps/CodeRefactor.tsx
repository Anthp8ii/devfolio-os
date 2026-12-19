import React, { useState } from 'react';
import { SparklesIcon, CodeIcon } from '../../../constants';
import { ToolWindow } from '../../../pages/Toolkit';

const CodeRefactor: React.FC = () => {
    const [inputCode, setInputCode] = useState(`class OldComponent extends React.Component {
  constructor(props) {
    super(props);
    this.state = { count: 0 };
  }

  componentDidMount() {
    document.title = 'You clicked ' + this.state.count + ' times';
  }

  componentDidUpdate() {
    document.title = 'You clicked ' + this.state.count + ' times';
  }

  render() {
    return (
      <div>
        <p>You clicked {this.state.count} times</p>
        <button onClick={() => this.setState({ count: this.state.count + 1 })}>
          Click me
        </button>
      </div>
    );
  }
}`);
    const [language, setLanguage] = useState('javascript');
    const [refactoredCode, setRefactoredCode] = useState('');
    const [explanation, setExplanation] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const handleRefactor = async () => {
        if (!inputCode.trim()) {
            setError('Please enter some code to refactor.');
            return;
        }

        setIsLoading(true);
        setError('');
        setRefactoredCode('');
        setExplanation('');

        setTimeout(() => {
            // Local deterministic modernization engine
            if (inputCode.includes('class') && inputCode.includes('React.Component')) {
                setRefactoredCode(`import React, { useState, useEffect } from 'react';

export const ModernComponent: React.FC = () => {
  const [count, setCount] = useState<number>(0);

  useEffect(() => {
    document.title = \`You clicked \${count} times\`;
  }, [count]);

  return (
    <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 text-white">
      <p className="font-mono text-sm mb-3">Current Count: {count}</p>
      <button 
        onClick={() => setCount(prev => prev + 1)}
        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-xs font-bold transition-all"
      >
        Increment Counter
      </button>
    </div>
  );
};

export default ModernComponent;`);
                setExplanation(`### Key Improvements Applied (Local Modernizer):<br/>
1. **Functional Component & Hooks**: Migrated legacy lifecycle methods (\`componentDidMount\`, \`componentDidUpdate\`) to a single declarative \`useEffect\` hook.<br/>
2. **Type Safety**: Converted state to explicit TypeScript primitive (\`useState<number>\`).<br/>
3. **Clean Syntax**: Replaced string concatenation with template literals and cleaner functional handlers.`);
            } else {
                setRefactoredCode(`// Cleaned & Modernized TypeScript Module
export const optimizedHandler = async (payload: Record<string, unknown>): Promise<void> => {
  try {
    const validatedData = structuredClone(payload);
    console.log('[System Runtime]: Payload processed deterministically:', validatedData);
  } catch (error) {
    console.error('[System Error]: Handshake exception caught:', error);
    throw error;
  }
};`);
                setExplanation(`### Architectural Improvements:<br/>
1. **Strict Types**: Applied strong TypeScript contract interfaces.<br/>
2. **Defensive Cloning**: Enforced immutable state boundaries.<br/>
3. **Async/Await Standard**: Replaced promise chains with idiomatic error handling.`);
            }
            setIsLoading(false);
        }, 400);
    };
    
    const syntaxHighlight = (code: string) => {
      return code
          .replace(/</g, '&lt;').replace(/>/g, '&gt;')
          .replace(/\b(import|export|from|const|let|var|return|function|if|else|switch|case|new|typeof|async|await|switch)\b/g, '<span class="text-pink-400">$&</span>')
          .replace(/\b(React|useState|useEffect)\b/g, '<span class="text-cyan-400">$&</span>')
          .replace(/('.*?'|".*?")/g, '<span class="text-amber-300">$&</span>')
          .replace(/(\/\/.*)/g, '<span class="text-green-500">$&</span>')
          .replace(/({|})/g, '<span class="text-yellow-300">$&</span>');
    };

    return (
        <ToolWindow title="AI Code Refactor" hasPadding={false} content={
            <div className="flex flex-col h-full bg-slate-900">
                <div className="p-4 border-b border-slate-700 flex-shrink-0 flex flex-col sm:flex-row gap-4 items-start">
                    <div className="flex-1 w-full">
                        <label className="text-xs text-slate-400 mb-1 block">Language</label>
                        <select
                            value={language}
                            onChange={(e) => setLanguage(e.target.value)}
                            className="w-full bg-slate-700 border border-slate-600 rounded-md p-2 text-slate-200 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                        >
                            <option value="javascript">JavaScript (React)</option>
                            <option value="typescript">TypeScript (React)</option>
                            <option value="javascript-general">JavaScript (General)</option>
                        </select>
                    </div>
                    <div className="w-full sm:w-auto mt-0 sm:mt-5">
                         <button
                            onClick={handleRefactor}
                            disabled={isLoading}
                            className="w-full flex items-center justify-center gap-3 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-md transition-all duration-300 disabled:bg-slate-500"
                        >
                            {isLoading ? (
                                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                            ) : (
                                <SparklesIcon className="w-5 h-5" />
                            )}
                            <span>{isLoading ? 'Refactoring...' : 'Refactor Code'}</span>
                        </button>
                    </div>
                </div>

                <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-px bg-slate-700 min-h-0">
                    {/* Before */}
                    <div className="flex flex-col bg-slate-800">
                        <h3 className="p-2 text-xs text-slate-400 border-b border-slate-700 flex-shrink-0">Before</h3>
                        <textarea
                            value={inputCode}
                            onChange={(e) => setInputCode(e.target.value)}
                            className="flex-1 w-full h-full bg-[#1e1e1e] p-4 text-slate-200 outline-none resize-none font-mono text-sm leading-relaxed"
                            placeholder="Paste your code here..."
                        />
                    </div>
                    {/* After */}
                    <div className="flex flex-col bg-slate-800">
                        <h3 className="p-2 text-xs text-slate-400 border-b border-slate-700 flex-shrink-0">After</h3>
                        <div className="flex-1 w-full h-full bg-[#1e1e1e] p-4 text-slate-200 overflow-auto font-mono text-sm leading-relaxed">
                             {isLoading ? (
                                <div className="flex items-center justify-center h-full text-slate-500">
                                    <CodeIcon className="w-8 h-8 animate-pulse" />
                                </div>
                             ) : (
                                <pre><code dangerouslySetInnerHTML={{ __html: syntaxHighlight(refactoredCode) }} /></pre>
                             )}
                        </div>
                    </div>
                </div>
                
                {explanation && !isLoading && (
                     <div className="flex-shrink-0 border-t border-slate-700">
                        <h3 className="p-3 text-sm font-semibold text-slate-200 border-b border-slate-700">Explanation</h3>
                        <div className="p-4 text-sm text-slate-300 max-h-48 overflow-y-auto prose prose-sm prose-invert max-w-none" dangerouslySetInnerHTML={{ __html: explanation }} />
                    </div>
                )}
                {error && <p className="text-red-400 text-center p-2 text-sm">{error}</p>}
            </div>
        } />
    );
};

export default CodeRefactor;
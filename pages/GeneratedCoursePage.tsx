import React, { useState } from 'react';
import { GeneratedCourse, GeneratedCourseModule } from '../types';
import { ArrowLeftIcon, CheckCircleIcon, CloseIcon } from '../constants';

const Quiz: React.FC<{ quiz: GeneratedCourseModule['quiz'] }> = ({ quiz }) => {
    const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
    const [isAnswered, setIsAnswered] = useState(false);

    const handleAnswerSubmit = (optionIndex: number) => {
        if (isAnswered) return;
        setSelectedAnswer(optionIndex);
        setIsAnswered(true);
    };

    return (
        <div className="bg-slate-100 dark:bg-slate-800 p-6 rounded-lg mt-6">
            <h4 className="font-bold text-lg text-slate-800 dark:text-slate-200 mb-4">Knowledge Check</h4>
            <p className="font-semibold text-slate-700 dark:text-slate-300 mb-4">{quiz.question}</p>
            <div className="space-y-3">
                {quiz.options.map((option, index) => {
                    let buttonClass = 'bg-white dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 border-slate-300 dark:border-slate-600';
                    if (isAnswered) {
                        if (index === quiz.correct_answer_index) {
                            buttonClass = 'bg-green-100 border-green-500 text-green-800 dark:bg-green-900/50 dark:border-green-600 dark:text-green-300';
                        } else if (index === selectedAnswer) {
                            buttonClass = 'bg-red-100 border-red-500 text-red-800 dark:bg-red-900/50 dark:border-red-600 dark:text-red-300';
                        }
                    }
                    return (
                        <button key={index} onClick={() => handleAnswerSubmit(index)} disabled={isAnswered}
                            className={`w-full text-left p-3 border rounded-lg transition-colors text-slate-700 dark:text-slate-300 ${buttonClass}`}>
                            {option}
                        </button>
                    );
                })}
            </div>
            {isAnswered && (
                <div className={`mt-4 p-4 rounded-lg text-sm ${selectedAnswer === quiz.correct_answer_index ? 'bg-green-50 dark:bg-green-900/20 text-green-800 dark:text-green-200' : 'bg-red-50 dark:bg-red-900/20 text-red-800 dark:text-red-200'}`}>
                    <p className="font-bold">{selectedAnswer === quiz.correct_answer_index ? 'Correct!' : 'Not Quite'}</p>
                    <p className="mt-1">{quiz.explanation}</p>
                </div>
            )}
        </div>
    );
};

interface GeneratedCoursePageProps {
    course: GeneratedCourse;
    onExit: () => void;
}

const GeneratedCoursePage: React.FC<GeneratedCoursePageProps> = ({ course, onExit }) => {
    
    const renderMarkdown = (text: string) => {
        return text
            .replace(/### (.*)/g, '<h3 class="text-xl font-bold mt-6 mb-2">$1</h3>')
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/^- (.*)/gm, '<li>$1</li>')
            .replace(/(<li>.*<\/li>)/gs, '<ul>$1</ul>')
            .replace(/<\/ul>\s*<ul>/g, '')
            .replace(/\n/g, '<br />');
    };

    return (
        <div className="bg-slate-50 dark:bg-slate-950 min-h-screen animate-fade-in">
            <header className="sticky top-0 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md z-10">
                <div className="container mx-auto px-6 py-4 flex items-center justify-between">
                    <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-200 truncate">{course.title}</h1>
                    <button onClick={onExit} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-full transition-colors">
                        <ArrowLeftIcon className="w-5 h-5" />
                        Back to Portfolio
                    </button>
                </div>
            </header>
            <main className="container mx-auto px-6 py-8">
                <div className="max-w-4xl mx-auto">
                    <p className="text-lg text-slate-600 dark:text-slate-400 mb-12 text-center">{course.description}</p>
                    <div className="space-y-12">
                        {course.modules.map((module, index) => (
                            <div key={index} className="bg-white dark:bg-slate-900 p-8 rounded-xl shadow-lg border border-slate-200 dark:border-slate-800">
                                <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-4 border-l-4 border-blue-500 pl-4">
                                    Module {index + 1}: {module.title}
                                </h2>
                                <div 
                                    className="prose prose-slate dark:prose-invert max-w-none"
                                    dangerouslySetInnerHTML={{ __html: renderMarkdown(module.content) }}
                                />
                                <Quiz quiz={module.quiz} />
                            </div>
                        ))}
                    </div>
                </div>
            </main>
        </div>
    );
};

export default GeneratedCoursePage;

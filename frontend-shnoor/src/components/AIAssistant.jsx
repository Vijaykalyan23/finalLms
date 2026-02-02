import React, { useState, useEffect } from 'react';
import { X, ArrowLeft, Bot, MessageCircle, BookOpen, FileText, HelpCircle, Sparkles } from 'lucide-react';
import api from '../api/axios';

const AIAssistant = ({ isOpen, onClose }) => {
    const [currentView, setCurrentView] = useState('topics'); // 'topics' | 'questions' | 'answer'
    const [categories, setCategories] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [questions, setQuestions] = useState([]);
    const [selectedQuestion, setSelectedQuestion] = useState(null);
    const [answer, setAnswer] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // Fetch categories on mount
    useEffect(() => {
        if (isOpen) {
            fetchCategories();
        }
    }, [isOpen]);

    const fetchCategories = async () => {
        try {
            setLoading(true);
            setError('');
            const response = await api.get('/api/ai/categories');
            setCategories(response.data);
        } catch (err) {
            console.error('Error fetching categories:', err);
            setError('Failed to load topics. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const fetchQuestions = async (categoryId) => {
        try {
            setLoading(true);
            setError('');
            const response = await api.get(`/api/ai/questions?category_id=${categoryId}`);
            setQuestions(response.data);
        } catch (err) {
            console.error('Error fetching questions:', err);
            setError('Failed to load questions. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const fetchAnswer = async (questionId) => {
        try {
            setLoading(true);
            setError('');
            const response = await api.get(`/api/ai/answer/${questionId}`);
            setAnswer(response.data.answer);
            setSelectedQuestion(response.data);
        } catch (err) {
            console.error('Error fetching answer:', err);
            setError('Failed to load answer. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleCategoryClick = (category) => {
        setSelectedCategory(category);
        setCurrentView('questions');
        fetchQuestions(category.id);
    };

    const handleQuestionClick = (question) => {
        setCurrentView('answer');
        fetchAnswer(question.id);
    };

    const handleBack = () => {
        if (currentView === 'answer') {
            setCurrentView('questions');
            setSelectedQuestion(null);
            setAnswer('');
        } else if (currentView === 'questions') {
            setCurrentView('topics');
            setSelectedCategory(null);
            setQuestions([]);
        }
    };

    const handleClose = () => {
        setCurrentView('topics');
        setSelectedCategory(null);
        setQuestions([]);
        setSelectedQuestion(null);
        setAnswer('');
        setError('');
        onClose();
    };

    const getCategoryIcon = (categoryName) => {
        switch (categoryName) {
            case 'Course Content':
                return <BookOpen className="text-indigo-600" size={24} />;
            case 'Assignments':
                return <FileText className="text-emerald-600" size={24} />;
            case 'Instructor FAQs':
                return <HelpCircle className="text-amber-600" size={24} />;
            default:
                return <MessageCircle className="text-slate-600" size={24} />;
        }
    };

    const getCategoryColor = (categoryName) => {
        switch (categoryName) {
            case 'Course Content':
                return 'from-indigo-500 to-indigo-600';
            case 'Assignments':
                return 'from-emerald-500 to-emerald-600';
            case 'Instructor FAQs':
                return 'from-amber-500 to-amber-600';
            default:
                return 'from-slate-500 to-slate-600';
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col animate-slideUp">
                {/* Header */}
                <div className="bg-gradient-to-r from-indigo-600 to-primary-900 text-white px-6 py-4 rounded-t-2xl flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        {currentView !== 'topics' && (
                            <button
                                onClick={handleBack}
                                className="p-1 hover:bg-white/20 rounded-lg transition-colors"
                            >
                                <ArrowLeft size={20} />
                            </button>
                        )}
                        <Bot size={28} />
                        <div>
                            <h2 className="text-xl font-bold">AI Learning Assistant</h2>
                            <p className="text-indigo-100 text-xs">
                                {currentView === 'topics' && 'Choose a topic to get started'}
                                {currentView === 'questions' && selectedCategory?.name}
                                {currentView === 'answer' && 'Answer'}
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={handleClose}
                        className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                    >
                        <X size={24} />
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-6">
                    {error && (
                        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
                            {error}
                        </div>
                    )}

                    {loading ? (
                        <div className="flex items-center justify-center h-64">
                            <div className="animate-spin rounded-full h-12 w-12 border-4 border-indigo-600 border-t-transparent"></div>
                        </div>
                    ) : (
                        <>
                            {/* Topics View */}
                            {currentView === 'topics' && (
                                <div className="space-y-4">
                                    <div className="text-center mb-6">
                                        <Sparkles className="mx-auto text-amber-500 mb-2" size={32} />
                                        <p className="text-slate-600">
                                            Get instant answers to your questions about the LMS
                                        </p>
                                    </div>
                                    {categories.map((category) => (
                                        <button
                                            key={category.id}
                                            onClick={() => handleCategoryClick(category)}
                                            className="w-full group"
                                        >
                                            <div className={`bg-gradient-to-r ${getCategoryColor(category.name)} p-6 rounded-xl shadow-md hover:shadow-xl transition-all transform hover:-translate-y-1`}>
                                                <div className="flex items-center gap-4">
                                                    <div className="bg-white p-3 rounded-lg shadow-sm">
                                                        {getCategoryIcon(category.name)}
                                                    </div>
                                                    <div className="text-left flex-1">
                                                        <h3 className="text-white font-bold text-lg">
                                                            {category.name}
                                                        </h3>
                                                        <p className="text-white/80 text-sm">
                                                            Click to view questions
                                                        </p>
                                                    </div>
                                                    <ArrowLeft className="text-white rotate-180 group-hover:translate-x-1 transition-transform" size={20} />
                                                </div>
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            )}

                            {/* Questions View */}
                            {currentView === 'questions' && (
                                <div className="space-y-3">
                                    <p className="text-sm text-slate-500 mb-4">
                                        Select a question to view the answer
                                    </p>
                                    {questions.length === 0 ? (
                                        <div className="text-center py-12 text-slate-400">
                                            No questions available in this category
                                        </div>
                                    ) : (
                                        questions.map((question) => (
                                            <button
                                                key={question.id}
                                                onClick={() => handleQuestionClick(question)}
                                                className="w-full text-left p-4 bg-slate-50 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-300 rounded-lg transition-all group"
                                            >
                                                <div className="flex items-start gap-3">
                                                    <MessageCircle className="text-indigo-600 shrink-0 mt-1 group-hover:scale-110 transition-transform" size={18} />
                                                    <p className="text-sm font-medium text-slate-700 group-hover:text-indigo-700">
                                                        {question.question}
                                                    </p>
                                                </div>
                                            </button>
                                        ))
                                    )}
                                </div>
                            )}

                            {/* Answer View */}
                            {currentView === 'answer' && (
                                <div className="space-y-4">
                                    {/* Question */}
                                    <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4">
                                        <div className="flex items-start gap-3">
                                            <div className="bg-indigo-600 text-white p-2 rounded-lg shrink-0">
                                                <MessageCircle size={18} />
                                            </div>
                                            <div>
                                                <p className="text-xs font-bold text-indigo-600 uppercase tracking-wide mb-1">
                                                    Your Question
                                                </p>
                                                <p className="text-slate-800 font-medium">
                                                    {selectedQuestion?.question}
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Answer */}
                                    <div className="bg-white border border-slate-200 rounded-lg p-4">
                                        <div className="flex items-start gap-3">
                                            <div className="bg-gradient-to-br from-indigo-600 to-primary-900 text-white p-2 rounded-lg shrink-0">
                                                <Bot size={18} />
                                            </div>
                                            <div>
                                                <p className="text-xs font-bold text-indigo-600 uppercase tracking-wide mb-2">
                                                    AI Assistant
                                                </p>
                                                <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">
                                                    {answer}
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Helpful Note */}
                                    <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs text-amber-800">
                                        <p className="font-medium mb-1">💡 Still need help?</p>
                                        <p>Contact your instructor directly through the Chat feature for more personalized assistance.</p>
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>

            <style>{`
                @keyframes fadeIn {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }
                @keyframes slideUp {
                    from {
                        opacity: 0;
                        transform: translateY(20px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }
                .animate-fadeIn {
                    animation: fadeIn 0.2s ease-out;
                }
                .animate-slideUp {
                    animation: slideUp 0.3s ease-out;
                }
            `}</style>
        </div>
    );
};

export default AIAssistant;

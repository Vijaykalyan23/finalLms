import React, { useState, useRef, useEffect } from 'react';
import { X, Send, Bot, Loader2, AlertCircle } from 'lucide-react';
import huggingFaceService from '../../utils/geminiService';
import '../../styles/AIAssistant.css';

/**
 * Main AI Assistant Chat Component
 * Provides a ChatGPT-like interface for students to ask questions
 */
const StudentAIAssistant = ({ isOpen, onClose, context = {} }) => {
    const [messages, setMessages] = useState([
        {
            id: 'welcome',
            role: 'assistant',
            content: '👋 Hi! I\'m your AI Learning Assistant. Ask me anything about your courses, assignments, or learning materials!',
            timestamp: new Date()
        }
    ]);
    const [inputValue, setInputValue] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    const messagesEndRef = useRef(null);
    const inputRef = useRef(null);

    // Auto-scroll to bottom when new messages arrive
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    // Focus input when opened
    useEffect(() => {
        if (isOpen && inputRef.current) {
            inputRef.current.focus();
        }
    }, [isOpen]);

    // Check if Hugging Face is configured
    useEffect(() => {
        if (isOpen && !huggingFaceService.isReady()) {
            setError('⚠️ AI Assistant is not configured. Please add your Hugging Face API key to the .env file.');
        } else {
            setError(null);
        }
    }, [isOpen]);

    const handleSendMessage = async () => {
        const trimmedInput = inputValue.trim();
        if (!trimmedInput || isLoading) return;

        // Add user message
        const userMessage = {
            id: `user-${Date.now()}`,
            role: 'user',
            content: trimmedInput,
            timestamp: new Date()
        };

        setMessages(prev => [...prev, userMessage]);
        setInputValue('');
        setIsLoading(true);
        setError(null);

        try {
            // Send to Hugging Face with context
            const response = await huggingFaceService.sendMessage(trimmedInput, context);

            if (response.success) {
                // Add assistant response
                const assistantMessage = {
                    id: `assistant-${Date.now()}`,
                    role: 'assistant',
                    content: response.message,
                    timestamp: new Date()
                };
                setMessages(prev => [...prev, assistantMessage]);
            } else {
                // Show error
                setError(response.error);
            }
        } catch (err) {
            console.error('Failed to send message:', err);
            setError('Sorry, something went wrong. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    };

    if (!isOpen) return null;

    return (
        <div className="ai-assistant-overlay" onClick={onClose}>
            <div className="ai-assistant-container" onClick={(e) => e.stopPropagation()}>
                {/* Header */}
                <div className="ai-assistant-header">
                    <div className="ai-assistant-header-content">
                        <div className="ai-assistant-icon">
                            <Bot size={20} />
                        </div>
                        <div>
                            <h3 className="ai-assistant-title">AI Learning Assistant</h3>
                            <p className="ai-assistant-subtitle">Powered by Shnoor</p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="ai-assistant-close-btn"
                        aria-label="Close assistant"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Messages Area */}
                <div className="ai-assistant-messages">
                    {messages.map((message) => (
                        <div
                            key={message.id}
                            className={`ai-message ${message.role === 'user' ? 'ai-message-user' : 'ai-message-assistant'}`}
                        >
                            {message.role === 'assistant' && (
                                <div className="ai-message-avatar">
                                    <Bot size={16} />
                                </div>
                            )}
                            <div className="ai-message-content">
                                <p>{message.content}</p>
                                <span className="ai-message-time">
                                    {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                            </div>
                        </div>
                    ))}

                    {/* Loading indicator */}
                    {isLoading && (
                        <div className="ai-message ai-message-assistant">
                            <div className="ai-message-avatar">
                                <Bot size={16} />
                            </div>
                            <div className="ai-message-content ai-message-loading">
                                <Loader2 size={16} className="ai-spinner" />
                                <span>Thinking...</span>
                            </div>
                        </div>
                    )}

                    {/* Error message */}
                    {error && (
                        <div className="ai-error-message">
                            <AlertCircle size={16} />
                            <span>{error}</span>
                        </div>
                    )}

                    <div ref={messagesEndRef} />
                </div>

                {/* Input Area */}
                <div className="ai-assistant-input-container">
                    <div className="ai-assistant-input-wrapper">
                        <input
                            ref={inputRef}
                            type="text"
                            value={inputValue}
                            onChange={(e) => setInputValue(e.target.value)}
                            onKeyPress={handleKeyPress}
                            placeholder="Ask me anything about your courses..."
                            className="ai-assistant-input"
                            disabled={isLoading || !!error}
                        />
                        <button
                            onClick={handleSendMessage}
                            disabled={!inputValue.trim() || isLoading || !!error}
                            className="ai-assistant-send-btn"
                            aria-label="Send message"
                        >
                            {isLoading ? (
                                <Loader2 size={20} className="ai-spinner" />
                            ) : (
                                <Send size={20} />
                            )}
                        </button>
                    </div>
                    <p className="ai-assistant-disclaimer">
                        AI responses may not always be accurate. Verify important information.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default StudentAIAssistant;

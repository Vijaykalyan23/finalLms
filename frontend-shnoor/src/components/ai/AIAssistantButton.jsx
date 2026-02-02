import React from 'react';
import { Bot } from 'lucide-react';
import '../../styles/AIAssistant.css';

/**
 * Floating button to open AI Assistant
 * Positioned in bottom-right corner of the screen
 */
const AIAssistantButton = ({ onClick }) => {
    return (
        <button
            onClick={onClick}
            className="ai-assistant-float-btn"
            aria-label="Open AI Assistant"
            title="Ask AI Assistant"
        >
            <Bot size={24} />
            <span className="ai-assistant-pulse"></span>
        </button>
    );
};

export default AIAssistantButton;

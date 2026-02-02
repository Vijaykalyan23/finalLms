/**
 * Hugging Face AI Service for LMS Learning Assistant
 * Uses google/flan-t5-base model with direct REST API calls
 */

class HuggingFaceService {
    constructor() {
        const apiKey = import.meta.env.VITE_HF_API_KEY;

        console.log('🔧 Initializing Hugging Face Service...');
        console.log('API Key present:', !!apiKey);
        console.log('API Key length:', apiKey?.length || 0);

        if (!apiKey || apiKey === "your_huggingface_api_key_here") {
            console.error("⚠️ Hugging Face API key not configured. Please add VITE_HF_API_KEY to your .env file");
            this.isConfigured = false;
            return;
        }

        this.isConfigured = true;
        this.apiKey = apiKey;

        // Using google/flan-t5-base - guaranteed public inference-enabled model
        this.model = "google/flan-t5-base";
        this.apiUrl = `https://api-inference.huggingface.co/models/${this.model}`;

        console.log('✅ Hugging Face Service initialized successfully');
        console.log('Using model:', this.model);
        console.log('API URL:', this.apiUrl);
    }

    /**
     * Build context string from student's current state
     */
    buildContext(context = {}) {
        const {
            studentName,
            enrolledCourses = [],
            currentCourse = null,
            gamification = {}
        } = context;

        let contextStr = "You are an AI Learning Assistant. ";
        contextStr += "Help students with questions about their courses. Be concise and helpful.\n\n";

        if (studentName) {
            contextStr += `Student: ${studentName}\n`;
        }

        if (enrolledCourses.length > 0) {
            contextStr += `Enrolled in ${enrolledCourses.length} courses: `;
            contextStr += enrolledCourses.map(c => c.title || c.name).join(', ');
            contextStr += '\n';
        }

        if (currentCourse) {
            contextStr += `Current course: ${currentCourse.title || 'N/A'}\n`;
        }

        if (gamification && Object.keys(gamification).length > 0) {
            contextStr += `Progress: ${gamification.xp || 0} XP, Rank: ${gamification.rank || 'Novice'}\n`;
        }

        return contextStr;
    }

    /**
     * Make API call with retry logic
     */
    async callAPI(inputs, retries = 3) {
        console.log(`🌐 Calling Hugging Face API (attempt ${4 - retries}/3)...`);
        console.log('Input:', inputs);

        try {
            const response = await fetch(this.apiUrl, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${this.apiKey}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    inputs: inputs,
                    options: {
                        wait_for_model: true  // Wait if model is loading
                    }
                })
            });

            console.log('Response status:', response.status);
            console.log('Response headers:', Object.fromEntries(response.headers.entries()));

            const responseText = await response.text();
            console.log('Raw response:', responseText);

            if (!response.ok) {
                // Log detailed error info
                console.error('❌ API Error Response:', {
                    status: response.status,
                    statusText: response.statusText,
                    body: responseText
                });

                // Handle model loading (503) with retry
                if (response.status === 503 && retries > 0) {
                    console.log('⏳ Model is loading, retrying in 5 seconds...');
                    await new Promise(resolve => setTimeout(resolve, 5000));
                    return this.callAPI(inputs, retries - 1);
                }

                // Parse error message if JSON
                try {
                    const errorData = JSON.parse(responseText);
                    throw new Error(errorData.error || errorData.message || response.statusText);
                } catch {
                    throw new Error(`API Error: ${response.status} ${response.statusText}`);
                }
            }

            // Parse successful response
            const data = JSON.parse(responseText);
            console.log('✅ Parsed response:', data);

            return data;

        } catch (error) {
            console.error('❌ API Call Failed:', error);

            if (retries > 0 && error.message.includes('fetch')) {
                console.log('🔄 Network error, retrying...');
                await new Promise(resolve => setTimeout(resolve, 2000));
                return this.callAPI(inputs, retries - 1);
            }

            throw error;
        }
    }

    /**
     * Send a message to Hugging Face AI with context
     */
    async sendMessage(userMessage, context = {}) {
        if (!this.isConfigured) {
            throw new Error("Hugging Face API is not configured. Please add your API key to the .env file.");
        }

        try {
            console.log('🤖 Hugging Face Service: Sending message...');
            console.log('User message:', userMessage);
            console.log('Has context:', !!context);

            // Build the full prompt with context
            const contextStr = this.buildContext(context);

            // Format for FLAN-T5: instruction-style prompt
            const fullPrompt = `${contextStr}\nQuestion: ${userMessage}\nAnswer:`;

            console.log('📝 Full prompt:', fullPrompt);

            // Call API with retry logic
            const response = await this.callAPI(fullPrompt);

            // Handle response format
            let generatedText = '';
            if (Array.isArray(response) && response.length > 0) {
                generatedText = response[0].generated_text || response[0].text || '';
            } else if (response.generated_text) {
                generatedText = response.generated_text;
            } else if (typeof response === 'string') {
                generatedText = response;
            }

            console.log('✅ Generated text:', generatedText);

            if (!generatedText) {
                throw new Error('No text generated from model');
            }

            return {
                success: true,
                message: generatedText.trim(),
                error: null
            };

        } catch (error) {
            console.error("❌ Hugging Face Service Error:", error);
            console.error("Error details:", {
                name: error.name,
                message: error.message,
                stack: error.stack
            });

            // Handle specific error types
            let errorMessage = "Sorry, I couldn't process your request. ";

            if (error.message?.includes("401") || error.message?.includes("Unauthorized")) {
                errorMessage += "The API key appears to be invalid. Please check your Hugging Face API key has READ permission.";
            } else if (error.message?.includes("503") || error.message?.includes("Model") || error.message?.includes("loading")) {
                errorMessage += "The AI model is currently loading. Please try again in a few seconds.";
            } else if (error.message?.includes("rate limit") || error.message?.includes("429")) {
                errorMessage += "API rate limit reached. Please try again later.";
            } else if (error.message?.includes("fetch") || error.message?.includes("network")) {
                errorMessage += "Unable to connect to Hugging Face. Please check your internet connection.";
            } else {
                errorMessage += `Error: ${error.message || 'Please try again.'}`;
            }

            return {
                success: false,
                message: null,
                error: errorMessage
            };
        }
    }

    /**
     * Check if the service is properly configured
     */
    isReady() {
        return this.isConfigured;
    }
}

// Export a singleton instance
const huggingFaceService = new HuggingFaceService();
export default huggingFaceService;

import pool from "../db/postgres.js";

// Initialize AI Assistant Tables
export const initAITables = async () => {
    try {
        console.log("Initializing AI Assistant Tables...");

        // Create ai_categories table
        await pool.query(`
            CREATE TABLE IF NOT EXISTS ai_categories (
                id SERIAL PRIMARY KEY,
                name VARCHAR(100) UNIQUE NOT NULL,
                is_active BOOLEAN DEFAULT TRUE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `);

        // Create ai_questions table
        await pool.query(`
            CREATE TABLE IF NOT EXISTS ai_questions (
                id SERIAL PRIMARY KEY,
                category_id INT NOT NULL REFERENCES ai_categories(id) ON DELETE CASCADE,
                question TEXT NOT NULL,
                answer TEXT NOT NULL,
                is_active BOOLEAN DEFAULT TRUE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `);

        // Create ai_usage_logs table (optional - for analytics)
        await pool.query(`
            CREATE TABLE IF NOT EXISTS ai_usage_logs (
                id SERIAL PRIMARY KEY,
                student_id UUID REFERENCES users(user_id) ON DELETE SET NULL,
                question_id INT REFERENCES ai_questions(id) ON DELETE CASCADE,
                clicked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `);

        // Check if categories already exist
        const { rows: existingCategories } = await pool.query(
            'SELECT COUNT(*) as count FROM ai_categories'
        );

        // Seed initial data if tables are empty
        if (parseInt(existingCategories[0].count) === 0) {
            console.log("Seeding AI categories...");

            // Insert categories
            const categories = [
                { name: 'Course Content' },
                { name: 'Assignments' },
                { name: 'Instructor FAQs' }
            ];

            for (const category of categories) {
                await pool.query(
                    'INSERT INTO ai_categories (name) VALUES ($1)',
                    [category.name]
                );
            }

            // Seed questions and answers
            console.log("Seeding AI questions...");

            // Course Content Questions (category_id = 1)
            const courseContentQuestions = [
                {
                    question: "How do I access my enrolled courses?",
                    answer: "You can access your enrolled courses by clicking on 'My Courses' in the navigation menu. All your active courses will be displayed there with their progress status."
                },
                {
                    question: "Can I download course materials?",
                    answer: "Yes! Most course materials including PDFs, videos, and resources can be downloaded directly from the course module page. Look for the download icon next to each resource."
                },
                {
                    question: "How is my course progress tracked?",
                    answer: "Your progress is automatically tracked as you complete modules, watch videos, and finish quizzes. You can view your overall progress percentage on the course dashboard."
                },
                {
                    question: "What do I do if a video won't play?",
                    answer: "First, try refreshing the page. If that doesn't work, check your internet connection. You can also try a different browser. If the issue persists, contact technical support through the chat feature."
                },
                {
                    question: "How do I continue from where I left off?",
                    answer: "The LMS automatically bookmarks your last position in each course. Simply click 'Continue Learning' on your dashboard or open the course to resume from where you stopped."
                }
            ];

            // Assignments Questions (category_id = 2)
            const assignmentQuestions = [
                {
                    question: "How do I submit an assignment?",
                    answer: "Navigate to the Assignments section, select the assignment you want to submit, click 'Submit Assignment', upload your file, and click 'Submit'. You'll receive a confirmation once submitted successfully."
                },
                {
                    question: "Can I resubmit an assignment after the deadline?",
                    answer: "Late submissions depend on your instructor's policy. Some instructors allow late submissions with a penalty, while others don't accept them. Check the assignment details or contact your instructor directly."
                },
                {
                    question: "What file formats are accepted for assignments?",
                    answer: "Most assignments accept PDF, DOCX, and ZIP files. Some may also accept images (JPG, PNG) or code files. Always check the specific assignment requirements before submitting."
                },
                {
                    question: "How do I check my assignment grades?",
                    answer: "Once your instructor grades your assignment, you'll see the grade in the Assignments section. You'll also receive a notification. Click on the assignment to view detailed feedback from your instructor."
                },
                {
                    question: "Where can I see upcoming assignment deadlines?",
                    answer: "Upcoming deadlines are displayed on your dashboard in the 'Upcoming Deadlines' widget. You can also view all assignment deadlines in the Assignments page, sorted by due date."
                }
            ];

            // Instructor FAQs (category_id = 3)
            const instructorFAQs = [
                {
                    question: "How do I contact my instructor?",
                    answer: "You can contact your instructor through the Chat feature in the navigation menu. Click on 'Chat', find your instructor in the list, and send them a direct message. They'll be notified immediately."
                },
                {
                    question: "When are instructor office hours?",
                    answer: "Office hours vary by instructor. Check your course details page for your instructor's specific office hours. Many instructors also announce their availability through course announcements."
                },
                {
                    question: "How long does it take for instructors to respond to messages?",
                    answer: "Most instructors respond within 24-48 hours during weekdays. Response times may be longer during weekends or holidays. For urgent matters, mark your message as urgent."
                },
                {
                    question: "Can I request extra help from my instructor?",
                    answer: "Absolutely! Instructors are here to help you succeed. You can request one-on-one sessions, clarifications, or additional resources through the chat feature or during their office hours."
                },
                {
                    question: "How do I get feedback on my performance?",
                    answer: "Instructors provide feedback on assignments, quizzes, and exams. You can view detailed feedback in each graded item. For overall course feedback, you can request a meeting with your instructor during office hours."
                }
            ];

            // Insert all questions
            const allQuestions = [
                ...courseContentQuestions.map(q => ({ ...q, category_id: 1 })),
                ...assignmentQuestions.map(q => ({ ...q, category_id: 2 })),
                ...instructorFAQs.map(q => ({ ...q, category_id: 3 }))
            ];

            for (const q of allQuestions) {
                await pool.query(
                    'INSERT INTO ai_questions (category_id, question, answer) VALUES ($1, $2, $3)',
                    [q.category_id, q.question, q.answer]
                );
            }

            console.log("✅ AI Assistant data seeded successfully");
        } else {
            console.log("✅ AI Assistant tables already initialized");
        }

        console.log("✅ AI Assistant tables initialized successfully");
    } catch (err) {
        console.error("❌ Error initializing AI assistant tables:", err);
    }
};

// GET /api/ai/categories - Fetch all active categories
export const getCategories = async (req, res) => {
    try {
        const { rows } = await pool.query(
            'SELECT id, name FROM ai_categories WHERE is_active = TRUE ORDER BY id'
        );
        res.json(rows);
    } catch (err) {
        console.error("Error fetching AI categories:", err);
        res.status(500).json({ message: "Failed to fetch categories" });
    }
};

// GET /api/ai/questions?category_id=X - Fetch questions for a category
export const getQuestionsByCategory = async (req, res) => {
    try {
        const { category_id } = req.query;

        if (!category_id) {
            return res.status(400).json({ message: "category_id is required" });
        }

        const { rows } = await pool.query(
            'SELECT id, question FROM ai_questions WHERE category_id = $1 AND is_active = TRUE ORDER BY created_at',
            [category_id]
        );

        res.json(rows);
    } catch (err) {
        console.error("Error fetching AI questions:", err);
        res.status(500).json({ message: "Failed to fetch questions" });
    }
};

// GET /api/ai/answer/:question_id - Fetch answer for a question
export const getAnswer = async (req, res) => {
    try {
        const { question_id } = req.params;
        const userId = req.user?.id; // Get user ID from auth middleware

        if (!question_id) {
            return res.status(400).json({ message: "question_id is required" });
        }

        const { rows } = await pool.query(
            'SELECT id, question, answer FROM ai_questions WHERE id = $1 AND is_active = TRUE',
            [question_id]
        );

        if (rows.length === 0) {
            return res.status(404).json({ message: "Question not found" });
        }

        // Log usage (optional, only if user is authenticated)
        if (userId) {
            await pool.query(
                'INSERT INTO ai_usage_logs (student_id, question_id) VALUES ($1, $2)',
                [userId, question_id]
            ).catch(err => {
                // Don't fail the request if logging fails
                console.error("Error logging AI usage:", err);
            });
        }

        res.json(rows[0]);
    } catch (err) {
        console.error("Error fetching AI answer:", err);
        res.status(500).json({ message: "Failed to fetch answer" });
    }
};

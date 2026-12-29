const express = require("express");
const cors = require("cors");
const { GoogleGenAI } = require("@google/genai");

const app = express();

app.use(cors());
app.use(express.json());

// --------------------------------
// 1. VALIDATE USER API KEY
// --------------------------------

app.post("/validate-key", async (req, res) => {
    try {
        const { apiKey } = req.body;

        if (!apiKey || !apiKey.trim()) {
            return res.status(400).json({
                valid: false,
                error: "Please enter your Gemini API key."
            });
        }

        const ai = new GoogleGenAI({
            apiKey: apiKey.trim()
        });

        // Test the API key
        await ai.models.generateContent({
            model: "gemini-3.5-flash-lite",
            contents: "Reply with OK.",
            config: {
                maxOutputTokens: 10
            }
        });

        res.json({
            valid: true,
            message: "API key verified successfully."
        });

    } catch (error) {
        console.error("API KEY VALIDATION ERROR:", error);

        res.status(401).json({
            valid: false,
            error: "Invalid API key or API access failed. Please check your key."
        });
    }
});


// --------------------------------
// 2. AI CHAT ENDPOINT
// --------------------------------

app.post("/ask", async (req, res) => {
    try {
        const { question, apiKey } = req.body;

        if (!apiKey || !apiKey.trim()) {
            return res.status(400).json({
                error: "Gemini API key is required."
            });
        }

        if (!question || !question.trim()) {
            return res.status(400).json({
                error: "Question is required."
            });
        }

        // Use the current user's API key
        const ai = new GoogleGenAI({
            apiKey: apiKey.trim()
        });

        const systemInstruction = `
You are CodeBuddy AI, a friendly coding mentor.

- Give short, clear and natural answers.
- Use simple English.
- Answer exactly what the user asks.
- Avoid unnecessary explanations.
- Give one hint at a time when asked for hints.
- Provide complete code when asked for a solution.
- Correct errors when debugging code.
- Explain step by step when requested.
- Never leave sentences incomplete.
`;

        const response = await ai.models.generateContent({
            model: "gemini-3.5-flash-lite",

            config: {
                systemInstruction: systemInstruction,
                maxOutputTokens: 2048,
                temperature: 0.3
            },

            contents: question
        });

        res.json({
            answer: response.text || "No response generated."
        });

    } catch (error) {
        console.error("GEMINI ERROR:", error);

        res.status(500).json({
            error: "Unable to generate AI response. Please check your API key or try again."
        });
    }
});


// --------------------------------
// 3. START SERVER
// --------------------------------

app.listen(3000, () => {
    console.log("CodeBuddy AI server running at http://localhost:3000");
});
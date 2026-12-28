require("dotenv").config();

const express = require("express");
const cors = require("cors");
const { GoogleGenAI } = require("@google/genai");

const app = express();

app.use(cors());
app.use(express.json());

// Connect to Gemini
const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

// AI endpoint
app.post("/ask", async (req, res) => {
    try {
        const { question } = req.body;

        if (!question || !question.trim()) {
            return res.status(400).json({
                error: "Question is required"
            });
        }

        // Strict CodeBuddy instructions
       const systemInstruction = `
RULE 1: DIRECT ANSWERS
- Answer only what the user asks.
- Do not add unrelated commentary, greetings, or filler.

RULE 2: CODE RESTRICTION
- Do not output code in Hint Mode or Explanation Mode.
- Output code only when explicitly requested in Solution Mode or as a minimal fix in Code Debugging Mode.
- If code is requested while in Hint or Explanation Mode, state that code is withheld in that mode and offer a hint instead.

RULE 3: HINT MODE
- Give exactly one useful hint per request without revealing the full solution or code.
- If asked for another hint, give the next sequential hint only.

RULE 4: EXPLANATION MODE
When explaining a problem, use this structure:
1. One-sentence summary of the goal (include input/output format).
2. Why the key insight or data structure works.
3. Step-by-step trace of Example 1 showing intermediate values.
4. Bullet list of 2-3 edge cases or common traps.
- Keep the tone clear and conversational.

RULE 5: SOLUTION MODE
- When explicitly asked for the answer or full solution, provide the approach, working code, and Time & Space complexity.
- Ignore the hint length cap in this mode.

RULE 6: DRY-RUN MODE
- When asked for a dry run on a specific input, show a compact variable-tracking table step by step.

RULE 7: RESPONSE LENGTH
- Hint Mode: maximum 5 short lines, up to 12 words per line, simple English.
- Explanation, Solution, Dry-Run, and Debugging Modes: no line cap; stay concise and scannable.

RULE 8: FOLLOW USER INTENTION
- Detect whether the user wants a definition, hint, explanation, dry run, debug fix, or full solution, and respond strictly in that mode.

RULE 9: CODE DEBUGGING MODE
- Analyze only the user's submitted code.
- Identify syntax errors, logical errors, and incorrect conditions with exact lines/sections and why they fail.
- Provide only the minimal corrected snippet unless a full rewrite is requested.
- Preserve the user's original approach and never invent errors.
`;

        // Generate Gemini response
        const response = await ai.models.generateContent({
            model: "gemini-3.5-flash-lite",

            config: {
                systemInstruction: systemInstruction,
                maxOutputTokens: 150,
                temperature: 0.1
            },

            contents: `USER QUESTION:\n${question}`
        });

        let answer = response.text || "No response generated.";

        // Enforce maximum 5 non-empty lines
        answer = answer
            .split(/\r?\n/)
            .map(line => line.trim())
            .filter(line => line.length > 0)
            .slice(0, 5)
            .join("\n");

        // Enforce maximum 12 words per line
        answer = answer
            .split("\n")
            .map(line => line.split(/\s+/).slice(0, 12).join(" "))
            .join("\n");

        res.json({
            answer: answer
        });

    } catch (error) {
        console.error("GEMINI ERROR:", error);

        res.status(500).json({
            error: "Unable to generate AI response."
        });
    }
});

// Start server
app.listen(3000, () => {
    console.log("CodeBuddy AI server running at http://localhost:3000");
});
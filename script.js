console.log("CODEBUDDY SCRIPT STARTED");

const form = document.getElementById("chat-form");
const questionInput = document.getElementById("question");
const chat = document.getElementById("chat");

// Check HTML elements
console.log("Form:", form);
console.log("Question:", questionInput);
console.log("Chat:", chat);

// Submit using Enter
questionInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        form.requestSubmit();
    }
});

// Handle form submission
form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const userQuestion = questionInput.value.trim();

    if (!userQuestion) {
        return;
    }

    // Clear input
    questionInput.value = "";

    // Display user's question
    const userMessage = document.createElement("div");
    userMessage.className = "message user";
    userMessage.textContent = userQuestion;
    chat.appendChild(userMessage);

    // Display loading message
    const loading = document.createElement("div");
    loading.className = "message bot";
    loading.textContent = "CodeBuddy is thinking...";
    chat.appendChild(loading);

    chat.scrollTop = chat.scrollHeight;

    try {

        // Get user's saved Gemini API key
        const storedData = await chrome.storage.local.get("geminiApiKey");
        const apiKey = storedData.geminiApiKey;

        if (!apiKey) {
            throw new Error("Please enter your Gemini API key first.");
        }

        // Get active tab
        const tabs = await chrome.tabs.query({
            active: true,
            currentWindow: true
        });

        if (!tabs || !tabs[0]) {
            throw new Error("No active tab found.");
        }

        // Get problem information
        let problem = {
            title: "General Coding Question",
            statement: "Not available"
        };

        try {
            problem = await new Promise((resolve, reject) => {

                chrome.tabs.sendMessage(
                    tabs[0].id,
                    { action: "GET_PROBLEM" },
                    (response) => {

                        if (chrome.runtime.lastError || !response) {
                            resolve({
                                title: "General Coding Question",
                                statement: "Not available"
                            });
                            return;
                        }

                        resolve(response);
                    }
                );

            });
        } catch (error) {
            console.log("Problem context unavailable.");
        }

        // Prepare complete question
        const completeQuestion =
            "Problem: " + (problem.title || "General Coding Question") +
            "\nDescription: " + (problem.statement || "Not available") +
            "\nUser Question: " + userQuestion;

        // Send question and user's API key to backend
        const response = await fetch("http://localhost:3000/ask", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                question: completeQuestion,
                apiKey: apiKey
            })

        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "AI request failed.");
        }

        // Display AI answer
        loading.textContent = data.answer || "No answer received.";

        chat.scrollTop = chat.scrollHeight;

        console.log("AI answer received:", data.answer);

    } catch (error) {

        loading.textContent = "Error: " + error.message;

        console.error("CodeBuddy Error:", error);

    }

});
const form = document.getElementById("chat-form");
const questionInput = document.getElementById("question");
const chat = document.getElementById("chat");
questionInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    form.requestSubmit();
  }
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const userQuestion = questionInput.value.trim();
  questionInput.value = "";

  if (!userQuestion) {
    alert("Please enter your question.");
    return;
  }

  chrome.tabs.query(
    { active: true, currentWindow: true },
    (tabs) => {

      chrome.tabs.sendMessage(
        tabs[0].id,
        { action: "GET_PROBLEM" },
        async (problem) => {

          if (chrome.runtime.lastError || !problem) {
            alert("Open a LeetCode or Codeforces problem first.");
            return;
          }

          // Display detected problem
          const message = document.createElement("div");
          message.className = "message bot";
          message.textContent = "Problem detected: " + problem.title;

          chat.appendChild(message);

          // Display loading message
          const loading = document.createElement("div");
          loading.className = "message bot";
          loading.textContent = "CodeBuddy is thinking...";
          chat.appendChild(loading);

          try {

            // Send question to Gemini backend
            const response = await fetch("http://localhost:3000/ask", {
              method: "POST",

              headers: {
                "Content-Type": "application/json"
              },

              body: JSON.stringify({
                question: `
                  Problem: ${problem.title}

                  Description: ${problem.statement || "Not available"}

                  User Question: ${userQuestion}
                `
              })
            });

            const data = await response.json();

            loading.remove();

            if (!response.ok) {
              throw new Error(data.error || "Something went wrong");
            }

            // Display Gemini answer
            const answer = document.createElement("div");
            answer.className = "message bot";
            answer.textContent = data.answer;

            chat.appendChild(answer);

          } catch (error) {

            loading.textContent = "Error: " + error.message;
            console.error("Gemini error:", error);

          }

        }
      );

    }
  );

});
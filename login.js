console.log("LOGIN JS LOADED");
const apiKeyInput = document.getElementById("apiKey");
const continueBtn = document.getElementById("continueBtn");

console.log("API Input:", apiKeyInput);
console.log("Continue Button:", continueBtn);

continueBtn.addEventListener("click", async () => {

    const apiKey = apiKeyInput.value.trim();

    if (!apiKey) {
        alert("Please enter your Gemini API key.");
        return;
    }

    continueBtn.disabled = true;
    continueBtn.textContent = "Checking...";

    try {

        const response = await fetch(
            "http://localhost:3000/validate-key",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ apiKey })
            }
        );

        const data = await response.json();

        if (!response.ok || !data.valid) {
            throw new Error(data.error || "Invalid API key.");
        }

        await chrome.storage.local.set({
            geminiApiKey: apiKey
        });

        window.location.href = "sidepanel.html";

    } catch (error) {

        alert(error.message);

    } finally {

        continueBtn.disabled = false;
        continueBtn.textContent = "Enter";

    }

});
continueBtn.addEventListener("click",()=>{
    console.log("CLICKED");
})
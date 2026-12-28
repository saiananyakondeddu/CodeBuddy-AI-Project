function getProblemDetails() {
  const host = window.location.hostname;
  let statement = "";

  if (host.includes("leetcode.com")) {
    const element =
      document.querySelector('[data-track-load="description_content"]') ||
      document.querySelector('[data-testid="description-content"]');

    statement = element ? element.innerText : "";
  } else if (host.includes("codeforces.com")) {
    const element = document.querySelector(".problem-statement");

    statement = element ? element.innerText : "";
  }

  return {
    title: document.title,
    url: window.location.href,
    statement: statement.trim()
  };
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === "GET_PROBLEM") {
    sendResponse(getProblemDetails());
  }
});
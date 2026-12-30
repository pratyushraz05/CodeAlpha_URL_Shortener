const form = document.getElementById("shorten-form");
const urlInput = document.getElementById("url-input");
const result = document.getElementById("result");
const shortOutput = document.getElementById("short-output");
const copyBtn = document.getElementById("copy-btn");
const table = document.getElementById("url-table");
const tbody = table.querySelector("tbody");
const noUrls = document.getElementById("no-urls");

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const url = urlInput.value.trim();
  if (!url) return;
  try {
    const res = await fetch("/api/shorten", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Request failed");
    shortOutput.value = data.shortUrl;
    result.classList.remove("hidden");
    loadUrls();
  } catch (err) {
    alert("Error: " + err.message);
  }
});

copyBtn.addEventListener("click", async () => {
  await navigator.clipboard.writeText(shortOutput.value);
  copyBtn.textContent = "Copied!";
  setTimeout(() => (copyBtn.textContent = "Copy"), 1500);
});

async function loadUrls() {
  try {
    const res = await fetch("/api/urls");
    const rows = await res.json();
    tbody.innerHTML = "";
    if (rows.length === 0) {
      table.classList.add("hidden");
      noUrls.classList.remove("hidden");
      return;
    }
    table.classList.remove("hidden");
    noUrls.classList.add("hidden");
    for (const r of rows) {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td><a href="/${r.code}" target="_blank">${r.code}</a></td>
        <td class="original">${r.original_url}</td>
        <td>${r.clicks}</td>
      `;
      tbody.appendChild(tr);
    }
  } catch {
    /* server not ready */
  }
}

loadUrls();

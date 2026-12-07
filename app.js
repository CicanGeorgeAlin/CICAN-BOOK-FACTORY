(() => {
  const $ = id => document.getElementById(id);
  const toast = message => {
    const el = $("toast"); if (!el) return;
    el.textContent = message; el.classList.add("show");
    clearTimeout(window.__cicanToast); window.__cicanToast = setTimeout(() => el.classList.remove("show"), 2600);
  };
  let installPrompt = null;
  const installButton = $("install-app");
  if (installButton) {
    installButton.addEventListener("click", async () => {
      if (installPrompt) {
        installPrompt.prompt();
        const choice = await installPrompt.userChoice;
        toast(choice.outcome === "accepted" ? "CICAN BOOK FACTORY installation started." : "You can install it later from your browser menu.");
        installPrompt = null;
      } else {
        toast("In Chrome, open ⋮ and choose Add to Home screen or Install app.");
      }
    });
    if (window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone) {
      installButton.textContent = "Installed on this phone ✓";
      installButton.disabled = true;
    }
  }
  window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault();
    installPrompt = event;
    if (installButton) installButton.textContent = "Install CICAN app ↥";
  });
  window.addEventListener("appinstalled", () => {
    if (installButton) { installButton.textContent = "Installed on this phone ✓"; installButton.disabled = true; }
    toast("CICAN BOOK FACTORY is installed.");
  });

  function showView(id) {
    document.querySelectorAll(".view").forEach(v => v.classList.toggle("active", v.id === id));
    document.querySelectorAll(".nav").forEach(b => b.classList.toggle("active", b.dataset.view === id));
    const active = document.querySelector('.nav[data-view="' + id + '"]');
    $("crumb").textContent = active ? active.innerText.trim().replace(/^\S+\s*/, "") : id;
    window.scrollTo({top:0,behavior:"smooth"});
  }
  document.querySelectorAll("[data-view]").forEach(b => b.addEventListener("click", () => showView(b.dataset.view)));
  document.querySelectorAll("[data-go]").forEach(b => b.addEventListener("click", () => showView(b.dataset.go)));

  $("research").addEventListener("click", () => {
    const market = $("market").value.trim();
    if (!market) { toast("Enter a market or subject first."); $("market").focus(); return; }
    const reader = $("reader").value.trim() || "Readers interested in " + market;
    const site = $("marketplace").value;
    const q = encodeURIComponent(market + " Kindle book");
    const reviewsQ = encodeURIComponent(market + " book reviews");
    const marketplaceHosts = {"Amazon.com":"www.amazon.com","Amazon.co.uk":"www.amazon.co.uk","Amazon.de":"www.amazon.de","Amazon.ie":"www.amazon.ie","Amazon.ca":"www.amazon.ca","Amazon.com.au":"www.amazon.com.au"};
    const amazonHost = marketplaceHosts[site] || "www.amazon.com";
    const result = $("research-result");
    result.innerHTML = '<div class="panel-head"><div><h2>Research brief created</h2><p>Starting point only — external evidence has not yet been collected.</p></div><span class="pill">READY TO INVESTIGATE</span></div>' +
      '<div class="score"><span>Market</span><b>' + esc(market) + '</b></div><div class="score"><span>Target reader</span><b>' + esc(reader) + '</b></div><div class="score"><span>Marketplace</span><b>' + esc(site) + '</b></div><div class="score"><span>Format</span><b>' + esc($("booktype").value) + '</b></div>' +
      '<p><b>Reader problem to investigate:</b> ' + esc($("problem").value || "Not specified — discover through customer feedback.") + '</p><h3>Research links</h3><p><a target="_blank" rel="noopener" href="https://' + amazonHost + '/s?k=' + q + '">Search Kindle books on Amazon ↗</a></p><p><a target="_blank" rel="noopener" href="https://www.google.com/search?q=' + reviewsQ + '">Find publicly accessible reader discussions ↗</a></p><div class="callout"><b>Next evidence-gathering task</b><p>Record a sample of relevant titles, current category ranks where visible, prices, review counts, recurring positive themes, recurring complaints and reader questions. Do not treat search results or rank as exact sales data.</p></div>';
    toast("Research brief created.");
  });

  const evidenceKey = "cican-book-factory-evidence-v1";
  let evidenceRecords = [];
  try { evidenceRecords = JSON.parse(localStorage.getItem(evidenceKey) || "[]"); } catch(e) { evidenceRecords = []; }
  function saveEvidence() {
    try { localStorage.setItem(evidenceKey, JSON.stringify(evidenceRecords)); }
    catch(e) { toast("Browser storage is full. Export your evidence and remove older records."); }
    renderEvidence();
  }
  function renderEvidence() {
    const count = $("evidence-count");
    if (count) count.textContent = evidenceRecords.length + " RECORDS";
    const list = $("evidence-list");
    if (!list) return;
    if (!evidenceRecords.length) {
      list.innerHTML = "<p>No evidence records yet. Add a few relevant signals to build a traceable reader-needs dataset.</p>";
      return;
    }
    list.innerHTML = evidenceRecords.slice().reverse().map((r, i) =>
      '<article class="evidence-item"><div><b>' + esc(r.book || "Untitled competitor") + '</b><span class="evidence-meta">' +
      esc(r.sentiment.toUpperCase()) + (r.rating ? " · " + esc(r.rating) + "/5" : "") + " · " + esc(r.date) +
      '</span><p>' + esc(r.text) + '</p>' + (r.url ? '<a href="' + esc(r.url) + '" target="_blank" rel="noopener">Open source ↗</a>' : '<small>Source URL not supplied</small>') +
      '</div><button class="remove-evidence" data-remove="' + (evidenceRecords.length - 1 - i) + '" aria-label="Remove evidence record">Remove</button></article>'
    ).join("");
    list.querySelectorAll("[data-remove]").forEach(b => b.addEventListener("click", () => {
      evidenceRecords.splice(Number(b.dataset.remove), 1); saveEvidence(); toast("Evidence record removed.");
    }));
  }
  $("add-evidence").addEventListener("click", () => {
    const text = $("evidence-text").value.trim();
    const url = $("evidence-url").value.trim();
    if (!text) { toast("Add a short excerpt or summary first."); $("evidence-text").focus(); return; }
    if (url && !/^https?:\/\//i.test(url)) { toast("Enter a valid http or https source URL."); return; }
    evidenceRecords.push({
      book: $("evidence-book").value.trim(),
      rating: $("evidence-rating").value,
      sentiment: $("evidence-sentiment").value,
      url,
      text,
      date: new Date().toISOString().slice(0,10)
    });
    $("evidence-text").value = "";
    saveEvidence();
    toast("Evidence record saved on this device.");
  });
  $("export-evidence").addEventListener("click", () => {
    if (!evidenceRecords.length) { toast("There are no evidence records to export."); return; }
    const rows = [["date","book","rating","sentiment","source_url","excerpt_or_summary"], ...evidenceRecords.map(r => [r.date,r.book,r.rating,r.sentiment,r.url,r.text])];
    const csv = rows.map(row => row.map(v => '"' + String(v ?? "").replace(/"/g,'""') + '"').join(",")).join("\r\n");
    download(csv, "cican-reader-evidence.csv", "text/csv;charset=utf-8");
  });
  renderEvidence();

  function analyseText(text) {
    const clean = text.split(/\n+/).map(s => s.trim()).filter(Boolean);
    const patterns = [
      ["Clarity and explanations", /clear|explain|confus|understand|simple|complex| jargon/],
      ["Practical steps and examples", /example|step|practical|exercise|workbook|action|apply|guide/],
      ["Depth and missing information", /more detail|missing|shallow|brief|depth|in-depth|expand|wish|want(ed)? more/],
      ["Accuracy and trust", /accurate|incorrect|wrong|outdated|fact|source|reference|research/],
      ["Structure and navigation", /chapter|organis|structure|contents|index|layout|format|sequence/],
      ["Value and expectations", /price|worth|value|expect|promise|disappoint|waste/],
      ["Reader experience", /enjoy|helpful|useful|love|recommend|boring|readab|engag/]
    ];
    return patterns.map(([name, re]) => ({name, hits: clean.filter(s => re.test(s))})).filter(x => x.hits.length);
  }
  $("analyse").addEventListener("click", () => {
    const pos = $("positive").value.trim(), neg = $("negative").value.trim();
    if (!pos && !neg) { toast("Add some positive or negative reader feedback first."); return; }
    const evidencePositive = evidenceRecords.filter(r => r.sentiment === "positive").map(r => r.text).join("\n");
    const evidenceNegative = evidenceRecords.filter(r => r.sentiment === "negative").map(r => r.text).join("\n");
    const evidenceMixed = evidenceRecords.filter(r => r.sentiment === "mixed").map(r => r.text).join("\n");
    const p = analyseText(pos + "\\n" + evidencePositive + "\\n" + evidenceMixed);
    const n = analyseText(neg + "\\n" + evidenceNegative + "\\n" + evidenceMixed);
    const render = (items, empty) => items.length ? items.map(x => '<div class="score"><span>' + esc(x.name) + '</span><b>' + x.hits.length + ' matching excerpt(s)</b></div>').join("") : '<p>' + empty + '</p>';
    $("feedback-result").innerHTML = '<div class="panel-head"><div><h2>Reader insight report</h2><p>Competitor: ' + esc($("competitor").value || "Not specified") + '</p></div><span class="pill">TEXT PATTERN SCAN</span></div><h3>Positive themes to preserve</h3>' + render(p,"No recurring positive themes detected from the supplied text.") + '<h3>Negative themes to improve</h3>' + render(n,"No recurring negative themes detected from the supplied text.") + '<div class="callout"><b>Editorial interpretation required</b><p>This is a simple keyword-assisted first-pass scan, not AI interpretation or a statistically representative review study. Read each excerpt in context, group similar complaints, verify repeated patterns across a larger sample, and translate only substantiated needs into book requirements.</p></div>';
    toast("First-pass feedback scan complete.");
  });

  function manuscript() {
    return '# ' + ($("title").value.trim() || "Untitled book") + '\n\n' +
      '**Author:** ' + ($("author").value.trim() || "Author name to be confirmed") + '\n' +
      '**Target reader:** ' + ($("bookreader").value.trim() || "To be defined") + '\n' +
      '**Language:** ' + $("language").value + '\n\n## Reader promise\n\n' + ($("promise").value.trim() || "To be defined.") +
      '\n\n## The gap this book addresses\n\n' + ($("gap").value.trim() || "To be researched and validated.") +
      '\n\n## Chapter outline\n\n' + ($("outline").value.trim() || "Outline not yet written.") +
      '\n\n---\n\nDraft prepared with CICAN BOOK FACTORY. Verify facts, sources, originality and rights before publication.\n';
  }
  function saveDraft(showToast = false) {
    try {
      localStorage.setItem("cican-book-factory-draft", manuscript());
      const status = $("mobile-save");
      if (status) { status.textContent = "Saved on this device"; status.classList.add("show"); }
      if (showToast) toast("Draft saved on this device.");
    } catch(e) {
      const status = $("mobile-save");
      if (status) { status.textContent = "Save failed — export your draft"; status.classList.add("show"); }
      if (showToast) toast("Could not save draft in this browser.");
    }
  }
  $("save").addEventListener("click", () => saveDraft(true));
  $("download").addEventListener("click", () => download(manuscript(), slug($("title").value || "cican-book-draft") + ".md", "text/markdown;charset=utf-8"));
  function download(content, name, type) {
    const blob = new Blob([content], {type}), url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
    toast("Your file is ready.");
  }
  function slug(s) { return s.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"") || "cican-book"; }
  function esc(s) { return String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
  const checks = document.querySelectorAll('#checks input[type="checkbox"]');
  function updateChecks() {
    const done = [...checks].filter(x => x.checked).length;
    $("bar").style.width = (done / checks.length * 100) + "%";
    $("count").textContent = done + " of " + checks.length + " checks complete";
  }
  checks.forEach(x => x.addEventListener("change", updateChecks));
  try {
    const saved = localStorage.getItem("cican-book-factory-draft");
    if (saved) {
      const match = saved.match(/^# (.*)$/m); if (match) $("title").value = match[1];
      const author = saved.match(/\*\*Author:\*\* (.*)/); if (author) $("author").value = author[1];
      const target = saved.match(/\*\*Target reader:\*\* (.*)/); if (target) $("bookreader").value = target[1];
      const language = saved.match(/\*\*Language:\*\* (.*)/); if (language) $("language").value = language[1];
      const promise = saved.split("## Reader promise\n\n")[1]?.split("\n\n## The gap")[0]; if (promise) $("promise").value = promise;
      const gap = saved.split("## The gap this book addresses\n\n")[1]?.split("\n\n## Chapter outline")[0]; if (gap) $("gap").value = gap;
      const outline = saved.split("## Chapter outline\n\n")[1]?.split("\n\n---")[0]; if (outline) $("outline").value = outline;
    }
  } catch(e) {}
  const draftFields = ["title","author","bookreader","language","promise","gap","outline"];
  draftFields.forEach(id => {
    const field = $(id);
    if (!field) return;
    field.addEventListener("input", () => {
      clearTimeout(window.__cicanAutoSave);
      const status = $("mobile-save");
      if (status) { status.textContent = "Saving draft…"; status.classList.add("show"); }
      window.__cicanAutoSave = setTimeout(() => saveDraft(false), 500);
    });
    field.addEventListener("change", () => saveDraft(false));
  });
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    });
  }
})();
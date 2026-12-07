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
  // One delegated navigation handler covers the fixed mobile bar, desktop sidebar,
  // overview shortcuts and in-page step links, including dynamically rendered controls.
  document.addEventListener("click", event => {
    const trigger = event.target.closest("[data-view], [data-go]");
    if (!trigger) return;
    const target = trigger.dataset.view || trigger.dataset.go;
    if (!target || !document.getElementById(target)?.classList.contains("view")) return;
    event.preventDefault();
    showView(target);
  });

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
    const p = analyseText(pos + "\n" + evidencePositive + "\n" + evidenceMixed);
    const n = analyseText(neg + "\n" + evidenceNegative + "\n" + evidenceMixed);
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
      '\n\n## Manuscript\n\n' + ($("manuscript-body")?.value.trim() || "Full chapter text has not yet been added.") +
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

  const libraryKey = "cican-book-factory-library-v1";
  let bookLibrary = [];
  try { bookLibrary = JSON.parse(localStorage.getItem(libraryKey) || "[]"); if (!Array.isArray(bookLibrary)) bookLibrary=[]; } catch(e) { bookLibrary=[]; }
  const projectFields = ["title","author","bookreader","language","promise","gap","outline","manuscript-body","subtitle","publisher","description","keywords"];
  function currentProject() {
    const data={};
    projectFields.forEach(id=>{ if ($(id)) data[id]=$(id).value; });
    data.id = "book-" + Date.now() + "-" + Math.random().toString(36).slice(2,7);
    data.updatedAt = new Date().toISOString();
    data.name = data.title.trim() || "Untitled book";
    return data;
  }
  function persistLibrary() {
    try { localStorage.setItem(libraryKey,JSON.stringify(bookLibrary)); renderLibrary(); return true; }
    catch(e) { toast("Phone storage is full. Download a backup and remove old projects."); return false; }
  }
  function renderLibrary() {
    const host=$("book-library"),count=$("book-count");
    if(!host||!count) return;
    count.textContent=bookLibrary.length+" BOOKS";
    if(!bookLibrary.length) { host.innerHTML="<p>No saved books yet. Save your first project here.</p>"; return; }
    host.innerHTML=bookLibrary.slice().sort((a,b)=>(b.updatedAt||"").localeCompare(a.updatedAt||"")).map(p=>
      '<article class="library-item"><div class="library-item-info"><b>'+esc(p.name||"Untitled book")+'</b><small>Updated '+esc((p.updatedAt||"").slice(0,10))+'</small></div><div class="library-item-actions"><button class="secondary" data-load-book="'+esc(p.id)+'">Open</button><button class="remove-evidence" data-delete-book="'+esc(p.id)+'">Delete</button></div></article>'
    ).join("");
    host.querySelectorAll("[data-load-book]").forEach(b=>b.addEventListener("click",()=>{
      const project=bookLibrary.find(p=>p.id===b.dataset.loadBook); if(!project)return;
      projectFields.forEach(id=>{if($(id))$(id).value=project[id]||"";});
      saveDraft(false); saveMetadata(); toast("Book opened from My Books."); window.scrollTo({top:0,behavior:"smooth"});
    }));
    host.querySelectorAll("[data-delete-book]").forEach(b=>b.addEventListener("click",()=>{
      const id=b.dataset.deleteBook; bookLibrary=bookLibrary.filter(p=>p.id!==id); persistLibrary(); toast("Book removed from this device.");
    }));
  }
  $("save-to-library")?.addEventListener("click",()=>{
    const project=currentProject();
    const existing=bookLibrary.findIndex(p=>p.name===project.name);
    if(existing>=0) { project.id=bookLibrary[existing].id; bookLibrary[existing]=project; }
    else bookLibrary.push(project);
    if(persistLibrary()) { saveDraft(false); toast("Book saved to My Books on this phone."); }
  });
  $("backup-library")?.addEventListener("click",()=>{
    const backup={format:"cican-book-factory-backup",version:1,createdAt:new Date().toISOString(),books:bookLibrary,evidence:evidenceRecords,metadata:JSON.parse(localStorage.getItem("cican-book-factory-metadata-v1")||"{}"),checklist:JSON.parse(localStorage.getItem("cican-book-factory-checklist-v1")||"[]")};
    download(JSON.stringify(backup,null,2),"cican-book-factory-backup.json","application/json;charset=utf-8");
  });
  $("restore-library")?.addEventListener("click",()=>$("restore-file")?.click());
  $("restore-file")?.addEventListener("change",async event=>{
    const file=event.target.files?.[0]; if(!file)return;
    try {
      const data=JSON.parse(await file.text());
      if(data.format!=="cican-book-factory-backup"||!Array.isArray(data.books)) throw new Error("This is not a CICAN BOOK FACTORY backup.");
      const merged=[...bookLibrary];
      data.books.forEach(incoming=>{
        if(!incoming||typeof incoming!=="object")return;
        const index=merged.findIndex(p=>p.id===incoming.id||p.name===incoming.name);
        if(index>=0)merged[index]={...merged[index],...incoming}; else merged.push(incoming);
      });
      bookLibrary=merged;
      if(data.metadata&&typeof data.metadata==="object") { localStorage.setItem("cican-book-factory-metadata-v1",JSON.stringify(data.metadata)); metaFields.forEach(id=>{if($(id))$(id).value=data.metadata[id]||"";}); }
      if(Array.isArray(data.checklist)) { localStorage.setItem("cican-book-factory-checklist-v1",JSON.stringify(data.checklist)); checks.forEach((box,i)=>box.checked=!!data.checklist[i]); updateChecks(); }
      if(Array.isArray(data.evidence)) {
        const seen=new Set(evidenceRecords.map(x=>JSON.stringify(x)));
        data.evidence.forEach(x=>{const key=JSON.stringify(x);if(!seen.has(key)){evidenceRecords.push(x);seen.add(key);}});
        saveEvidence();
      }
      persistLibrary(); toast("Backup restored. Check My Books."); 
    } catch(error) { toast(error.message||"Could not read that backup file."); }
    event.target.value="";
  });
  renderLibrary();

  let aiDraftText="", aiDraftTask="";
  // Start with a clean prompt preview; generated prompts are temporary and are not saved.
  if ($("ai-output")) $("ai-output").hidden = true;
  if ($("ai-prompt-preview")) $("ai-prompt-preview").textContent = "";
  // Remove credentials left by the retired cloud-sync experiment.
  try { localStorage.removeItem("cican-book-factory-cloud-config-v1"); } catch(e) {}

  const taskLabels={
    outline:"Create a detailed, original nonfiction book outline. Include a clear reader promise, chapter goals, useful examples and exercises where appropriate. Identify research gaps. Do not invent evidence.",
    chapter:"Write the requested original book chapter for the specified reader. Be practical, clear and specific. Mark factual claims that need reliable sources. Never fabricate citations, quotations, statistics or personal experience.",
    edit:"Edit the supplied text for clarity, structure, grammar and reader usefulness. Preserve the author's meaning. Explain important changes and flag unsupported claims.",
    description:"Draft an accurate, compelling Amazon book description. Do not invent awards, endorsements, credentials or guaranteed outcomes.",
    keywords:"Suggest relevant reader-search keyword phrases from the supplied book details. Do not claim search volume, ranking or sales data.",
    reader_analysis:"Analyse only the reader feedback supplied. Separate recurring themes from isolated comments, state sample limitations, and do not claim statistical representativeness."
  };
  $("ai-generate")?.addEventListener("click",()=>{
    const task=$("ai-task").value;
    const existingOutline=$("outline").value.trim();
    const outlineLooksLikePrompt=/^You are helping with CICAN BOOK FACTORY[\\s\\S]*?TASK:/i.test(existingOutline);
    const safeOutline=outlineLooksLikePrompt ? "[Previous outline contains a copied CICAN prompt and has been excluded. Create a fresh outline.]" : existingOutline;
    const context=$("ai-context").value.trim()||[
      "Book title: "+$("title").value,"Author: "+$("author").value,"Target reader: "+$("bookreader").value,
      "Language: "+$("language").value,"Reader promise: "+$("promise").value,"Identified gap: "+$("gap").value,
      "Chapter outline: "+safeOutline,"Manuscript text: "+$("manuscript-body").value,
      task==="reader_analysis"?"Positive reader feedback: "+($("positive")?.value||""):"",
      task==="reader_analysis"?"Negative reader feedback: "+($("negative")?.value||""):""
    ].filter(Boolean).join("\n\n");
    if(!context.trim()){toast("Add book details or task instructions first.");return;}
    aiDraftTask=task;
    aiDraftText=[
      "You are helping with CICAN BOOK FACTORY, a reader-first publishing project.",
      "TASK: "+taskLabels[task],
      "EDITORIAL RULES: Be original and useful. Do not fabricate facts, sources, reviews, sales, rankings, quotations or citations. Distinguish evidence from assumptions. Mark claims that need verification. Respect copyright; do not imitate a living author's style or reproduce copyrighted source text.",
      "OUTPUT: Return a clean, well-structured result suitable for the requested task. Use the book's stated language. Do not claim research was performed unless sources are supplied.",
      "BOOK AND TASK CONTEXT:",
      context
    ].join("\n\n");
    $("ai-prompt-preview").textContent=aiDraftText;
    $("ai-result").value="";
    $("ai-apply").disabled=task==="reader_analysis";
    $("ai-output").hidden=false;
    toast("ChatGPT prompt prepared. Copy it and open ChatGPT.");
  });
  $("ai-apply")?.addEventListener("click",()=>{
    const response=$("ai-result").value.trim();
    if(!response){toast("Paste ChatGPT's response first.");return;}
    if(/^You are helping with CICAN BOOK FACTORY[\\s\\S]*?TASK:/i.test(response)){
      toast("That is the CICAN prompt, not ChatGPT's answer. Paste ChatGPT's completed response instead.");return;
    }
    if(aiDraftTask==="reader_analysis"){toast("Reader analysis is a report; copy it or save it in your notes.");return;}
    let destination="outline";
    if(aiDraftTask==="outline"){destination="outline";$("outline").value=response;}
    else if(aiDraftTask==="chapter"){destination="manuscript-body";$("manuscript-body").value=[$("manuscript-body").value.trim(),response].filter(Boolean).join("\n\n");}
    else if(aiDraftTask==="edit"){destination="manuscript-body";$("manuscript-body").value=response;}
    else if(aiDraftTask==="description"){destination="description";$("description").value=response;}
    else if(aiDraftTask==="keywords"){destination="keywords";$("keywords").value=response;}
    [destination].forEach(id=>$(id)?.dispatchEvent(new Event("input",{bubbles:true})));
    saveDraft(false);saveMetadata();
    const target=$(destination);
    const targetView=target?.closest(".view")?.id || "studio";
    showView(targetView);
    setTimeout(()=>{target?.scrollIntoView({behavior:"smooth",block:"center"});target?.focus();},100);
    toast("Added to "+(destination==="outline"?"Chapter outline":destination==="manuscript-body"?"Manuscript":destination)+". Saved on this device.");
  });
  // Copy only: the user chooses the existing ChatGPT conversation and pastes manually.
  $("ai-copy")?.addEventListener("click",async()=>{
    if(!aiDraftText)return;
    try{await navigator.clipboard.writeText(aiDraftText);toast("Prompt copied. Open ChatGPT and paste it.");}
    catch(e){toast("Select the prompt above and copy it manually.");}
  });

  $("download").addEventListener("click", () => {
    const content=manuscript();
    if(!content.trim()){toast("There is no book content to download yet.");return;}
    const filename=slug($("title").value || "cican-book-draft")+".md";
    download(content,filename,"text/markdown;charset=utf-8");
    toast("Download started: "+filename+". Check your phone's Downloads folder.");
  });

  const metaFields = ["subtitle","publisher","description","keywords"];
  function saveMetadata() {
    const data = {};
    metaFields.forEach(id => { if ($(id)) data[id] = $(id).value; });
    try { localStorage.setItem("cican-book-factory-metadata-v1", JSON.stringify(data)); } catch(e) {}
  }
  try {
    const meta = JSON.parse(localStorage.getItem("cican-book-factory-metadata-v1") || "{}");
    metaFields.forEach(id => { if ($(id) && meta[id]) $(id).value = meta[id]; });
  } catch(e) {}
  metaFields.forEach(id => {
    if ($(id)) { $(id).addEventListener("input", saveMetadata); $(id).addEventListener("change", saveMetadata); }
  });

  function fullBookText() {
    const body = $("manuscript-body")?.value.trim() || "";
    const title = $("title").value.trim() || "Untitled book";
    const subtitle = $("subtitle")?.value.trim() || "";
    const author = $("author").value.trim() || "Author to be confirmed";
    const promise = $("promise").value.trim();
    const gap = $("gap").value.trim();
    const outline = $("outline").value.trim();
    return "# " + title + (subtitle ? "\n\n" + subtitle : "") + "\n\nBy " + author +
      (promise ? "\n\n## Reader promise\n\n" + promise : "") +
      (gap ? "\n\n## The gap this book addresses\n\n" + gap : "") +
      (body ? "\n\n" + body : "\n\n## Chapter outline\n\n" + (outline || "Outline not yet written.")) +
      "\n\n---\n\nPrepared with CICAN BOOK FACTORY. Review facts, rights, originality and completeness before publication.";
  }
  const encoder = new TextEncoder();
  const crcTable = (() => {
    const table = new Uint32Array(256);
    for (let n=0;n<256;n++) { let c=n; for(let k=0;k<8;k++) c=(c&1)?(0xedb88320^(c>>>1)):(c>>>1); table[n]=c>>>0; }
    return table;
  })();
  function crc32(bytes) {
    let c=0xffffffff;
    for (const b of bytes) c=crcTable[(c^b)&255]^(c>>>8);
    return (c^0xffffffff)>>>0;
  }
  function zipStore(files) {
    const local=[], central=[]; let offset=0;
    const u16=n=>{const a=new Uint8Array(2);new DataView(a.buffer).setUint16(0,n,true);return a;};
    const u32=n=>{const a=new Uint8Array(4);new DataView(a.buffer).setUint32(0,n>>>0,true);return a;};
    const join=parts=>{const size=parts.reduce((s,p)=>s+p.length,0),out=new Uint8Array(size);let at=0;for(const p of parts){out.set(p,at);at+=p.length;}return out;};
    for (const file of files) {
      const name=encoder.encode(file.name), data=typeof file.data==="string"?encoder.encode(file.data):file.data;
      const crc=crc32(data), flags=0x0800, method=0, time=0,date=0x0021;
      const header=join([u32(0x04034b50),u16(20),u16(flags),u16(method),u16(time),u16(date),u32(crc),u32(data.length),u32(data.length),u16(name.length),u16(0),name]);
      local.push(header,data);
      const dir=join([u32(0x02014b50),u16(20),u16(20),u16(flags),u16(method),u16(time),u16(date),u32(crc),u32(data.length),u32(data.length),u16(name.length),u16(0),u16(0),u16(0),u16(0),u32(0),u32(offset),name]);
      central.push(dir); offset+=header.length+data.length;
    }
    const centralBytes=join(central), localBytes=join(local);
    const end=join([u32(0x06054b50),u16(0),u16(0),u16(files.length),u16(files.length),u32(centralBytes.length),u32(localBytes.length),u16(0)]);
    return join([localBytes,centralBytes,end]);
  }
  function xml(s) {
    return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&apos;");
  }
  function textBlocks(markdown, mode) {
    return markdown.split(/\r?\n/).map(line=>line.trim()).filter(Boolean).map(line=>{
      const heading=line.match(/^(#{1,3})\s+(.*)$/);
      const text=xml(line.replace(/^#{1,3}\s+/,"").replace(/\*\*/g,""));
      if (mode==="docx") {
        const style=heading?(heading[1].length===1?"Title":"Heading1"):"Normal";
        return '<w:p><w:pPr><w:pStyle w:val="'+style+'"/></w:pPr><w:r><w:t xml:space="preserve">'+text+'</w:t></w:r></w:p>';
      }
      return heading?'<h'+Math.min(3,heading[1].length)+'>'+text+'</h'+Math.min(3,heading[1].length)+'>':'<p>'+text+'</p>';
    }).join("");
  }
  function exportEpub() {
    const title=$("title").value.trim()||"Untitled book", author=$("author").value.trim()||"Author to be confirmed";
    const body=textBlocks(fullBookText(),"epub");
    const files=[
      {name:"mimetype",data:"application/epub+zip"},
      {name:"META-INF/container.xml",data:'<?xml version="1.0"?><container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>'},
      {name:"OEBPS/content.opf",data:'<?xml version="1.0" encoding="UTF-8"?><package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="bookid"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:identifier id="bookid">urn:uuid:cican-'+Date.now()+'</dc:identifier><dc:title>'+xml(title)+'</dc:title><dc:creator>'+xml(author)+'</dc:creator><dc:publisher>'+xml($("publisher")?.value||"CICAN BOOK FACTORY") + '</dc:publisher><dc:description>'+xml($("description")?.value||"") + '</dc:description>'+($("keywords")?.value||"").split(",").map(k=>k.trim()).filter(Boolean).map(k=>'<dc:subject>'+xml(k)+'</dc:subject>').join("")+'<dc:language>'+({English:"en",Romanian:"ro",German:"de",French:"fr",Spanish:"es"}[$("language").value]||"en")+'</dc:language></metadata><manifest><item id="nav" href="nav.xhtml" properties="nav" media-type="application/xhtml+xml"/><item id="chapter" href="chapter.xhtml" media-type="application/xhtml+xml"/></manifest><spine><itemref idref="chapter"/></spine></package>'},
      {name:"OEBPS/nav.xhtml",data:'<?xml version="1.0" encoding="UTF-8"?><html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops"><head><title>Contents</title></head><body><nav epub:type="toc"><h1>Contents</h1><ol><li><a href="chapter.xhtml">'+xml(title)+'</a></li></ol></nav></body></html>'},
      {name:"OEBPS/chapter.xhtml",data:'<?xml version="1.0" encoding="UTF-8"?><html xmlns="http://www.w3.org/1999/xhtml"><head><title>'+xml(title)+'</title><style>body{font-family:serif;line-height:1.5}p{margin:0 0 1em}h1,h2{page-break-after:avoid}</style></head><body>'+body+'</body></html>'}
    ];
    download(zipStore(files),slug(title)+".epub","application/epub+zip");
  }
  function exportDocx() {
    const title=$("title").value.trim()||"Untitled book";
    const body=textBlocks(fullBookText(),"docx");
    const documentXml='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+body+'<w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440"/></w:sectPr></w:body></w:document>';
    const files=[
      {name:"[Content_Types].xml",data:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>'},
      {name:"_rels/.rels",data:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'},
      {name:"word/styles.xml",data:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style><w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:basedOn w:val="Normal"/><w:rPr><w:b/><w:sz w:val="36"/></w:rPr></w:style><w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:rPr><w:b/><w:sz w:val="28"/></w:rPr></w:style></w:styles>'},
      {name:"word/_rels/document.xml.rels",data:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rIdStyles" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'},
      {name:"word/document.xml",data:documentXml}
    ];
    download(zipStore(files),slug(title)+".docx","application/vnd.openxmlformats-officedocument.wordprocessingml.document");
  }
  function printPdf() {
    const popup=window.open("","_blank");
    if (!popup) { toast("Allow pop-ups for CICAN to create your PDF preview."); return; }
    const title=$("title").value.trim()||"Untitled book";
    popup.document.write('<!doctype html><html><head><meta charset="utf-8"><title>'+xml(title)+'</title><style>body{font-family:Georgia,serif;max-width:760px;margin:50px auto;padding:0 30px;color:#111;line-height:1.65}h1{font-size:28px}h2{margin-top:2em;page-break-after:avoid}p{white-space:pre-wrap}@page{size:A4;margin:22mm}@media print{body{margin:0;padding:0}}</style></head><body>'+textBlocks(fullBookText(),"epub")+'</body></html>');
    popup.document.close(); popup.focus(); setTimeout(()=>popup.print(),500);
  }
  $("export-epub")?.addEventListener("click",exportEpub);
  $("export-docx")?.addEventListener("click",exportDocx);
  $("print-pdf")?.addEventListener("click",printPdf);

  function download(content, name, type) {
    const blob = new Blob([content], {type}), url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove(); window.setTimeout(() => URL.revokeObjectURL(url), 60000);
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
  try { const savedChecks=JSON.parse(localStorage.getItem("cican-book-factory-checklist-v1")||"[]"); checks.forEach((box,i)=>box.checked=!!savedChecks[i]); } catch(e) {}
  updateChecks();
  checks.forEach(x => x.addEventListener("change", () => { updateChecks(); try { localStorage.setItem("cican-book-factory-checklist-v1",JSON.stringify([...checks].map(box=>box.checked))); } catch(e) {} }));
  try {
    const saved = localStorage.getItem("cican-book-factory-draft");
    if (saved) {
      const match = saved.match(/^# (.*)$/m); if (match) $("title").value = match[1];
      const author = saved.match(/\*\*Author:\*\* (.*)/); if (author) $("author").value = author[1];
      const target = saved.match(/\*\*Target reader:\*\* (.*)/); if (target) $("bookreader").value = target[1];
      const language = saved.match(/\*\*Language:\*\* (.*)/); if (language) $("language").value = language[1];
      const promise = saved.split("## Reader promise\n\n")[1]?.split("\n\n## The gap")[0]; if (promise) $("promise").value = promise;
      const gap = saved.split("## The gap this book addresses\n\n")[1]?.split("\n\n## Chapter outline")[0]; if (gap) $("gap").value = gap;
      const outline = saved.split("## Chapter outline\n\n")[1]?.split("\n\n## Manuscript")[0]?.split("\n\n---")[0]; if (outline) $("outline").value = outline;
      const body = saved.split("## Manuscript\n\n")[1]?.split("\n\n---")[0]; if (body && body !== "Full chapter text has not yet been added.") $("manuscript-body").value = body;
    }
  } catch(e) {}
  const draftFields = ["title","author","bookreader","language","promise","gap","outline","manuscript-body"];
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
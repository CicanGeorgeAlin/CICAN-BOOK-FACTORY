(()=>{
const $=id=>document.getElementById(id);
const libraryKey="cican-book-factory-library-v1";
let books=[];try{books=JSON.parse(localStorage.getItem(libraryKey)||"[]");if(!Array.isArray(books))books=[]}catch(e){books=[]}
let promptText="";
const toast=m=>{const t=$("toast");t.textContent=m;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2400)};
const isPrompt=s=>/^You are helping with CICAN BOOK FACTORY[\s\S]*?TASK:/i.test(String(s||"").trim());
function clean(s){return isPrompt(s)?"":String(s||"")}
function render(){
 const host=$("library");
 if(!books.length){host.innerHTML="<p>No saved books yet.</p>";return}
 host.innerHTML=books.slice().sort((a,b)=>(b.updatedAt||"").localeCompare(a.updatedAt||"")).map(b=>'<div class="book-row"><strong>'+esc(b.name||b.title||"Untitled book")+'</strong><button class="secondary" data-open="'+esc(b.id)+'">Open book</button></div>').join("");
 host.querySelectorAll("[data-open]").forEach(btn=>btn.addEventListener("click",()=>{const b=books.find(x=>x.id===btn.dataset.open);if(!b)return;$("title").value=b.title||b.name||"";$("promise").value=b.promise||b.gap||"";$("bookreader").value=b.bookreader||"";$("manuscript").value=clean(b["manuscript-body"]||b.manuscript||"");$("instructions").value="";$("prompt-area").hidden=true;promptText="";$("status").textContent="Opened saved book on this device.";window.scrollTo({top:0,behavior:"smooth"});}));
}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
$("prepare").addEventListener("click",()=>{
 const title=$("title").value.trim(),about=$("promise").value.trim(),reader=$("bookreader").value.trim(),extra=$("instructions").value.trim();
 if(!about&&!title){toast("Add a book title or describe your idea first.");return}
 promptText=["You are helping create an original, useful book for CICAN BOOK FACTORY.","Create a clear, practical book draft using the details below. Ask a brief question only if essential information is missing. Do not invent facts, statistics, citations, reviews, awards or personal experience. Mark claims that need checking. Respect copyright.","Book title: "+(title||"To be developed"),"Book subject and goal: "+(about||"Please help develop the idea"),"Target reader: "+(reader||"To be identified"),"Extra instructions: "+(extra||"None"),"Return a structured result with a strong title, reader promise, chapter outline and useful original content."].join("\n\n");
 $("prompt").textContent=promptText;$("prompt-area").hidden=false;toast("Your request is ready.");
});
$("copy").addEventListener("click",async()=>{if(!promptText)return;try{await navigator.clipboard.writeText(promptText);toast("Copied. Paste it into your chosen ChatGPT conversation.");}catch(e){toast("Select the request above and copy it.");}});
function project(){return {id:"book-"+Date.now()+"-"+Math.random().toString(36).slice(2,7),name:$("title").value.trim()||"Untitled book",title:$("title").value.trim(),author:"",bookreader:$("bookreader").value,promise:$("promise").value,gap:"",outline:"", "manuscript-body":clean($("manuscript").value),subtitle:"",publisher:"",description:"",keywords:"",updatedAt:new Date().toISOString()}}
$("save").addEventListener("click",()=>{
 const p=project();if(!p["manuscript-body"]&&!p.promise&&!p.title){toast("Add some book details or text before saving.");return}
 const i=books.findIndex(b=>b.name===p.name);if(i>=0){p.id=books[i].id;books[i]=p}else books.push(p);
 try{localStorage.setItem(libraryKey,JSON.stringify(books));localStorage.setItem("cican-book-factory-simple-draft-v1",JSON.stringify(p));render();$("status").textContent="Saved on this device.";toast("Book saved.");}catch(e){toast("Could not save. Please download a backup.");}
});
$("download").addEventListener("click",()=>{
 const p=project();const md="# "+(p.title||"Untitled book")+"\n\n"+(p.promise?"## About this book\n\n"+p.promise+"\n\n":"")+(p.bookreader?"**For:** "+p.bookreader+"\n\n":"")+(p["manuscript-body"]||"No manuscript text added yet.");
 const blob=new Blob([md],{type:"text/markdown;charset=utf-8"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=(p.title||"cican-book").toLowerCase().replace(/[^a-z0-9]+/g,"-")+".md";a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);toast("Book draft downloaded.");
});
$("backup").addEventListener("click",()=>{const data={format:"cican-book-factory-backup",version:2,createdAt:new Date().toISOString(),books};const blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="cican-book-factory-backup.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);toast("Backup downloaded.");});
$("restore").addEventListener("change",async e=>{const file=e.target.files?.[0];if(!file)return;try{const d=JSON.parse(await file.text());if(d.format!=="cican-book-factory-backup"||!Array.isArray(d.books))throw Error("This is not a CICAN backup.");for(const b of d.books){if(!b||typeof b!=="object")continue;const cleanBook={...b};if(isPrompt(cleanBook.outline))cleanBook.outline="";if(isPrompt(cleanBook["manuscript-body"]))cleanBook["manuscript-body"]="";const i=books.findIndex(x=>x.id===cleanBook.id||x.name===cleanBook.name);if(i>=0)books[i]={...books[i],...cleanBook};else books.push(cleanBook)}localStorage.setItem(libraryKey,JSON.stringify(books));render();toast("Backup restored.");}catch(err){toast(err.message||"Could not restore backup.");}e.target.value="";});
try{const saved=JSON.parse(localStorage.getItem("cican-book-factory-simple-draft-v1")||"null");if(saved){$("title").value=saved.title||"";$("promise").value=saved.promise||"";$("bookreader").value=saved.bookreader||"";$("manuscript").value=clean(saved["manuscript-body"]||"");}}catch(e){}
render();
if("serviceWorker"in navigator){addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}))}
})();
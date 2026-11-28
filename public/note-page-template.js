/* Note Page reference controls. Reuse with /note-page-template.css. */
(function(){
"use strict";
var root=document.documentElement,main=document.getElementById("note-content"),toast=document.getElementById("note-toast"),toastTimer;
var STYLES=["clean","editorial","product","swiss"],MODES=["system","light","dark"];
function read(key){try{return localStorage.getItem(key)}catch(e){return null}}
function save(key,val){try{localStorage.setItem(key,val)}catch(e){}}
function setMode(mode){if(MODES.indexOf(mode)<0)mode="system";if(mode==="system")root.removeAttribute("data-theme");else root.setAttribute("data-theme",mode);
document.querySelectorAll("[data-theme-choice]").forEach(function(b){b.setAttribute("aria-pressed",String(b.dataset.themeChoice===mode))});save("note-template-theme",mode);}
function setStyle(style){if(STYLES.indexOf(style)<0)style="clean";root.dataset.style=style;document.querySelectorAll("[data-style-choice]").forEach(function(b){b.setAttribute("aria-pressed",String(b.dataset.styleChoice===style))});document.getElementById("style-selected").textContent=style[0].toUpperCase()+style.slice(1);document.getElementById("style-dot").dataset.swatch=style;save("note-template-style",style);}
setStyle(read("note-template-style")||"clean");setMode(read("note-template-theme")||"system");
document.querySelectorAll("[data-theme-choice]").forEach(function(b){b.addEventListener("click",function(){setMode(b.dataset.themeChoice)})});
document.querySelectorAll("[data-style-choice]").forEach(function(b){b.addEventListener("click",function(){setStyle(b.dataset.styleChoice);b.closest("details").open=false})});
document.querySelectorAll(".menu").forEach(function(m){m.addEventListener("keydown",function(e){if(e.key==="Escape"){m.open=false;m.querySelector("summary").focus()}})});
document.addEventListener("click",function(e){document.querySelectorAll(".menu[open]").forEach(function(m){if(!m.contains(e.target))m.open=false})});
function notify(s){toast.textContent=s;toast.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(function(){toast.hidden=true},5000)}
const highlighter = window.hljs;
if (highlighter && main) {
  highlighter.configure({
    languages: ["bash", "c", "cpp", "csharp", "css", "diff", "go", "java", "javascript",
      "json", "python", "ruby", "rust", "sql", "xml", "yaml"]
  });
  main.querySelectorAll("pre > code").forEach(code => {
    const explicitLanguage = [...code.classList].find(name => /^lang(?:uage)?-/.test(name));
    if (explicitLanguage && !highlighter.getLanguage(explicitLanguage.replace(/^lang(?:uage)?-/, ""))) return;
    highlighter.highlightElement(code);
  });
}
document.querySelectorAll("[data-copy-code]").forEach(function(button){button.addEventListener("click",function(){var code=button.parentElement.querySelector("pre code");if(!code)return;
if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(code.textContent).then(function(){notify("예시 코드가 복사됐습니다.")}).catch(function(){notify("복사가 제한된 브라우저입니다.")})}
else notify("복사 기능을 지원하는 브라우저가 필요합니다.");})});
var checks=[].slice.call(document.querySelectorAll("[data-example-check]"));var checkOutput=document.getElementById("check-result");
function checkCount(){if(!checkOutput)return;var done=checks.filter(function(c){return c.checked}).length;checkOutput.textContent=done+" / "+checks.length+"개 확인";}checks.forEach(function(c){c.addEventListener("change",checkCount)});checkCount();
var topBtn=document.getElementById("back-to-top");
function scrollState(){var visible=window.scrollY>300;topBtn.classList.toggle("is-visible",visible);topBtn.tabIndex=visible?0:-1}
addEventListener("scroll",scrollState,{passive:true});scrollState();
topBtn.addEventListener("click",function(){var reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;window.scrollTo({top:0,behavior:reduced?"auto":"smooth"})});
function safeName(){return(document.querySelector("h1")?.textContent||"note-format-example").trim().replace(/[\\/:*?"<>|]+/g," ").slice(0,70)}
function cssForSnapshot(){var chunks=[];[].slice.call(document.styleSheets).forEach(function(sheet){try{[].slice.call(sheet.cssRules).forEach(function(rule){chunks.push(rule.cssText)})}catch(e){}});return chunks.join("\n").replace(/:root\b/g,"[data-snapshot-root]")}
async function longImage(format){
if(!main||main.hidden)throw Error("본문이 표시되지 않았습니다.");
var width=Math.max(320,Math.ceil(document.documentElement.clientWidth));
var h=Math.max(400,Math.ceil(main.scrollHeight+90));
var snap=document.createElement("div");snap.setAttribute("xmlns","http://www.w3.org/1999/xhtml");snap.setAttribute("data-snapshot-root","");
snap.dataset.style=root.dataset.style||"clean";
snap.dataset.theme=root.dataset.theme||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");
snap.style.cssText="background:var(--bg);color:var(--ink);font:16px/1.8 -apple-system,BlinkMacSystemFont,'Apple SD Gothic Neo','Noto Sans KR',sans-serif;width:"+width+"px;min-height:"+h+"px;padding:30px 0 50px;box-sizing:border-box";
var style=document.createElement("style");style.textContent=cssForSnapshot();snap.appendChild(style);
var clone=main.cloneNode(true);clone.removeAttribute("id");
clone.querySelectorAll("script,button,input,select,textarea,[hidden],.copy-button").forEach(function(el){el.remove()});
snap.appendChild(clone);
var xml=new XMLSerializer().serializeToString(snap);
var svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+width+'" height="'+h+'"><foreignObject x="0" y="0" width="100%" height="100%">'+xml+"</foreignObject></svg>";
var img=new Image();
// Chromium treats a blob SVG with foreignObject as cross-origin on canvas.
img.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg);await img.decode();var scale=Math.min(2,16384/width,16384/h,Math.sqrt(85000000/(width*h))),canvas=document.createElement("canvas");
canvas.width=Math.floor(width*scale);canvas.height=Math.floor(h*scale);
var ctx=canvas.getContext("2d");if(!ctx)throw Error("Canvas unavailable");
ctx.fillStyle=getComputedStyle(document.body).backgroundColor;ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);
return await new Promise(function(resolve,reject){canvas.toBlob(function(blob){blob?resolve(blob):reject(Error("이미지 생성 실패"))},"image/"+format,.92)});
}
document.querySelectorAll("[data-export-format]").forEach(function(b){b.addEventListener("click",async function(){b.closest("details").open=false;var format=b.dataset.exportFormat;
if(format==="print"){window.print();return}
b.disabled=true;notify("긴 이미지를 만드는 중입니다.");
try{var blob=await longImage(format),ext=({"image/jpeg":"jpg","image/webp":"webp","image/png":"png"})[blob.type]||"png",url=URL.createObjectURL(blob),a=document.createElement("a");
a.href=url;a.download=safeName()+"."+ext;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(url)},8000);
notify("이미지를 저장했습니다.")}
catch(e){notify("이 브라우저에서는 긴 이미지가 제한될 수 있습니다. Print / PDF를 사용하세요.")}
finally{b.disabled=false}})});
})();

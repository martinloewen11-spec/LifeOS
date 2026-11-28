(() => {
"use strict";
const KEY="lifeos-stylefood-v2";
const defaults={clothes:[],outfits:[],recipes:[],shopping:[]};
const load=()=>{try{const current=localStorage.getItem(KEY);if(current)return {...defaults,...JSON.parse(current)};const legacy=JSON.parse(localStorage.getItem("lifeos-stylefood-v1")||"{}");const clothes=(legacy.clothes||[]).map(x=>({...x,category:x.category==="Accessoire"?"Accessoires":x.category}));return {...defaults,...legacy,clothes}}catch{return {...defaults}}};
let data=load(),pendingPhoto="",pendingOriginalPhoto="";
const $=id=>document.getElementById(id);
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const id=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const notify=m=>{const t=$("toast");if(t){t.textContent=m;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2200)}};
function save(){try{localStorage.setItem(KEY,JSON.stringify(data));return true}catch(e){notify("Der Speicher ist voll. Bitte verwende ein kleineres Foto.");return false}}
const tops=["T-Shirts","Longsleeves","Pullover & Hoodies"];
function image(x,cls=""){return x.photo?'<img class="'+cls+'" src="'+x.photo+'" alt="'+esc(x.name)+'">':'<div class="wardrobe-placeholder '+cls+'">◈</div>'}
function renderWardrobe(){
 const root=$("wardrobeList");if(!root)return;
 $("wardrobeCount").textContent=data.clothes.length+" Stück";
 root.innerHTML=data.clothes.length?data.clothes.map(x=>'<article class="wardrobe-card">'+image(x)+'<div class="wardrobe-info"><b>'+esc(x.name)+'</b><small>'+esc(x.category)+' · '+esc(x.color||"Keine Farbe")+'</small><small>'+esc([x.brand,x.type].filter(Boolean).join(" · "))+'</small>'+(x.note?'<small>'+esc(x.note)+'</small>':"")+'</div><button type="button" class="delete-button" data-clothes-delete="'+x.id+'" aria-label="Kleidungsstück entfernen">×</button></article>').join(""):'<div class="empty-state">Dein Kleiderschrank ist noch leer. Füge oben dein erstes Kleidungsstück hinzu.</div>';
}
function optionsFor(selectId,cats,optional){
 const el=$(selectId);if(!el)return;
 const items=data.clothes.filter(x=>cats.includes(x.category));
 el.innerHTML=(optional?'<option value="">Nicht auswählen</option>': '<option value="">Bitte auswählen</option>')+items.map(x=>'<option value="'+x.id+'">'+esc(x.name)+' · '+esc(x.color||x.category)+'</option>').join("");
 el.disabled=!items.length;
}
function refreshSelectors(){
 optionsFor("manualPants",["Hosen"],false);optionsFor("manualTop",tops,false);
 optionsFor("manualJacket",["Jacken"],true);optionsFor("manualShoes",["Schuhe"],true);optionsFor("manualAccessory",["Accessoires"],true);
}
function getById(value){return data.clothes.find(x=>x.id===value)}
function outfitItems(ids){return ids.map(getById).filter(Boolean)}
function renderOutfitPreview(items,style,occasion){
 const root=$("outfitPreview");if(!items.length){root.className="outfit-preview empty-state";root.textContent="Wähle mindestens eine Hose und ein Oberteil aus.";return}
 root.className="outfit-preview";
 root.innerHTML='<div class="outfit-preview-head"><div><p class="eyebrow">DEINE KOMBINATION</p><h3>'+esc(style)+' · '+esc(occasion)+'</h3></div></div><div class="outfit-collage">'+items.map(x=>'<div class="outfit-piece">'+image(x)+'<b>'+esc(x.name)+'</b><small>'+esc(x.category)+'</small></div>').join("")+'</div><form id="saveOutfitForm" class="save-outfit-form"><input id="saveOutfitName" maxlength="80" placeholder="Name für dein Outfit" value="'+esc(style+" · "+occasion)+'" required><button class="primary-button">Outfit speichern</button></form>';
 $("saveOutfitForm").addEventListener("submit",e=>{e.preventDefault();const name=$("saveOutfitName").value.trim();if(!name)return;data.outfits.unshift({id:id(),name,style,occasion,items:items.map(x=>x.id),created:new Date().toISOString()});if(save()){renderSaved();notify("Outfit gespeichert.")}});
}
function renderSaved(){
 const root=$("savedOutfits");if(!root)return;
 $("savedOutfitCount").textContent=data.outfits.length+" gespeichert";
 root.innerHTML=data.outfits.length?data.outfits.map(o=>{const items=outfitItems(o.items||[]);return '<article class="saved-outfit"><div><b>'+esc(o.name)+'</b><small>'+esc(o.style)+' · '+esc(o.occasion)+'</small></div><div class="saved-outfit-grid">'+items.map(x=>image(x)).join("")+'</div><div class="lifestyle-actions"><button type="button" data-outfit-load="'+o.id+'">Ansehen</button><button type="button" data-outfit-delete="'+o.id+'">Entfernen</button></div></article>'}).join(""):'<div class="empty-state">Hier erscheinen deine gespeicherten Outfits.</div>';
}
function chooseStyled(list,style,occasion){
 if(!list.length)return null;
 const score=x=>{
  const text=[x.name,x.color,x.brand,x.type,x.category].join(" ").toLowerCase();let n=0;
  if(style==="All Black"&&/(schwarz|black|anthrazit|dunkel)/.test(text))n+=5;
  if(style==="Streetwear"&&/(baggy|oversized|cargo|street|graphic|wide|sneaker)/.test(text))n+=4;
  if(style==="Clean / Minimalistisch"&&/(weiß|white|schwarz|black|grau|grey|beige|navy|straight|minimal)/.test(text))n+=4;
  if(style==="Casual"&&/(basic|regular|straight|denim|jeans|hoodie)/.test(text))n+=3;
  if(style==="Sportlich"&&/(sport|training|track|sneaker|funktion)/.test(text))n+=4;
  if(style==="Elegant"&&/(schwarz|black|navy|beige|straight|clean|leder)/.test(text))n+=4;
  if(occasion==="Sport"&&/(sport|training|track|sneaker)/.test(text))n+=3;
  if(occasion==="Schule"&&/(basic|clean|straight|hoodie|sneaker)/.test(text))n+=2;
  if(occasion==="Besonderer Anlass"&&/(elegant|clean|leder|schwarz|black)/.test(text))n+=2;
  return n;
 };
 const weighted=list.map(x=>({x,w:1+score(x)})),total=weighted.reduce((a,x)=>a+x.w,0);let r=Math.random()*total;
 for(const item of weighted){r-=item.w;if(r<=0)return item.x}return list[list.length-1];
}
function generate(){
 const style=$("outfitStyle").value,occasion=$("outfitOccasion").value;
 const pants=chooseStyled(data.clothes.filter(x=>x.category==="Hosen"),style,occasion),top=chooseStyled(data.clothes.filter(x=>tops.includes(x.category)),style,occasion);
 if(!pants||!top){notify("Füge zuerst mindestens eine Hose und ein Oberteil hinzu.");return}
 const items=[pants,top,chooseStyled(data.clothes.filter(x=>x.category==="Jacken"),style,occasion),chooseStyled(data.clothes.filter(x=>x.category==="Schuhe"),style,occasion),chooseStyled(data.clothes.filter(x=>x.category==="Accessoires"),style,occasion)].filter(Boolean);
 renderOutfitPreview(items,style,occasion);
}
function createManual(){
 const p=getById($("manualPants").value),t=getById($("manualTop").value);
 if(!p||!t){notify("Bitte wähle mindestens eine Hose und ein Oberteil.");return}
 const items=[p,t,getById($("manualJacket").value),getById($("manualShoes").value),getById($("manualAccessory").value)].filter(Boolean);
 renderOutfitPreview(items,$("outfitStyle").value,$("outfitOccasion").value);
}
function switchTab(name){
 document.querySelectorAll("[data-style-tab]").forEach(b=>b.classList.toggle("selected",b.dataset.styleTab===name));
 document.querySelectorAll("[data-style-panel]").forEach(p=>p.hidden=p.dataset.stylePanel!==name);
 if(name==="creator")refreshSelectors();
 if(name==="saved")renderSaved();
}
async function readPhoto(file){
 if(!file)return "";
 if(!file.type.startsWith("image/")){notify("Bitte wähle eine Bilddatei.");return ""}
 try{
  const bitmap=await createImageBitmap(file),scale=Math.min(1,900/Math.max(bitmap.width,bitmap.height)),canvas=document.createElement("canvas");
  canvas.width=Math.round(bitmap.width*scale);canvas.height=Math.round(bitmap.height*scale);
  canvas.getContext("2d").drawImage(bitmap,0,0,canvas.width,canvas.height);
  return canvas.toDataURL("image/jpeg",.76);
 }catch{return await new Promise(resolve=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>resolve("");reader.readAsDataURL(file)})}
}
function setPendingPhoto(value){pendingPhoto=value;$("stylePhotoPreview").hidden=!value;$("stylePhotoPreview").innerHTML=value?'<img src="'+value+'" alt="Lokal bearbeitetes Kleidungsfoto">':"";$("removeStylePhoto").hidden=!value}
async function makeLocal3D(source){
 if(!source)return "";
 try{
  const img=await new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src=source});
  const scale=Math.min(1,700/Math.max(img.naturalWidth,img.naturalHeight));
  const w=Math.max(1,Math.round(img.naturalWidth*scale)),h=Math.max(1,Math.round(img.naturalHeight*scale));
  const base=document.createElement("canvas");base.width=w;base.height=h;
  const bctx=base.getContext("2d",{willReadFrequently:true});bctx.drawImage(img,0,0,w,h);
  const frame=bctx.getImageData(0,0,w,h),px=frame.data,count=w*h;
  const sample=(x,y)=>{const k=(y*w+x)*4;return [px[k],px[k+1],px[k+2]]};
  const corners=[sample(0,0),sample(w-1,0),sample(0,h-1),sample(w-1,h-1)];
  const bg=[0,1,2].map(n=>corners.reduce((a,c)=>a+c[n],0)/4);
  const seen=new Uint8Array(count),stack=new Int32Array(count);let top=0;
  const add=(i)=>{if(i<0||i>=count||seen[i])return;const k=i*4,dr=px[k]-bg[0],dg=px[k+1]-bg[1],db=px[k+2]-bg[2];if(Math.sqrt(dr*dr+dg*dg+db*db)<66){seen[i]=1;stack[top++]=i}};
  for(let x=0;x<w;x++){add(x);add((h-1)*w+x)}
  for(let y=1;y<h-1;y++){add(y*w);add(y*w+w-1)}
  while(top){const i=stack[--top],x=i%w,y=(i/w)|0,k=i*4;px[k+3]=0;if(x>0)add(i-1);if(x<w-1)add(i+1);if(y>0)add(i-w);if(y<h-1)add(i+w)}
  bctx.putImageData(frame,0,0);
  const out=document.createElement("canvas");out.width=w;out.height=h;
  const ctx=out.getContext("2d");
  ctx.save();ctx.shadowColor="rgba(0,0,0,.30)";ctx.shadowBlur=Math.max(8,w*.018);ctx.shadowOffsetX=w*.012;ctx.shadowOffsetY=h*.018;ctx.drawImage(base,0,0);ctx.restore();
  ctx.drawImage(base,0,0);
  return out.toDataURL("image/png");
 }catch(error){return source}
}
async function loadClothingPhoto(file){
 const original=await readPhoto(file);if(!original)return;
 pendingOriginalPhoto=original;
 notify("Foto wird lokal bearbeitet …");
 const result=await makeLocal3D(original);
 setPendingPhoto(result);
 notify("Lokale 3D-Optik erstellt. Bitte Ergebnis prüfen.");
}
$("styleCamera")?.addEventListener("change",async e=>{await loadClothingPhoto(e.target.files[0])});
$("styleGallery")?.addEventListener("change",async e=>{await loadClothingPhoto(e.target.files[0])});
$("removeStylePhoto")?.addEventListener("click",()=>{pendingPhoto="";pendingOriginalPhoto="";$("styleCamera").value="";$("styleGallery").value="";setPendingPhoto("")});
$("styleForm")?.addEventListener("submit",e=>{
 e.preventDefault();const name=$("styleName").value.trim();if(!name)return;
 data.clothes.unshift({id:id(),name,category:$("styleCategory").value,color:$("styleColor").value.trim(),brand:$("styleBrand").value.trim(),type:$("styleType").value.trim(),note:$("styleNote").value.trim(),photo:pendingPhoto,originalPhoto:pendingOriginalPhoto});
 if(save()){e.target.reset();pendingPhoto="";pendingOriginalPhoto="";$("styleCamera").value="";$("styleGallery").value="";setPendingPhoto("");renderWardrobe();refreshSelectors();notify("Im Kleiderschrank gespeichert.")}
});
$("generateOutfit")?.addEventListener("click",generate);
$("createManualOutfit")?.addEventListener("click",createManual);
document.querySelectorAll("[data-style-tab]").forEach(b=>b.addEventListener("click",()=>switchTab(b.dataset.styleTab)));
document.addEventListener("click",e=>{
 const del=e.target.closest("[data-clothes-delete]");if(del){data.clothes=data.clothes.filter(x=>x.id!==del.dataset.clothesDelete);data.outfits=data.outfits.filter(o=>!(o.items||[]).includes(del.dataset.clothesDelete));save();renderWardrobe();renderSaved();refreshSelectors()}
 const od=e.target.closest("[data-outfit-delete]");if(od){data.outfits=data.outfits.filter(o=>o.id!==od.dataset.outfitDelete);save();renderSaved()}
 const load=e.target.closest("[data-outfit-load]");if(load){const o=data.outfits.find(x=>x.id===load.dataset.outfitLoad);if(o){switchTab("creator");$("outfitStyle").value=o.style;$("outfitOccasion").value=o.occasion;renderOutfitPreview(outfitItems(o.items||[]),o.style,o.occasion)}}
});
/* Existing recipes and shopping list remain in the same isolated store. */
function renderFood(){
 const recipes=$("recipeList"),shopping=$("shoppingList");
 if(recipes)recipes.innerHTML=data.recipes.length?data.recipes.map(x=>'<article class="lifestyle-card"><h3>'+esc(x.name)+'</h3>'+(x.ingredients?'<p><b>Zutaten</b><br>'+esc(x.ingredients)+'</p>':"")+(x.steps?'<p><b>Zubereitung / Notizen</b><br>'+esc(x.steps)+'</p>':"")+'<div class="lifestyle-actions"><button data-life-delete="recipes" data-id="'+x.id+'">Entfernen</button></div></article>').join(""):'<p class="empty-state">Noch keine Rezepte gespeichert.</p>';
 if(shopping)shopping.innerHTML=data.shopping.map(x=>'<div class="shopping-row '+(x.done?"done":"")+'"><input type="checkbox" data-shop-toggle="'+x.id+'" '+(x.done?"checked":"")+' aria-label="Erledigt"><span>'+esc(x.name)+'</span><button data-life-delete="shopping" data-id="'+x.id+'">Entfernen</button></div>').join("");
}
$("recipeForm")?.addEventListener("submit",e=>{e.preventDefault();const name=$("recipeName").value.trim();if(!name)return;data.recipes.unshift({id:id(),name,ingredients:$("recipeIngredients").value.trim(),steps:$("recipeSteps").value.trim()});if(save()){e.target.reset();renderFood()}});
$("shoppingForm")?.addEventListener("submit",e=>{e.preventDefault();const input=$("shoppingItem"),name=input.value.trim();if(!name)return;data.shopping.push({id:id(),name,done:false});if(save()){input.value="";renderFood()}});
document.addEventListener("click",e=>{const b=e.target.closest("[data-life-delete]");if(!b)return;const key=b.dataset.lifeDelete;data[key]=data[key].filter(x=>x.id!==b.dataset.id);save();renderFood()});
document.addEventListener("change",e=>{const b=e.target.closest("[data-shop-toggle]");if(!b)return;const x=data.shopping.find(i=>i.id===b.dataset.shopToggle);if(x){x.done=b.checked;save();renderFood()}});
renderWardrobe();renderFood();renderSaved();
})();
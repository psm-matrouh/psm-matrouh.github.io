
const all=[...document.querySelectorAll("*")].filter(e=>e.children.length===0 && /^Run query$/.test((e.textContent||"").trim()));
if(!all.length)return {err:'no dialog btn'};
const el=all[all.length-1];
let n=el; let clicked=false;
while(n && n!==document.body){ if(n.tagName==='BUTTON'||n.getAttribute&&n.getAttribute('role')==='button'){ n.click(); clicked=true; break; } n=n.parentElement; }
if(!clicked){ el.parentElement.click(); clicked='parent'; }
return {clicked:clicked,tag:el.parentElement.tagName};

/* اسأل مع جهار — lazy panel. Loaded ONLY when the user opens the panel from the
   GAHAR library side button. Nothing here runs on initial page load. */
(function(){
if(window.__askPanelLoaded)return; window.__askPanelLoaded=true;
const MASCOT='data:image/webp;base64,UklGRtQVAABXRUJQVlA4IMgVAADQWACdASrIAMgAPpVCm0klpCKhK5P76LASiWYAzfR3a0eGfwPO9tH+k8n/iH1z56HRvnU9Gv6t9hXxuPWX5k/OG9Kv929QD+x/8DrYvQe/aT06vZ5/dT0ycIH5TftPFPz2fAJptxn2Bfl8UvAI9m7/GAH65eBzq4+Jtc6oBfnr0ZtF31v7Cm7AIra970wqYj/+cO2WI/vzGQEA+BnLx/C7D7bKeCCmG3m63+HjhTIJEqnv2k+Zww8UwiapxjvRtG5lE36jGoor6uWumODkx5DMWLkefb0q1P2XbZI6LTXmc/pSGhlfLIAFKZGlpgbC3+ZtfRKA/euRbiuoSGXq7l+qqfoZIXFGh145k1uBkZlonhSLnEXQS+q9XvI7TAcGieaYO5EYXJrZAsm6iVV1VDd0O3lYUGeOAlkJaodgNwPeS5MJEmIQt1LnlUJal5PGpCQbm+2sQvU9yA66I63KGIA/IFtfbFaW/isVbS732Nqkta5bwZR7tX5D96oxiBtdddFB4UQQR5GWTCYFbrdtjMd6k++/INdAUgyRpVc1fDZbJccIKsmiymDOsCEtjHV9cQFtgyhmrgVkRpPzT07yyJxVdpmn/g/ddnLDzW1Op5n6PiA0CYmsXu3gqc4BQVUDXpsbqH7gCST7L8B/VFGhy1XyC7yFI7Y+BRRoobM1o/plR3p7GiNqRmjRZyyFzgjvuc/iWzEKDlJfZkZgck9fOb00kiOvJc/m4TdApY2Vq2Uvp5LSg7Q1LqqARG+UrQOSgu+J+YZeV1pB650trqKkS27Z9wUxQgoFRvfiRLikv8Pv65pXwaodwlptOtzXdT8Meb6ezuV8P1m0J8GXcelotdl31Caoa4aJ6xxhhwCyQ2TOp6CXqfqD0IH5A2sIMVtAAeDtxYRE1dbDDrEs6rIp3+8V3Dl3H/mzPjORrugosqt9MAUzDd/KttPiVWxQq7EgAAD++Wcf+EJ+whA+4AWXzxCgqgHkLpVBbrW6ZSpodbcAg+lVOmoz0mM+nWg74Lj/utfL8KqfW8G6+u8GQZi83UzcnYRL/Ax/FT8co3T711pm5Gp7+Nbf/IL+mqBMaJh6y1MiperpPm/c93lJuiU+LhDcr8BP8ASjin5pGWJ7CPXfpa6OnYXXlk7s+YatNLe/YMbTm4w7Fi+SwQkfYh0T5HWwNJz2CWPwMcEd7Ct873Tt/GkxtlHNEUgSHqM6hjdOp2fitxYqkxLvc7gfTxSWxE1JpuBGwEBr6lSRX+dpl8TQISApyf0ik/ukvu7rOu64qTFXNErYXW8AK+7mAbRRgM/Hq3oBe4VRfKiXsHd6reLIbIZB1s0KwHXhU7Q6XCewoB6FcWFrqP2i92b7CYfGSN6gft7dR+xd9htt+XzSLbKsF6xsKa4zxQzU0f27326wgC6IjsFERnifShvy6MuvKIu4PpDB6w0hSbr+di26vwwJsEjkA92uUEOAvC74+OrqfjogXORiRLMip+P3nyN7OFdpEoYhiVB7g/goCPXhx7A9+XGrnCkqaXUscAqsA7uP8lxB2wfL3Axv3FumkPR2uDmytLu6Ak61wHGNVy3FdG6nx3kIuIM/w8V80hgEs0zFeRWHbfm+wMb71G1FSP+ZqFq3cuCfw5NKR7H9XWISYUm3VXjFDXteoVkJOeESNpYpCZHT2+tUCksYjwvwZWZFy4Ui2/fLtYRzLOzmeaY/pFZVGzJeTV8UhfeAvBS7FWTdB3ABmx0Md3vMhMpuGHYfvk1aCRe5Lwg7U8Yr9UMTvcxcQmGo26lIo4qzCMQudZv53RQKvFB9nh8pGN/IwCjRK6kA9aDLl90I2YtoRFrdmP8cpd43F0BJTqJ8deQys+OK9q5TT6MAqSWASJ+K4rypUfkp7yMnCflbInYDmUo9mRPRCzoEkrTatyi+8I9O2MGWkgTSFm5/4OE4F/CEMGE/SYQW2CpYm3XSfikkE39MFRyond/zzfoZyEMwdX2s7Gcyya3U9m2LRM7Nce5pWuf2iXDSB+FvcTNRrLrLyfTb4CPMDFAwWbzHLrhtkEwfBcVBi0ZVd6uHhSWW0F8XAbTGOE/ANyUfbL15i3trJSbRVVyR9bSGKexPMUrVBAjbzvQPfrLqIaSu0Z1G9U8FLYjo6bXo2Y3XHbubD465k3w0zW1McNh/NJSdYLO3FbDc4e3uTEnvLCuUBsDWvBlllffgE+lp6DrE2OlrIce9HycRNAY0RkW4KE/KFnvwqG4UFgWHfyKhfQ7dsraIKHymascxRdbvfutMBhcZZm7s+E+r7Q7m52//qHpW1Zw+rMEaGiCp2dJIWFP2VHCu00IwOL7t6/VZFQaqsnTKkWn1p7lz+mdEjAku4K2jT4gRwqRF62rZzZ7ie/xy9iTBWa1fgKQ3AR759FO4ck4UEX/rsJg8FZmPPXrFTlYCxxzzZVCdJkl35rw09qmAtWn76RSUshbSza/ffRXWAY/VNAS3zEemYnKxNg26VMrAbrqCDDpuU3VfkMURKo9c++Ao3/P8WWvx3gnGfZDps+yFaMW1J1tAZPubGs9+L2//YmGuwrFRs4gyaOLx2htNcjxHETDDChwOos9iew5lNGTWfky74OsdQbHstx53CmrgTkzqiQOXbjJFZgNp4SngT9maHOFG167bYpDAHXVnCUzTmG2ol+3alNHwd8HCouZIpG7o/qvgFmI3yPe7k82VFCMR+AC1sKQ0jZaclj2iYLT6z7gXg3QQRma7vlcMW3AC5BOzNAvXUw2cy0J1Jte8VAgrZUf1yKnth17r9iO8bFFCpm7i/ERwR8l7gOm+Tw8qzBM3ASRnKO45f4NGIQzbqFlemz9rRmGGgzu71C6L/ufO8bKHaF4Bdz6t+uaW1mW6zF+Iqc1TVdoJrMZlaxy8wXqSp4G0wc4ZNPfVxK0EIZPEQUAHgJhPjGCoLmp3cebd578VXtlqucT/t1ydRlJ1SZphSaMSXeuoB3Y2qdbJwcfBtrrdkSYbuekWDfdfclFIeJxupkeG1l/v0thysTUnipWGNVJrjSIzL9mpDvCy8pktI2o7gzV8b/uaEWJjjXJ3ZAUt7KRBsU1PY8f8wnbU3dfh3nAcql8wTEVHxrBTX+6jGhTfvpqKL5u7J+4c+A1Td1MnsHC8XWYL/NaF1mWOdVkGU/ypxA/lH/M+UAeTtkhqcBMwks8x471dDRm3TixU7SORoOIvAqDeLMgA+mPFP4LknEtQ2nVcl9dLGxKvPc5s01G04U/Dds5O/bVYxXjbL9UuMU2PO5PpCSHTBvx9XqvM/17mYqO5oj2U7hCZKKU9uQ6J8kKPRGOdJnsI0j7c1iQRy6k5CMvOQSZ+CCCYw4D8acAL4dYLScTU3sgmdAgGpZqFtACgwLQSTNkWi+59H5vZl96dYbNA31pJFLKl2Il4XUcydjFpdbk7ORCvYPdDa1IwW/XjcYBp51hzCuFOL84gDo9wbrHPTJooqSohFPRcYiqF0EY7/nZQkXya4zw9uuLgqVb+KDeddQKUqIWdtt1aKVKAQiTlYIWV5bjyCt7imdaz3qy3lPMRYqa/XvQ/Q/W4AmbdvseDyetR4BKPqzx+AWPIEeAEG4HzN9QzBymvkHj2o69+V1QLxfSWhVste7b+RtyiYWzrqqTLxF5SHJLjbY85MIM6qiWI3a8PWVMkbRxH/S61uYt5PLYQObK2tx5gjRnloBDoyJBfRjELSXPoFMV7jvLtZxp4LVBilf+/oQpM/UrMnWjKKPZ0HDmaJeWHFsqKRf8/MkQrQm7oTrXFRDGDUUfsMlvckFsG/drQU7gp9vEuTXQWawRr43VKM1ceNqQuWy8WQLCVIenEIFVy82cWP8YGlSk/yXUy680n3uNTxJmXTiMk7zVCWMAXEk0pqJngysL52RWOf5lGXaofq9RI2gDPW8VmOKmRba6BRqiHdejkDxHU/e2xb7Ffww/khWLq+335u9hft66evxeGQN0ziMf+T/vsyxcJ+P9mRdm/A6enrLg+XSdhgbz7sp6GnMQM9wUsCIv5ptA8NnQQ7J7Lnmg7Wi6Z4kl168d9OlenyNREaW6N59UfaXFBIEe0fn78YtOa6pImjdkdCr2Of0ggR9L5PqaOlxFNm+6gT0d75oZp5g3+ZMNEu6JLSQh2CUSJzrimM/2ySBudjxpGbagS0+Dl1+PaAyFHwGDmN7Uf4yUmobalDErCAs8HkWuMMzgEn+5UZis7oNBtzuvzmRKD/LQXuT+fQsDzxYxjTSv11X5GZRLOsuBbX5lCl+JLR9zbIS1ZH5FjCTEzkudD3gIBIZ6fsfLAn19+Xpbehr91ZuQw31MT9bLqD5EFex9UL8H729BWXLxx5qlbogBMQ2VBpfJ5bFB9SJqKvO/QRu4RpQattKnXdxpMBmqeDa6jPRUX+Uwqp3yN/XMwp4SWB2vilugfECPgrGW8lnFv42v1vac60CaJvLJnqNU+RDJ5A4m49FpiCL5FYbE1Q7j6LTWSFuRBVU4f5dZzH+GkRmoxz/AkFQO1XWMfx3MSeyORjqk3nrvk7Flf+hMNISep2EjSFqD4UJ39Hxo34zMvFLOO6dZ0qy3PBrgS/7DfM4fQ1UHIJbXfmOy3kQz8GfxXx22ik3BIghFFUegkDSN+j0M4hgDqVCviD5X6v5xMmja2U46ZOsOt5mktPbXxJUtBCrlXosbuPXAl+eU/d/98R00W6Y1X8LQcRC1zD9OeCLexAGnzxcc1iZBbKBLzuqWb2Exq0DPX96H1Qo0/AtpV6oxpxo7XjfSHD4UK9Zyge5BjIYhCMFYjZnyJfwYjffAk50orZYvtFe3dTaTGabvMhnebC/WvEtGuJWyJ7aRPZycUA57U0Zrk0TPdsxuK73MfI+qfgEpvdn2cQzn3a8fKi0lMGYthsH2cTWEesN6mSdWwtKcEEV49cex1xbX9OvT3Z3PXgwDqQx7OwIEm6FV+o+g3oleGCx/SmrG3P4FVaai6327kWG5g4REz2ovQnz0zkq22ZeJDP+2DsT8qu+u4ERQTcYMqNsCBVe6TOjeQSGiqm/DIZSsxglt/G4UkaQEA7tRmlO4xDkkuoBbR1/mqwYxtIuw0vuAYHZAAVluH5x/dwQ29vjdImpdwaPZ2O94FT9hl+fa4Zg3m76A8yYapnvSX9jHn7/wLp4sGiw5XZ0cFVGSH6nrfBJHq8xY06OPaflcylUV2aQsF4lqPSQjTKK2iHT/54pfudvX4kxPPOzeBwBwEb9i9VjzPtjx3oC2xGjdbulSue0V4BaCNcXxjBYjUe1K4xUEs0hKBMdhcVhhLsf9iWOBArc0I0SRJQLTabkMXBP6RTDKeTvMj6dHD4mCkYcU7r+fjHMAcvPW0yQprsFTsA5wZBr4+22NT7XYSyz77Odgd/4zDhQd6XAgxY43TWafotLDaRCtzl1AUMVs+Ya5jC+KyzNTYskR/LGRro7Q/2whCorarV8m+GKP8YnPgiVRA8XyQl1flN/ypg1J6U3M62Sy1O7oWIBHlZeBduY/l2GLrP7TmuOZoZH5P5tCCWciA+PUeoensxLPIe8iAa/h+zPa3e4ycmUjLRECQi7HIhclP019fQ0VWuc4UggaBQ+eKIHPEz4lt5khTx1oNsqrPw1xB1dhDQTd0mQ2klDI7k0i5YUmuCGkl25odeTOHVLpPcKX5YT7ncJHLNzSnPCAW3LcdLBqoXy2MBU1OnnaIkXYr78XxYTt9gLdjc+UsIWqb1LKFz63bc+3Ch5Xk2odEpLAfDgF/wdIloecVelxMvK9xhjPLYp789zfsEv7KiK4O5Fi8jP8BX62dGmE6LSPnFnBb9spENvexwmphC2G/IZ8EYj67P0NKqjfLNhuEYJoIpJz8JsvW7kfyWoGTzeOSGpbOuqAwU4dA7DyMn9ULdloK7DBFKJIOdRCih8SRN824tEmb5faDciumrrn+vLDcb+Ks8lAnRPWCRwky++c7xssh30rPNuu9XMXsooMtl3obSP50KUkiN03jrMq3Cl0MRgGcEgtdWGd5kSFqAxkWuwa/JMDFW6pEXlHW/JGTSqIlo2VMVRL47SSv88fqqRCqVKyoCx/C9lo0njcBel0f12GKxviuoDLCOPqn/bE7z8HbP1bUGYrnx/l052fvQi9K4HCVwdLSgrmzbTXAAdSwMpwAC8KOCAnU2pMse6tpIJX8HsHFJI9iFwo7cyjGsqvavxQDdJgZ9YDuAP4yNC56ONs5mjC+3GrfNlFDgtCfmTcVtxXC6Xgf02NbRZ+AoFSmWyNqoPSPmiHreCJkl/2pB7ORbE21cIlJ9Nwyboq5iV7H5TW4t6a51W/1eIEu1MamAVEbXqdp8ajOb877sCVj1FF8ZXHbi2/qGMRpjJzle88xtLFrIFPSXvQCH5Uvuo6RYecEaowqsE1sV7braq9jeCz9f8xy64bZBlMHF0Hq16vbFib0R+OMBXjLRgLPyjfy3Oc1q5V4v62Wq5LTNpR6IF7bJqsZ8OHeo4LlcULd3O8tmy7tIXuFN9+ZcUoXYds9J57+SMsCDfJS1+9+8OzXPztCe4qjEjHFVZ1W5ZETbFHEIX8K5o4Agma4ue3V5Z9isawxgh0GxKWW3TOngc4T09sqYLGwCBUflOUqGqlVXAbuVa/n2d6vhQccxS1pXjfFuvnjYYQKAafponGptQk/LtaJQsXstwxkjeOPkMP+H/7HqsjmV0DSNueCIxfQ0ItOoo+dZwkbGO61aGSBMuCmQlPTbfhiQ4/bVAgHqNT9HPPir6rCjcd5Shbk0E6yjqww3fpaIgrWBFH4sySUXWiEO4PkXa5WdJ1mRh6o9KfSM1GtcdBH0yN1wAV8shqYWJepgh3Q00hUWws9inihvOsgBUsqxpqCIodoyQzw9yMC7w9VKhG6afSjFvTcyzvL5AeRYnUOIdZ+TX4+/d2js7wFFWc/khKHI4e+PJ00ZSyu88K10PB1Yk+v/3F+hwEYVmeWERal9Yq54HwOtXxbe8JACXocbAOSEtLmZk4EWzualRHAlm+i3TXmJAoSrZMW7P+QsykA6x9RiK4UoRUp8qCQ1/l12f5+Fkg0u191hGe7yZN3V8XioYDvhocnfJsUaajetTEqucLBLO3b42MMsYtQqqAu11OQwUfbqT50Io4WX1TbKFdH8+/SG2ELQflDXawADZGfSoFqGIn4RkUJPKtwnZw42Uqau3ZQbYJHwGGC0LMR+sA5Q5aO7lyze8ad6nPNCVrsoBSgNeMtSWS/4IoHlUb41LT/QddlD+EWqRSw50Yo5dsJKQ8vGY44StLwPgmxiLyDLjy0pFDW0x5DCIMLHHas10SZpmoJHieAD6zd0i+5Sn9BIuAZVebwb0jgj3eSTKManaL9yVZDamgRAxo+ftgqYih5lY3K0YG+I5RsDzzrw8ithZ23aqzmvtO8HuGzDOjC7PbGRmnFN3BIbKKfcPfHQqiC3xWmgAAAAA==';

/* ---------- Arabic normalization + retrieval (from tested harness) ---------- */
const normAr=s=>String(s||'')
 .replace(/[ً-ْٰـ]/g,'')
 .replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه')
 .replace(/[؟،؛«»٪]/g,' ')
 .replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/[^؀-ۿa-zA-Z0-9.\s]/g,' ')
 .replace(/\s+/g,' ').trim().toLowerCase();
const STOP=new Set(('في من علي الي الى عن مع ام او ثم ما ماذا هي هو ايه ايهما ده دي ديه اللي التي الذي كيف لماذا متي اين هل يجب لازم اريد عايز محتاج ايهما انا احنا بناء علي بخصوص حول داخل خارج كل بعض غير ذو ذات بين كان يكون تكون اجراءات متطلبات معايير معيار خطوات قواعد سياسات اساس اهم'.split(' ')).map(normAr));
/* ---------- titles: first matching signal ---------- */
let TITLES=null;
try{fetch('ask_search.json',{cache:'force-cache'}).then(function(r){return r.json()}).then(function(j){window.__ASKSEARCH=j||{};}).catch(function(){});}catch(e){}
async function loadTitles(){
 if(TITLES)return TITLES;
 try{const c=sessionStorage.getItem('askTitlesV1');if(c){TITLES=JSON.parse(c)||{};if(Object.keys(TITLES).length)return TITLES;}}catch(e){}
 TITLES={};
 try{
  const r=await fetch('gahar-index.json',{cache:'force-cache'});
  const d=await r.json();
  (d.standards||[]).forEach(x=>{if(x&&x.code&&x.ar)TITLES[String(x.code).toUpperCase()]=String(x.ar);});
 }catch(e){}
 try{sessionStorage.setItem('askTitlesV1',JSON.stringify(TITLES));}catch(e){}
 return TITLES;
}
/* عنوان الفهرس يخص نفس المعيار بس لو فيه كلمة مشتركة مع نصه (الأكواد بتتكرر بين الكتب) */
function titleFits(ar,head){
 const a=normAr(ar).split(' ').filter(x=>x.length>=4);
 const b=normAr(head);
 if(!a.length||!b)return false;
 return a.some(x=>b.indexOf(x)>=0);
}
/* ---------- index: every standard tagged with its book (manual) ---------- */
let IDX=null, MANUALS={};
/* ---------- v44: كاش دائم للفهرس على الجهاز (IndexedDB) ---------- */
const ASK_IDB='askdb', ASK_STORE='kv', ASK_IDX_VER='v9';
function idbOpen(){return new Promise(function(res,rej){let _done=false;const _ok=function(v){if(!_done){_done=true;res(v)}};const _no=function(e){if(!_done){_done=true;rej(e)}};try{const r=indexedDB.open(ASK_IDB,1);r.onupgradeneeded=function(){try{r.result.createObjectStore(ASK_STORE);}catch(e){}};r.onsuccess=function(){_ok(r.result)};r.onerror=function(){_no(r.error)};r.onblocked=function(){_no(new Error('blocked'))};}catch(e){_no(e)}setTimeout(function(){_no(new Error('idb-timeout'))},2500);});}
async function idbGet(k){try{const db=await idbOpen();return await new Promise(function(res){try{const t=db.transaction(ASK_STORE,'readonly').objectStore(ASK_STORE).get(k);t.onsuccess=function(){res(t.result||null)};t.onerror=function(){res(null)};}catch(e){res(null)}});}catch(e){return null}}
async function idbSet(k,v){try{const db=await idbOpen();return await new Promise(function(res){try{const t=db.transaction(ASK_STORE,'readwrite').objectStore(ASK_STORE).put(v,k);t.onsuccess=function(){res(true)};t.onerror=function(){res(false)};}catch(e){res(false)}});}catch(e){return false}}
function tokFresh(t){try{const p=JSON.parse(atob(String(t).split('.')[1].replace(/-/g,'+').replace(/_/g,'/')));return (p.exp*1000-Date.now())>120000;}catch(e){return false}}
async function tokRefresh(){try{const r=await sb.auth.refreshSession();return (r&&r.data&&r.data.session&&r.data.session.access_token)||null;}catch(e){return null}}
function idxPack(all){return all.map(function(s){return {id:s.id,code:s.code,text_ar:s.text_ar,intent_ar:s.intent_ar,_ch:s._ch,_man:s._man,_els:s._els,_n:s._n,_n2:s._n2,_ti:s._ti,_tn:s._tn};});}
function idxUse(all,man){IDX=all;MANUALS=man||{};IDX.forEach(function(s){try{if(!s._cl||!s._cl.length)s._cl=aClauses(s);}catch(e){}});aPrep();return IDX.length;}
async function loadIdx(st){
 if(IDX&&IDX.length)return IDX.length;
 /* ١) الكاش الدائم: الفهرس يتبني مرة واحدة على الجهاز ويفتح فورًا بعد كده */
 try{const c=await idbGet('idx');if(c&&c.v===ASK_IDX_VER&&c.s&&c.s.length>=300){return idxUse(c.s,c.m);}}catch(e){}
 /* ٢) كاش الجلسة (زي الأول) */
 try{const c=sessionStorage.getItem('askIdxV8');if(c){const o=JSON.parse(c);IDX=o.s||[];MANUALS=o.m||{};if(IDX.length>=300&&Object.keys(MANUALS).length&&IDX[0]._tn!==undefined){return idxUse(IDX,MANUALS);}IDX=null;}}catch(e){IDX=null;}
 st('ثانية واحدة…');
 const chName={},chMan={},els={},all=[];
 try{
  /* ٣) الشبكة: الدلائل والفصول وأول صفحة من المعايير والعناصر بالتوازي */
  const _SEL='id,chapter_id,code,text_ar,intent_ar';
  const _SEL2='standard_id,code,text_ar';
  const _r=await Promise.all([
   sb.from('gahar_manuals').select('id,name_ar,facility_type,version'),
   sb.from('gahar_chapters').select('id,name_ar,manual_id'),
   sb.from('gahar_standards').select(_SEL,{count:'exact'}).range(0,999),
   sb.from('gahar_measurable_elements').select(_SEL2,{count:'exact'}).range(0,999)
  ]);
  const rm=_r[0],rc=_r[1],rs0=_r[2],re0=_r[3];
  (rm.data||[]).forEach(function(m){MANUALS[m.id]=m;});
  (rc.data||[]).forEach(function(c){chName[c.id]=c.name_ar||'';chMan[c.id]=c.manual_id||'';});
  const nS=Number(rs0.count||0), nE=Number(re0.count||0);
  const _sp=Math.max(1,Math.ceil(nS/1000)), _ep=Math.max(1,Math.ceil(nE/1000));
  const _pages=[];
  for(let f=1000;f<nS;f+=1000)_pages.push({k:'s',p:sb.from('gahar_standards').select(_SEL).range(f,f+999)});
  for(let f=1000;f<nE;f+=1000)_pages.push({k:'e',p:sb.from('gahar_measurable_elements').select(_SEL2).range(f,f+999)});
  const _rest=_pages.length?await Promise.all(_pages.map(function(x){return x.p})):[];
  const _stdPages=[rs0],_elPages=[re0];
  for(let i=0;i<_pages.length;i++){(_pages[i].k==='s'?_stdPages:_elPages).push(_rest[i]);}
  _stdPages.forEach(function(rr){(rr&&rr.data||[]).forEach(function(s){s._ch=chName[s.chapter_id]||'';s._man=chMan[s.chapter_id]||'';s._els=[];all.push(s);});});
  _elPages.forEach(function(rr){(rr&&rr.data||[]).forEach(function(e){(els[e.standard_id]=els[e.standard_id]||[]).push(e);});});
 }catch(e){}
 all.forEach(function(s){s._els=els[s.id]||[];});
 all.forEach(function(s){s._n=normAr((s.code||'')+' '+s._ch+' '+(s.text_ar||'')+' '+(s.intent_ar||'')+' '+s._els.map(function(e){return e.text_ar}).join(' '));s._n2=s._n.replace(/(^| )ال/g,'$1');});
 const TI=await loadTitles();
 all.forEach(function(s){
  const head=String(s.text_ar||'').split('|')[0].trim().slice(0,160);
  const ar=TI[String(s.code||'').toUpperCase()]||'';
  const useAr=ar&&titleFits(ar,head);
  s._ti=(useAr?ar+' — ':'')+head;
  s._tn=normAr(s._ti);
 });
 IDX=all;
 aPrep();
 const _pack=idxPack(all);
 try{await idbSet('idx',{v:ASK_IDX_VER,s:_pack,m:MANUALS});}catch(e){}
 try{sessionStorage.setItem('askIdxV8',JSON.stringify({s:_pack,m:MANUALS}));}catch(e){}
 return all.length;
}
/* ---------- book (manual) awareness ---------- */
const manName=id=>{const m=MANUALS[id];return (m&&m.name_ar)||'دليل جهار';};
const isProv=m=>/provisional/i.test((m&&m.version)||'')||/مبدئي|مؤقت/.test((m&&m.name_ar)||'');
const W_PHC=['الرعاية الأولية','رعاية أولية','الوحدات الصحية','وحدة صحية','وحدات صحية','المراكز الصحية','مركز صحي','primary care','phc'].map(normAr);
const W_HOSP=['المستشفى','المستشفيات','مستشفى','hospital'].map(normAr);
const W_PROV=['المؤقت','المؤقتة','المبدئي','المبدئية','provisional'].map(normAr);
/* Which books may answer this question: same facility type, narrowed to the
   provisional books only when the question names them. Never mixes hospital
   and primary-care books. */
function audience(q){
 const nq=normAr(q);
 const phc=W_PHC.some(w=>nq.includes(w));
 const hosp=W_HOSP.some(w=>nq.includes(w));
 const prov=W_PROV.some(w=>nq.includes(w));
 const fac=phc?'phc':(hosp?'hospital':'hospital');
 let ids=Object.keys(MANUALS).filter(id=>(MANUALS[id].facility_type||'hospital')===fac);
 if(prov){const p=ids.filter(id=>isProv(MANUALS[id]));if(p.length)ids=p;}
 if(!ids.length)ids=Object.keys(MANUALS);
 return {fac:fac,prov:prov,ids:ids};
}
const codeTokens=q=>normAr(q).match(/\b[a-z]{2,4}\s?\.?\s?\d{1,2}\b/g)||[];
const normc=x=>String(x||'').toLowerCase().replace(/[\s.]/g,'');
const SYN={'سقوط':['وقوع'],'قرح':['تقرحات'],'تقرحات':['قرح'],'تسليم':['تسلم'],'وردية':['ورديات','مناوبات'],'ورديات':['وردية','مناوبات'],
 'نظافة':['غسل'],'غسل':['نظافة'],'يدين':['أيدي'],'أيدي':['يدين'],'أدوية':['دواء'],'خطورة':['خطيرة'],'عدوى':['مكافحة']};
function qTokens(nq){
 const base=nq.split(' ').filter(t=>t.length>=2&&!STOP.has(t));
 const out=base.slice(0);
 for(const t of base){const sy=SYN[t];if(sy)for(const w of sy){const nw=normAr(w);if(out.indexOf(nw)<0)out.push(nw);}}
 return out;
}
function mkExcerpt(s,codeHit){
 const toks=s._t||[];
 const bk=manName(s._man);
 let mels;
 if(codeHit){mels=(s._els||[]).slice(0,8);}
 else{
  mels=(s._els||[]).filter(e=>{const ne=normAr(e.text_ar);return toks.some(x=>ne.includes(x))}).slice(0,6);
  if(!mels.length)mels=(s._els||[]).slice(0,6);
 }
 const elTxt=mels.length?'\nعناصر القياس المطلوبة (اسردها كلها نقطة نقطة بنفس الترتيب):\n'+mels.map((e,i)=>'- '+((e.code&&!/^\d+$/.test(String(e.code)))?('('+e.code+') '):(i+1)+') ')+e.text_ar).join('\n'):'';
 const shareIntent=(()=>{const a=normAr(s.text_ar||'').split(' ').filter(t=>t.length>=4&&!STOP.has(t));const b=normAr(s.intent_ar||'');if(!a.length||!b)return false;return a.filter(t=>b.indexOf(t)>=0).length>=2;})();
 const intTxt=shareIntent?('\nالقصد: '+String(s.intent_ar||'')):'';
 const tiTxt=s._ti?String(s._ti).replace(String(s.text_ar||'').split('|')[0].trim(),'').replace(/\s*—\s*$/,'').trim():'';
 const headTxt=(tiTxt?'العنوان: '+tiTxt+'\n':'')+'['+bk+'] '+String(s.text_ar||'');
 return{book:bk,code:s.code,text:(headTxt+intTxt+elTxt).slice(0,1800)};
}
let DF=null;
function buildDF(){
 if(DF)return DF;
 DF={};
 for(const s of IDX){const seen={};for(const w of String(s._n2||'').split(' ')){if(w.length<3)continue;seen[w.slice(0,5)]=1;}for(const k in seen)DF[k]=(DF[k]||0)+1;}
 return DF;
}
/* وزن الكلمة بحسب ندرتها في المكتبة + مطابقة بالجذر (أول ٥ حروف بعد «ال») */
function idfW(t){
 if(!DF)buildDF();
 const k=String(t).replace(/^ال/,'').slice(0,5);
 if(k.length<3)return 1;
 const d=DF[k]||1;
 return Math.max(1,Math.min(6,Math.log((IDX.length+1)/(d+0.5))*1.6));
}
function titleScore(s,toks,nq){
 const tn=s._tn||'';if(!tn)return 0;
 let sc=0;
 for(const t of toks){if(t.length>=3&&tn.includes(t))sc+=(t.length>=5?9:6);}
 if(nq.length>=8&&tn.includes(nq))sc+=25;
 return sc;
}
function retrieve(q,k,forced){
 const nq=normAr(q);
 const toks=qTokens(nq);
 const codeM=codeTokens(q);
 const aud=audience(q);
 let pool=IDX.filter(s=>aud.ids.indexOf(s._man)>=0);
 /* رعاية أولية: الكتاب المبدئي للوحدات بس — ممنوع أي EQR من كتب المستشفيات (24 Dec) */
 try{ if(aud.fac==='phc'){ const _pr=Object.keys(MANUALS).filter(function(id){return (MANUALS[id].facility_type||'hospital')==='phc'&&isProv(MANUALS[id]);}); pool=pool.concat(IDX.filter(function(s){return _pr.indexOf(s._man)>=0&&pool.indexOf(s)<0;})); } }catch(e){}
 if(forced&&forced.length){
  const byCode={};
  for(const s of pool){const nc=normc(s.code);if(!byCode[nc]&&forced.some(c=>normc(c)===nc))byCode[nc]=s;}
  const picked=forced.map(c=>byCode[normc(c)]).filter(Boolean);
  if(picked.length){return picked.slice(0,5).map(s=>{s._t=toks;return mkExcerpt(s,true)});}
 }
 if(codeM.length){const exact=pool.filter(s=>codeM.some(c=>normc(s.code)===normc(c)));if(exact.length)pool=exact.slice(0,3);}
 /* أول إشارة: مطابقة العنوان — لو فيه عنوان بيلمس كلمتين معتبرين من السؤال،
    نقرا المعايير دي بنصها الكامل الأول، وبعد كده نص السؤال يرجّح بينها */
 const ts=pool.map(s=>titleScore(s,toks,nq));
 const bestT=ts.length?Math.max.apply(null,ts):0;
 if(bestT>=12&&!codeM.length){
  let tp=pool.filter((s,i)=>ts[i]>=bestT*0.6).map(s=>({s:s,ts:titleScore(s,toks,nq)}))
   .sort((a,b)=>b.ts-a.ts);
  /* الكتاب الأساسي قبل كتاب الاعتماد المبدئي لو السؤال مش بيذكر المبدئي */
  if(!aud.prov){const main=tp.filter(x=>!isProv(MANUALS[x.s._man]));if(main.length)tp=main;}
  tp=tp.slice(0,5);
  if(tp.length)return tp.map(x=>{x.s._t=toks;return mkExcerpt(x.s,true)});
 }
 return pool.map(s=>{
  let sc=titleScore(s,toks,nq)*2.2;
  const n2=String(s._n2||''),head=n2.slice(0,100);
  for(const t of toks){const k=String(t).replace(/^ال/,'').slice(0,5);if(k.length<3)continue;if(n2.includes(k))sc+=idfW(t)*(head.includes(k)?1.4:1);}
  for(const c of codeM){if(normc(s.code)===normc(c))sc+=50;}
  if(nq.length>10&&s._n.includes(nq))sc+=10;
  if(!aud.prov&&!isProv(MANUALS[s._man]))sc*=1.35;
  return{s,sc};
 }).filter(x=>x.sc>0).sort((a,b)=>b.sc-a.sc)
 .filter((x,i,a)=>i<6&&x.sc>=a[0].sc*0.45)
 .map(x=>{x.s._t=toks;return mkExcerpt(x.s,codeM.some(c=>normc(x.s.code)===normc(c)))});
}
/* a code that exists only in the other audience's books: say so, do not answer from the wrong book */
function codeOutside(q){
 const codeM=codeTokens(q);if(!codeM.length)return null;
 const hits=IDX.filter(s=>codeM.some(c=>normc(s.code)===normc(c)));
 if(!hits.length)return null;
 const aud=audience(q);
 if(hits.some(s=>aud.ids.indexOf(s._man)>=0))return null;
 return {code:hits[0].code,books:[...new Set(hits.map(s=>manName(s._man)))]};
}
/* count questions answered from the index itself */
function countAnswer(q){
 if(!/(^|[\s،؟?])(كم|كام|عدد)([\s،؟?]|$)/.test(q))return null;
 const fams=(q.match(/\b[A-Z]{2,4}\b/g)||[]);
 if(!fams.length)return null;
 const known={};IDX.forEach(s=>{const p=String(s.code||'').split('.')[0];if(p)known[p]=1;});
 const use=[...new Set(fams)].filter(f=>known[f]);
 if(!use.length)return null;
 const aud=audience(q);
 const rows=IDX.filter(s=>aud.ids.indexOf(s._man)>=0);
 const items=use.map(f=>({f:f,n:rows.filter(s=>String(s.code||'').split('.')[0]===f).length}));
 if(!items.some(x=>x.n>0))return null;
 return {items:items,books:[...new Set(rows.map(s=>manName(s._man)))]};
}


/* ---------- clause-level retrieval (v7): نختار البند إحنا ونبعت للموديل بنود قليلة ---------- */
const A_STOP=new Set(('في من علي الي الى عن مع ام او ثم ما ماذا هي هو ايه ايهما ده دي ديه اللي التي الذي كيف لماذا متي اين هل يجب لازم اريد عايز محتاج انا احنا بناء بخصوص حول داخل خارج كل بعض غير ذو ذات بين كان يكون تكون اجراءات متطلبات معايير معيار خطوات قواعد سياسات اساس اهم التاليه التالي ماعدا فقط عند لدي تم يتم ليس ليست شمل يشمل تشمل تحتوي يحتوي وفق وفقا بحسب الاتيه نعم لا صح خطا جميع سبق مما اي ايضا ذوي ذويه ذويهم اسرهم عائلاتهم').split(' ').map(normAr));
const A_SYN={'ذويهم':['اسره','عائلاتهم','اهل'],'ذوي':['اسره'],'اسرهم':['اسره'],'عائلاتهم':['اسره'],'تخدير':['تخديري'],'انتحار':['انتحاري'],'رضا':['رضاء'],'مرضي':['مريض'],'توقف':['تعطل','انقطاع'],'عربه':['عربات'],'ادويه':['دواء'],'درج':['ادراج'],'سبولدينج':['spaulding'],'حزم':['حزمه'],'غذاء':['اغذيه','غذائيه'],'غذائيه':['غذاء'],'اكلينيكيه':['سريريه'],'مستلزمات':['مستلزم']};
function aStem(t){let x=t;x=x.replace(/^(وال|بال|كال|فال|لل)/,'');x=x.replace(/^ال/,'');x=x.replace(/^(و|ف)(?=[ء-ي]{4,})/,'');if(x.length>=5)x=x.replace(/^[لبك]/,'');const cut=x.replace(/(هما|هم|هن|كما|كم|كن|نا|ها|ه|ات|ون|ين|ان)$/,'');if(cut.length>=3)x=cut;return x;}
let A_DF=null;
function aBuildDF(){
 A_DF={};
 for(const s of IDX)for(const c of (s._cl||[])){const seen={};for(const w of c.n.split(' ')){const k=aStem(w);if(k.length<3)continue;seen[k.slice(0,6)]=1;}for(const k in seen)A_DF[k]=(A_DF[k]||0)+1;}
}
function aIdf(k){
 if(!A_DF)aBuildDF();
 const d=A_DF[k.slice(0,6)]||1;
 return Math.max(1,Math.min(7,Math.log((IDX.length+1)/(d+0.5))*1.7));
}
/* بنود المعيار: جملة المعيار + بنود «المقصود من المعيار» + عناصر القياس */
function aClauses(s){
 const out=[];
 const st=String(s.text_ar||'').trim();
 if(st)out.push({k:'std',t:st});
 const it=String(s.intent_ar||'');
 if(it){
  const parts=it.split(/\n+/).map(x=>x.trim()).filter(Boolean);
  let cur='';
  for(const p of parts){
   if(/^[أ-ي]\)/.test(p)||/^\d+\)/.test(p)){if(cur)out.push({k:'int',t:cur});cur=p;}
   else cur=cur?cur+' '+p:p;
  }
  if(cur)out.push({k:'int',t:cur});
 }
 (s._els||[]).forEach(e=>{if(e.text_ar)out.push({k:'el',t:String(e.text_ar).trim()})});
 out.forEach(c=>{c.n=normAr(c.t);c.s2=c.n.split(' ').map(aStem).join(' ');});
 return out;
}
function aPrep(){
 IDX.forEach(s=>{
  if(!s._cl)s._cl=aClauses(s);
  if(!s._s2)s._s2=s._cl.map(c=>c.s2).join(' || ');
  if(s._ts2===undefined)s._ts2=normAr(s._ti||s.text_ar||'').split(' ').map(aStem).join(' ');
 });
 A_DF=null;
}
function aParse(q){
 const nq=normAr(q);
 let cut=nq.length;
 const ci=nq.indexOf(':');
 if(ci>10)cut=Math.min(cut,ci);
 const om=nq.search(/(^|\s)(a|b|c|d|e)\s/);
 if(om>10)cut=Math.min(cut,om);
 const stemPart=nq.slice(0,cut), restPart=nq.slice(cut);
 const Ws={},Wo={};
 const mk=(part,w,into)=>{part.split(' ').forEach(raw=>{
  if(!raw||raw.length<3)return;
  const base=raw.replace(/[^ء-يa-z0-9]/g,'');
  if(!base||base.length<3||A_STOP.has(base))return;
  const s=aStem(base);
  if(s.length<3)return;
  into[s]=Math.max(into[s]||0,w);
  const sy=A_SYN[base]||A_SYN[s];
  if(sy)sy.forEach(x=>{const k2=aStem(normAr(x));if(k2.length>=3)into[k2]=Math.max(into[k2]||0,w*0.8);});
 });};
 mk(stemPart,3.0,Ws); mk(restPart,1.0,Wo);
 const words=stemPart.split(' ').filter(x=>x&&x.length>2);
 const PH={};
 for(let n=2;n<=4;n++)for(let i=0;i+n<=words.length;i++){
  const seg=words.slice(i,i+n);
  const toks=seg.map(aStem).filter(x=>x.length>=3&&!A_STOP.has(x));
  if(toks.length<2)continue;
  let wsum=0;for(const t of toks)wsum+=aIdf(t);
  const key=seg.map(aStem).join(' ');
  PH[key]=Math.max(PH[key]||0,wsum*2.0*(toks.length>=3?1.25:1));
 }
 return {nq:nq,Ws:Ws,Wo:Wo,PH:PH};
}
function aClauseHit(c,P){
 let ss=0,so=0,rare=0;
 for(const k in P.Ws){const w=P.Ws[k]*aIdf(k);if(c.s2.indexOf(k)>=0){ss+=w;if(aIdf(k)>3.2)rare++;}}
 for(const k in P.Wo){const w=P.Wo[k]*aIdf(k);if(c.s2.indexOf(k)>=0)so+=w;}
 let p1=0,p2=0;
 for(const k in P.PH){if(c.s2.indexOf(k)>=0){const v=P.PH[k];if(v>p1){p2=p1;p1=v;}else if(v>p2)p2=v;}}
 const pb=p1+0.3*p2;
 return {sc:ss+0.4*so+pb,ph:pb,rare:rare};
}
/* يرتّب المعايير للسؤال داخل الكتاب الصح بس (مستشفيات افتراضيًا، والمبدئي/الوحدات لو السؤال ذكرها) */
function aRank(q){
 const P=aParse(q);
 const aud=audience(q);
 let pool=IDX.filter(s=>aud.ids.indexOf(s._man)>=0);
 /* رعاية أولية: ضم كل معايير EQR حتى لو كتابها مش متسجل كـphc (24 Dec) */
 if(!aud.prov)pool=pool.filter(s=>!isProv(MANUALS[s._man]));
 /* رعاية أولية: الكتاب المبدئي للوحدات كان بيتشال بفلتر المؤقت — 24 Dec */
 try{ if(aud.fac==='phc'){ const _pp=Object.keys(MANUALS).filter(function(id){return (MANUALS[id].facility_type||'hospital')==='phc'&&isProv(MANUALS[id]);}); pool=pool.concat(IDX.filter(function(s){return _pp.indexOf(s._man)>=0&&pool.indexOf(s)<0;})); } }catch(e){}
 const rows=pool.map(s=>{
  const hits=(s._cl||[]).map(c=>Object.assign({t:c.t,k:c.k},aClauseHit(c,P))).sort((a,b)=>b.sc-a.sc);
  const top=hits[0]||{sc:0},sec=hits[1]||{sc:0};
  let tsc=0;
  for(const k in P.Ws){if((s._ts2||'').indexOf(k)>=0)tsc+=P.Ws[k]*aIdf(k)*1.1;}
  for(const k in P.Wo){if((s._ts2||'').indexOf(k)>=0)tsc+=P.Wo[k]*aIdf(k)*0.4;}
  let p1=0,p2=0;
  for(const k in P.PH){if((s._ts2||'').indexOf(k)>=0){const v=P.PH[k];if(v>p1){p2=p1;p1=v;}else if(v>p2)p2=v;}}
  const tpb=p1*2.0+0.5*p2;
  /* المقصود (intent_ar) كان مستبعد: أسئلة السيناريو بتقع عشانه (24 Dec) */
  let isc=0;
  try{
   const it=s._in||(s._in=normAr(String(s.intent_ar||'')));
   if(it){
    for(const k in P.Ws){if(it.indexOf(k)>=0)isc+=P.Ws[k]*aIdf(k)*0.35;}
    for(const k in P.Wo){if(it.indexOf(k)>=0)isc+=P.Wo[k]*aIdf(k)*0.14;}
   }
  }catch(e){}
  let ttl=0;try{const T=normAr(String(titleOf(s)||''));for(const k in P.Ws){if(T.indexOf(k)>=0)ttl+=P.Ws[k]*aIdf(k)*0.5;}for(const k in P.Wo){if(T.indexOf(k)>=0)ttl+=P.Wo[k]*aIdf(k)*0.2;}}catch(e){}
  let sc=ttl+top.sc+0.35*sec.sc+tsc+tpb+isc+(top.rare>=2?6:0); try{ if(aud.fac==='phc'&&isProv(MANUALS[s._man]))sc*=2.0; }catch(e){}
  return {s:s,sc:sc,hits:hits};
 }).filter(x=>x.sc>0).sort((a,b)=>b.sc-a.sc);
 return {P:P,rows:rows,aud:aud};
}
/* المقاطع اللي تتبعت للموديل: معيار واحد بس، وبنوده المختارة */
function askCtx(q){
 const r=aRank(q);
 if(!r.rows||!r.rows.length)return [];
 const out=[];
 const n=Math.min(3,r.rows.length);
 for(let i=0;i<n;i++){try{out.push(ctxOne(r.rows[i].s,q));}catch(e){}}
 return out;
}
/* ===== اختيار المعيار بالموديل (24 Dec): المطابق يقترح، والموديل يختار من كتب نوع المنشأة ===== */
function titleOf(s){
 const _c=String(s.code||'').toUpperCase();const _f=String(((MANUALS||{})[s._man]||{}).facility_type||'hospital');const _sq=(window.__ASKSEARCH&&(window.__ASKSEARCH[_f+':'+_c]||window.__ASKSEARCH[_c]))||'';
 if(_sq)return String(_sq).replace(/\s+/g,' ').trim().slice(0,180);
 const t=(TITLES&&TITLES[String(s.code||'').toUpperCase()]) || String(s._ts2||s.text_ar||'').replace(/\s+/g,' ').trim().slice(0,60);
 const it=String(s.intent_ar||'').replace(/\s+/g,' ').trim();
 return (it? (String(t).slice(0,60)+' — '+it.slice(0,95)) : String(t).slice(0,70)).slice(0,160);
}
function ctxOne(s,q){
 const out=[],seen={};
 const add=t=>{const tt=String(t).replace(/\s+/g,' ').trim();if(tt.length<10||seen[tt])return;seen[tt]=1;out.push(tt.slice(0,240));};
 add(s.text_ar);
 const all=(s._cl||[]);
 if(all.length<=8){all.forEach(c=>add(c.t));}else{all.slice(0,5).forEach(c=>add(c.t));}
 const title=(TITLES&&TITLES[String(s.code||'').toUpperCase()])||'';
 const bk=manName(s._man);
 const body='['+bk+'] '+s.code+(title?' — '+title:'')+'\n'+out.map((t,i)=>(i?'• ':'')+t).join('\n');
 return {book:bk,code:s.code,text:body.slice(0,1400)};
}
async function pickCall(q,cands){
 if(!cands||!cands.length)return [];
 for(let a=0;a<2;a++){
  try{
   if(a)await new Promise(function(r){setTimeout(r,700);});
   const tok=(JSON.parse(sessionStorage.getItem('sb-xqmkrqonnjvspljbupbs-auth-token')||sessionStorage.getItem('sb-xqmkrqonnjvspljbupbs-auth-token')||localStorage.getItem('sb-xqmkrqonnjvspljbupbs-auth-token')||'{}')||{}).access_token;
   const ac=new AbortController(); const to=setTimeout(()=>{try{ac.abort()}catch(e){}},8000);
   let j=null;
   try{
    window.__pickReq=(window.__pickReq||0)+1;
    const r=await fetch(ASK_URL,{method:'POST',headers:{'Content-Type':'text/plain'},signal:ac.signal,body:JSON.stringify({action:'pick',token:tok,q:q,cands:cands})});
    j=await r.json();
   }finally{clearTimeout(to);}
   if(j&&j.ok&&Array.isArray(j.picks)){window.__pickOk=(window.__pickOk||0)+1;return j.picks.map(x=>String(x||'').toUpperCase().replace(/\s/g,'')).filter(Boolean);}
   if(j&&j.e==='auth')return null;
  }catch(e){}
 }
 return null;
}
async function pickCtx(q){
 try{
  const aud=audience(q);
  const same=Object.keys(MANUALS).filter(function(id){return (MANUALS[id].facility_type||'hospital')===aud.fac;});
  const prov=same.filter(function(id){return isProv(MANUALS[id]);});
  const fin=same.filter(function(id){return !isProv(MANUALS[id]);});
  const listOf=function(ids){return IDX.filter(function(s){return ids.indexOf(s._man)>=0;});};
  let picks=await pickCall(q,listOf(prov).map(function(s){return {code:s.code,title:titleOf(s)};}));
  if(picks===null)return null;
  if(!picks.length){picks=await pickCall(q,listOf(fin).map(function(s){return {code:s.code,title:titleOf(s)};}));}
  if(picks===null)return null;
  picks=picks.filter(function(c){return IDX.some(function(s){return String(s.code||'').toUpperCase()===c&&(MANUALS[s._man]||{}).facility_type===aud.fac;});});
  if(!picks.length)return null;
  const out=[];
  for(const c of picks.slice(0,2)){
   const s=IDX.find(function(x){return String(x.code||'').toUpperCase()===c;});
   if(s)out.push(ctxOne(s,q));
  }
  return out.length?out:null;
 }catch(e){return null;}
}

/* ---------- multi-question (pasted form / exam) support ---------- */
const AR_D='٠١٢٣٤٥٦٧٨٩';
const AR_L='أبجدهوزحطي';
const toLatin=s=>String(s).replace(/[٠-٩]/g,d=>AR_D.indexOf(d));
function seqOk(nums){
 /* أرقام متزايدة = دليل إنها ترقيم أسئلة مش أرقام جوه الكلام */
 if(nums.length<2)return false;
 let ok=0;
 for(let i=1;i<nums.length;i++)if(nums[i]===nums[i-1]+1)ok++;
 return ok>=Math.floor(nums.length*0.6);
}
function splitByMarkers(t,re){
 const parts=[];let last=0;let m;re.lastIndex=0;
 const marks=[];
 while((m=re.exec(t))){marks.push({i:m.index,end:re.lastIndex,len:m[0].length});if(m.index===re.lastIndex)re.lastIndex++;}
 if(marks.length<2)return null;
 marks.forEach((k,n)=>{const to=n+1<marks.length?marks[n+1].i:t.length;parts.push(t.slice(k.end,to).trim())});
 return parts.filter(p=>p.length>2);
}
function splitQuestions(t){
 let raw=String(t||'').replace(/\r/g,'').trim();
 if(raw.length<8)return null;
 /* شيل كروم فورم جوجل قبل التقسيم: سطور النجمة، «N points»، الإيميل، وهيدر الفورم (٢٨ ديسمبر) */
 raw=raw.split('\n').filter(function(l){
  var s=String(l).trim();
  if(!s)return false;
  if(/^\*+$/.test(s))return false;
  if(/^\d+\s*points?$/i.test(s))return false;
  if(s.indexOf('@')>=0)return false;
  if(/Switch account|Indicates required question|as the email to be included/i.test(s))return false;
  return true;
 }).join('\n').trim();
 /* فورم جوجل بيكتب رقم السؤال في آخر سطر العنوان وبأشكال مختلفة (5-اختار / 7  اختار / 10 -ضع):
    نوحّدها لسطر جديد «N- » قبل أي تقسيم، عشان كل سؤال يبقى لوحده */
 raw=raw.replace(/([^\n]*?)([0-9٠-٩]{1,3})[ \t]*[\-\)\.–]?[ \t]*(?=[\u0600-\u06FF])/g,function(m0,pre,d){
  pre=String(pre||'').replace(/[\s:：\-–]+$/,'').trim();
  return '\n'+d+'- '+(pre?pre+' ':'');
 }).replace(/\n{2,}/g,'\n').trim();
 /* ٠) لو فيه سطر فاضي ومش كل الفقرات أسئلة: النص ده سؤال واحد (متن + اختيارات) */
 {const b0=raw.split(/\n\s*\n/).map(b=>b.trim()).filter(Boolean);
  if(b0.length>=2){
   const qLike=b=>/[؟?]\s*$/.test(b)||(/^[\(\[]?\s*[0-9٠-٩]{1,3}\s*[\)\].\-–]/.test(b)&&b.length>=60);
   if(!b0.every(qLike))return null;
  }}
 /* ١) ترقيم بالأرقام: ١. / 1) / (2) / 3- — في أول السطر أو بعد علامة سؤال */
 const numRe=/(?:^|\n)[ \t]*[\(\[]?[ \t]*([0-9٠-٩]{1,3})[ \t]*[\)\].\-–][ \t]*/g;
 const numMarks=[];let mm;numRe.lastIndex=0;
 while((mm=numRe.exec(raw)))numMarks.push(toLatin(mm[1]));
 let parts=null;
 if(numMarks.length>=2&&seqOk(numMarks.map(Number)))parts=splitByMarkers(raw,numRe);
 /* ١ب) فورم جوجل: الرقم بييجي في آخر سطر عنوان السؤال (inpatient is :-1-) —
    بنلقط أي رقم متبوع بفاصل، وبعدين نختار أطول تسلسل متزايد يبدأ من ١ */
 if(!parts){
  const anyRe=/([0-9٠-٩]{1,3})[ \t]*[\)\.\-–][ \t]+/g;
  const marks=[];let am2;
  while((am2=anyRe.exec(raw))){marks.push({i:am2.index,end:anyRe.lastIndex,v:Number(toLatin(am2[1]))});if(am2.index===anyRe.lastIndex)anyRe.lastIndex++;}
  if(marks.length>=3){
   const starts={};
   marks.forEach(function(m,idx){ if(!starts[m.v])starts[m.v]=[]; starts[m.v].push(idx); });
   let best=null;
   for(const sv of Object.keys(starts)){
    if(Number(sv)!==1)continue;
    for(const st of starts[sv]){
     const run=[marks[st]]; let want=2;
     for(let k=st+1;k<marks.length&&run.length<60;k++){ if(marks[k].v===want){run.push(marks[k]);want++;} }
     if(!best||run.length>best.length)best=run;
    }
   }
   if(best&&best.length>=3){
    const parts2=[];
    for(let k=0;k<best.length;k++){
     const from=best[k].end, to=(k+1<best.length)?best[k+1].i:raw.length;
     const seg=raw.slice(from,to).trim();
     if(seg.length>2)parts2.push(seg);
    }
    if(parts2.length>=3)parts=parts2;
   }
  }
 }
 /* ٢) ترقيم بحروف عربية متسلسلة: أ) ب) ج) */
 if(!parts){
  const arRe=/(?:^|\n)[ \t]*[\(\[]?[ \t]*([أ-ي])[ـ]{0,2}[ \t]*[\)\].\-–][ \t]*/g;
  const arMarks=[];let am;arRe.lastIndex=0;
  while((am=arRe.exec(raw)))arMarks.push(AR_L.indexOf(am[1]));
  if(arMarks.length>=2&&arMarks.every((v,i)=>i===0?v>=0:v===arMarks[i-1]+1))parts=splitByMarkers(raw,arRe);
 }
 /* ٣) سؤال في كل سطر ينتهي بعلامة استفهام */
 if(!parts){
  const lines=raw.split(/\n/).map(l=>l.trim()).filter(Boolean);
  const qLines=lines.filter(l=>/[؟?]\s*$/.test(l));
  if(qLines.length>=2&&qLines.length>=Math.ceil(lines.length*0.6))parts=lines;
 }
 /* ٤) فقرات مفصولة بسطر فاضي: لا تعتبر متن السؤال واختياراته أسئلة منفصلة */
 if(!parts){
  const blocks=raw.split(/\n\s*\n/).map(b=>b.trim()).filter(Boolean);
  const allAreQuestions=blocks.length>=2&&blocks.every(b=>/[؟?]\s*$/.test(b));
  if(allAreQuestions)parts=blocks;
 }
 if(!parts)return null;
 parts=parts.map(p=>p.replace(/^[ \t]*[\(\[]?[ \t]*([0-9٠-٩]{1,3})[ \t]*[\)\].\-–][ \t]*/,'').replace(/^[ \t]*[\(\[]?[ \t]*([أ-ي])[ـ]{0,2}[ \t]*[\)\].\-–][ \t]*/,'').trim()).filter(p=>p.length>2);
 return parts.length>1?parts:null;
}
function splitAnswer(t,n){
 const out=new Array(n).fill('');let cur=-1;
 for(const ln of String(t||'').split(/\n+/)){
  const m=ln.match(/^\s*[\(\[]?\s*([0-9٠-٩]{1,2})\s*[\)\].\-–:]\s*(.*)$/);
  if(m){const k=parseInt(String(m[1]).replace(/[٠-٩]/g,d=>AR_D.indexOf(d)),10)-1;
   if(k>=0&&k<n){cur=k;out[k]=m[2].trim();continue;}}
  if(cur>=0&&ln.trim())out[cur]+=(out[cur]?' ':'')+ln.trim();
 }
 return out;
}
const MCACHE='askMultiV8';
try{['askMultiV5','askMultiV6','askMultiV7'].forEach(k=>localStorage.removeItem(k));}catch(e){}
function cGet(){try{return JSON.parse(localStorage.getItem(MCACHE)||'{}')||{}}catch(e){return {}}}
function cPut(o){try{const c=cGet();Object.assign(c,o);const ks=Object.keys(c);
 if(ks.length>400)ks.slice(0,ks.length-400).forEach(k=>{delete c[k]});
 localStorage.setItem(MCACHE,JSON.stringify(c));}catch(e){}}
const qkey=s=>normAr(s).slice(0,180);
const A_INSTR={book:'',code:'',text:'ممنوع تمامًا أي ترحيب أو تعريف بالنفس أو مقدمة أو هزار. إجابة علمية جافة من المقاطع المرفقة بس. ممنوع تمامًا أي هزار أو دعابة أو تعليق شخصي أو إيموجي أو سؤال للمستخدم. اكتب سطر واحد بس بالشكل: <نص الإجابة نفسه> — (كود المعيار). ممنوع تكتب كلمة «الإجابة» أو «الجواب» لوحدها أو أي عبارة عامة؛ اكتب نص الإجابة المطلوب فعلًا: نص الاختيار الصحيح كامل، أو «نعم»/«لا». وبعد قوس الكود ممنوع أي كلمة زيادة. لو الإجابة مش موجودة في المقاطع اكتب: مش موجود في الكتب.'};
const A_GEN={book:'',code:'',text:'أجب إجابة عامة موجزة بالعربي في سطر أو سطرين، من معرفتك العامة. ممنوع تمامًا تذكر معايير جهار أو أكوادها أو أي مصدر من كتب جهار، وممنوع تقول إن الإجابة من المعايير أو من الكتب. متكتبش أي كود زي GSR أو EQR. لو مش متأكد من الإجابة قول إنك مش متأكد، ومن غير أي مصدر.'};
const A_STRICT={book:'',code:'',text:'ممنوع أي ترحيب أو مقدمة أو هزار. من المقاطع المرفقة، اكتب نص الإجابة المطلوبة صريحًا في سطر واحد بالشكل: <نص الإجابة> — (كود المعيار). ممنوع كلمة «الإجابة» أو أي كلام عام: لازم تنص الاختيار الصحيح بنصه أو «نعم»/«لا». ممنوع هزار أو شرح أو إيموجي. لو مش موجود في المقاطع اكتب: مش موجود في الكتب.'};
const isPlaceholder=t=>{const b=String(t||'').split('—')[0].replace(/[*_]/g,'').trim();return !b||/^(الإجابة|الجواب|الاجابة|إجابة)$/.test(b);};
/* نظافة الرد الظاهر: «الإجابة — (الكود)» وبس، وأي كلام زيادة بعد الكود يتشال */
function cleanBp(s){
 return String(s||'').replace(/\r/g,'').replace(/\n{3,}/g,'\n\n').replace(/\*\*/g,'').trim().slice(0,1600);
}
function cleanAns(s){
 let t=String(s||'').replace(/\s+/g,' ').trim();
 if(!t)return 'مش موجود في الكتب';
 if(/مش موجود|غير موجود|مش متوفر/.test(t.slice(0,60)))return 'مش موجود في الكتب';
 const m=t.match(/^(.*?)\s*[—–-]*\s*\(?\s*([A-Za-z]{2,4}\s?\.\s?\d{1,2})\s*\)?/);
 if(!m)return 'مش موجود في الكتب';
 const _pre=t.slice(0,t.indexOf(m[2]));
 const _segs=_pre.split(/[.؟!…]+/).map(function(x){return x.trim();}).filter(Boolean);
 let body=_segs.length?_segs[_segs.length-1]:m[1];
 if(body.length<3) body=m[1];
 body=body.replace(/[*_]{1,2}/g,'').replace(/^\d+\)\s*/,'').replace(/^(الإجابة|الجواب|الاجابة)\s*(هي|هو)?\s*[—–:\-]*\s*/,'').replace(/[<>]/g,'').replace(/[\s—–\-:(]+$/,'').trim();
 if(!body)body='الإجابة';
 return body+' — ('+m[2].replace(/\s/g,'').toUpperCase()+')';
}
async function postAsk(body){
 const ctrl=new AbortController();
 const to=setTimeout(()=>{try{ctrl.abort()}catch(e){}},25000);
 try{
  const r=await fetch(ASK_URL,{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify(body),signal:ctrl.signal});
  return await r.json();
 }catch(e){return null}finally{clearTimeout(to)}
}
/* A pasted form is one message with many questions: each question is retrieved
   on its own, then questions go to the assistant in small batches so every
   answer keeps its own standard code. Answers are cached per question. */
async function askMany(qs,aud,onUpdate){
 /* قايمة أسئلة: كل سؤال بيتحل لوحده. الكتب الأول وبعدها دليل المؤشرات،
    وأي سؤال مالوش تطابق قوي بيروح للسيرفر (كتب ← موديل ← نت). مفيش «مش في الكتب». */
 try{await lClfLoad();}catch(e){}
 try{await kpiLoad();}catch(e){}
 const lines=new Array(qs.length).fill('');
 const tok=askToken();
 const books=aud?aud.ids.map(manName):[];
 const T0=Date.now(), TOTAL_MS=200000;
 async function one(qq){
  /* ٠) كاش الإجابات المراجَع: نفس السؤال → نفس الإجابة على طول */
  try{ await askKeyLoad(); const _kk=askKeyGet(qq); if(_kk) return keyAnswer(_kk); }catch(e){}
  /* دليل المؤشرات الأول: لو السؤال مؤشرات، منخلطش معاه معيار جهار */
  let _P=null,_o=[];
  try{ _P=lParseQ(qq); _o=(_P&&_P.opts)||[]; }catch(e){ _o=[]; }
  const _otxt=function(x){return String((x&&(x.t||x.text))||x||'').trim();};
  let kp=[];
  try{ kp=kpiCtx(qq); }catch(e){kp=[];}
  /* ===== اختيار من متعدد: الإجابة نص خيار واحد بس (٢٨ ديسمبر) ===== */
  if(_o.length>=2&&!(/^نعم$/.test(_otxt(_o[0]))&&/^لا$/.test(_otxt(_o[1])))){
   const _c=kp.length?kp[0].code:'';
   const _nt='الإجابة غير مؤكدة، راجع الخيارات';
   try{ const _mc=await srvMcq(qq,_o.map(_otxt),kp,tok,books,aud);
    if(_mc&&_mc.choice>=1&&_mc.choice<=_o.length){ const t=_otxt(_o[_mc.choice-1]); if(usable(t)) return showAnswer(t,_c,_nt); }
   }catch(e){}
   try{ const a=await srvAsk(qq,kp,tok,books,aud);
    const p=pickOpt(a,_o); if(p&&p.opt&&usable(_otxt(p.opt))) return showAnswer(_otxt(p.opt),_c,_nt);
   }catch(e){}
   try{ const bp=await bpAsk(qq,10000);
    const p=pickOpt(bp&&bp.text,_o); if(p&&p.opt&&usable(_otxt(p.opt))) return showAnswer(_otxt(p.opt),_c,_nt);
   }catch(e){}
   try{ const gi=bestOpt(qq,_o); if(gi!=null&&_o[gi]&&usable(_otxt(_o[gi]))) return showAnswer(_otxt(_o[gi]),_c,'إجابة غير مؤكدة — مفيش تطابق واضح، راجع المصدر'); }catch(e){}
   return 'مفيش خيار أقدر أأكده من الكتب — راجع السؤال أو ابعته لوحده.';
  }
  if(!kp.length){
  /* ١) كتب جهار: إجابة محلية بس لو التطابق قوي */
  try{
   const loc=localTry(qq);
   if(loc&&loc.ans!=null&&loc.code&&(loc.conf>=0.45||loc.cov>=0.45)){
    const a=String(loc.ans).replace(/\s+/g,' ').trim();
    const yn=/^(نعم|لا|أيوه|ايوه|كلا)(\s|$|[.،—(])/.test(a);
    const isYN=/(هل|لازم|يجب|مطلوب|مسموح|ممنوع|يشترط|يجوز|يمكن)/.test(casNorm(qq));
    if(!(yn&&!isYN)) return showAnswer(a,loc.code);
   }
  }catch(e){}
  try{ const cc=codeCard(qq); if(cc) return showAnswer(cc.text.split('\n')[0].slice(0,400),cc.code); }catch(e){}
  try{ const sb=strongBook(qq); if(sb) return showAnswer(sb.head,sb.code); }catch(e){}
  }
  /* ٢) دليل مؤشرات الأداء + السيرفر (كتب ← موديل ← نت) */
  let bctx=[];
  try{ bctx=strongBookCtx(qq); }catch(e){bctx=[];}
  const ans=await srvAsk(qq,kp.concat(bctx),tok,books,aud);
  if(usable(ans)) return kp.length?kpiNote(tidyAns(ans),kp,true):tidyAns(ans);
  /* ٣) بوت بريس بمهلة قصيرة قبل أي «مش قادر» */
  try{ const _bp=await bpAsk(qq,10000); if(_bp&&usable(_bp.text)) return kp.length?kpiNote(_bp.text,kp,true):_bp.text; }catch(e){}
  /* ٤) أقرب بند في الكتب */
  try{ const nr=lNear(qq); if(nr&&nr.ans!=null) return showAnswer(nr.ans,nr.code,'راجع المعيار'); }catch(e){}
  /* ٥) نص المصدر المحلي (تعريف مؤشر أو صفحة الدليل) — مفيش «مش قادر أرد» */
  try{ if(kp.length){ const k=kp[0]; const _tx=String(k.text||'').split('\n').filter(Boolean).slice(0,6).join('\n'); if(usable(_tx)) return kpiNote(_tx,kp,true); } }catch(e){}
  try{ const hp=kpiPage(qq); if(hp&&hp.length){ const h=hp[0]; return showAnswer(String(h.ar||h.en||'').split('\n').filter(Boolean).slice(0,6).join('\n'),h.book,'راجع الصفحة'); } }catch(e){}
  return 'مفيش تطابق في الكتب ولا في دليل المؤشرات، ومحرك البحث مش رادّ دلوقتي — ابعت السؤال تاني بعد شوية.';
 }
 let next=0;
 async function worker(){
  while(next<qs.length){
   const i=next++;
   if(Date.now()-T0>TOTAL_MS){ lines[i]=lines[i]||'السؤال ده أخد وقت أطول من اللازم. جرّب تبعته لوحده.'; }
   else { try{ lines[i]=await one(qs[i]); }catch(e){ lines[i]='مش قادر أرد على السؤال ده دلوقتي.'; } }
   if(onUpdate){try{onUpdate(lines.slice(0));}catch(e){}}
  }
 }
 const W=Math.min(2,qs.length);
 await Promise.all(Array.from({length:W},worker));
 return qs.map((qq,i)=>((i+1)+') '+finalClean(lines[i]||'—'))).join(String.fromCharCode(10));
}
/* ---------- أدوات: التوكن، نداء السيرفر، دليل مؤشرات الأداء (HIO 2013) ---------- */
function askToken(){
 try{return (JSON.parse(sessionStorage.getItem('sb-xqmkrqonnjvspljbupbs-auth-token')||localStorage.getItem('sb-xqmkrqonnjvspljbupbs-auth-token')||'{}')||{}).access_token||'';}catch(e){return '';}
}
/* تطابق قوي في كتب جهار بس: درجة معقولة + كلمتين معتبرين من السؤال موجودين فعلاً */
function strongBook(q){
 try{
  const r=aRank(q); const top=r.rows&&r.rows[0]; if(!top)return null;
  if(top.sc<22)return null;
  const nq=normAr(q).split(' ').filter(t=>t.length>=4&&!STOP.has(t));
  if(!nq.length)return null;
  const hay=normAr(String(titleOf(top.s)||'')+' '+String(top.s.text_ar||'')+' '+String(top.s.intent_ar||''));
  let hits=0; for(const t of nq){ const k=String(t).replace(/^ال/,'').slice(0,5); if(k.length>=3&&hay.indexOf(k)>=0)hits++; }
  if(hits<2)return null;
  const head=String(top.s.text_ar||'').split('|')[0].replace(/\s+/g,' ').trim().slice(0,350);
  if(!head)return null;
  return {code:top.s.code,head:head,sc:top.sc,s:top.s};
 }catch(e){return null;}
}
function strongBookCtx(q){
 try{
  const r=aRank(q); if(!r.rows||!r.rows.length)return [];
  const nq=normAr(q).split(' ').filter(t=>t.length>=4&&!STOP.has(t));
  const out=[];
  for(const row of r.rows.slice(0,4)){
   if(row.sc<12)continue;
   const hay=normAr(String(titleOf(row.s)||'')+' '+String(row.s.text_ar||''));
   let hits=0; for(const t of nq){ const k=String(t).replace(/^ال/,'').slice(0,5); if(k.length>=3&&hay.indexOf(k)>=0)hits++; }
   if(hits<1)continue;
   try{ out.push(ctxOne(row.s,q)); }catch(e){}
   if(out.length>=2)break;
  }
  return out;
 }catch(e){return [];}
}
async function srvMcq(q,opts,ctx,tok,books,aud){
 /* وضع الاختيار من متعدد على السيرفر: يرجّع رقم الخيار أو null */
 const T=tok||askToken();
 const ctrl=new AbortController();
 const to=setTimeout(()=>{try{ctrl.abort()}catch(e){}},25000);
 try{
  const body={action:'ask',token:T,mcq:true,q:q,options:opts||[],ctx:ctx||[],file:null,aud:(aud&&aud.fac)||'',prov:false,books:books||[]};
  const r=await fetch(ASK_URL,{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify(body),signal:ctrl.signal});
  const j=await r.json();
  if(j&&j.ok&&j.choice)return j;
 }catch(e){}
 finally{clearTimeout(to);}
 return null;
}
async function srvAsk(q,ctx,tok,books,aud,web){
 /* سلم الرد: المقاطع (كتب/دليل المؤشرات) ← الموديل من غير مقاطع ← بحث نت.
    مفيش «مش موجود»: لو الكتب مش كفاية، أذكى محرك متاح يرد. */
 const T=tok||askToken();
 const tries=[{ctx:ctx||[],web:!!web,n:2}];
 if(ctx&&ctx.length)tries.push({ctx:[],web:false,n:1});
 tries.push({ctx:[],web:true,n:1});
 for(const tr of tries){
  for(let at=0;at<tr.n;at++){
   const body={action:'ask',token:T,q:q,ctx:tr.ctx,file:null,aud:(aud&&aud.fac)||'',prov:!!(aud&&aud.prov),books:books||[]};
   if(tr.web)body.web=true;
   const ctrl=new AbortController();
   const to=setTimeout(()=>{try{ctrl.abort()}catch(e){}},at?16000:22000);
   try{
    const r=await fetch(ASK_URL,{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify(body),signal:ctrl.signal});
    const j=await r.json();
    if(j&&j.ok){ const a=String(j.answer||'').replace(/\s+/g,' ').trim(); if(a&&!/^(مش موجود|غير موجود|مش متوفر)/.test(a))return a; }
    if(j&&j.e==='auth')return null;
   }catch(e){}
   finally{clearTimeout(to);}
  }
 }
 return null;
}
let KPI_DEFS=null,KPI_P=null;
function kpiLoad(){
 if(KPI_DEFS&&KPI_DEFS.rows&&KPI_DEFS.rows.length)return Promise.resolve(KPI_DEFS);
 if(KPI_DEFS&&KPI_DEFS.rows&&!KPI_DEFS.rows.length){KPI_DEFS=null;KPI_P=null;}
 if(KPI_P)return KPI_P;
 KPI_P=fetch('kpi-defs.json?t='+Date.now(),{cache:'no-store'}).then(r=>r.json()).then(j=>{
  const rows=[];
  for(const d of (j.definitions||[])){
   if(!d.page)continue; /* مفيش تعريف من غير رقم صفحة (٢٨ ديسمبر) */
   const en=[d.term_en,d.definition_en,d.numerator,d.denominator,d.excluded,d.target,d.note].filter(Boolean).join(' ');
   const ar=[d.term_ar,d.definition_ar].filter(Boolean).join(' ');
   rows.push({code:d.code,raw:d,n_en:normAr(en),n_ar:normAr(ar),n_term:normAr([d.term_en,d.term_ar].filter(Boolean).join(' ')),page:d.page,label:((j.source&&j.source.title_ar)||'دليل مؤشرات أداء المستشفيات')});
  }
  KPI_DEFS={rows:rows,src:(j.source||{})};
  return KPI_DEFS;
 }).catch(function(){KPI_P=null;return {rows:[],src:{}};});
 return KPI_P;
}
let KPI_PAGES=null,KPI_PAGES_P=null;
function hioPages(){
 if(KPI_PAGES)return Promise.resolve(KPI_PAGES);
 if(KPI_PAGES_P)return KPI_PAGES_P;
 KPI_PAGES_P=fetch('hio-book.json?t='+Date.now(),{cache:'no-store'}).then(function(r){return r.json()}).then(function(j){
  const rows=[];
  for(const p of (j.pages||[])){
   const ar=String(p.text_ar||''),en=String(p.text||'');
   rows.push({page:p.page,n_ar:normAr(ar),n_en:normAr(en),ar:ar,en:en});
  }
  KPI_PAGES={rows:rows};
  return KPI_PAGES;
 }).catch(function(){KPI_PAGES_P=null;return {rows:[]};});
 return KPI_PAGES_P;
}
function kpiPage(q){
 const P=KPI_PAGES; if(!P||!P.rows||!P.rows.length)return [];
 const nq=normAr(q); const toks=nq.split(' ').filter(function(t){return t.length>=3&&!STOP.has(t);});
 if(!toks.length)return [];
 const scored=[];
 for(const r of P.rows){
  let sc=0,h=0;
  for(const t of toks){const k=String(t).replace(/^ال/,'').slice(0,5); if(k.length<3)continue;
   if(r.n_en.indexOf(k)>=0||r.n_ar.indexOf(k)>=0){sc+=(t.length>=5?3:2);h++;}}
  if(sc>0)scored.push({r:r,sc:sc,h:h});
 }
 if(!scored.length)return [];
 scored.sort(function(a,b){return b.sc-a.sc;});
 const best=scored[0];
 if(!(best.sc>=8&&best.h>=2))return [];
 return [{page:best.r.page,ar:best.r.ar,en:best.r.en,sc:best.sc,book:'دليل مؤشرات الأداء (HIO 2013) ص'+best.r.page}];
}
function kpiCtx(q){
 const D=KPI_DEFS; if(!D||!D.rows||!D.rows.length)return [];
 const nq=normAr(q); const toks=nq.split(' ').filter(t=>t.length>=3&&!STOP.has(t));
 if(!toks.length)return [];
 const scored=[];
 for(const r of D.rows){
  let sc=0,h=0,ml=0;
  for(const t of toks){
   const k=String(t).replace(/^ال/,'').slice(0,5); if(k.length<3)continue;
   if(r.n_term&&r.n_term.indexOf(k)>=0){ sc+=6; h++; if(t.length>ml)ml=t.length; }
   else if(r.n_en.indexOf(k)>=0||r.n_ar.indexOf(k)>=0){ sc+=(t.length>=5?2:1); h++; if(t.length>ml)ml=t.length; }
  }
  if(sc>0)scored.push({r:r,sc:sc,hits:h,maxLen:ml});
 }
 if(!scored.length)return [];
 scored.sort(function(a,b){return b.sc-a.sc;});
 const best=scored[0];
 if(!(best.sc>=4||(best.hits>=1&&best.maxLen>=9)))return [];
 const picked=[best];
 for(let i=1;i<scored.length&&picked.length<3;i++){
  if(scored[i].sc>=best.sc*0.55&&!picked.some(function(x){return x.r.code===scored[i].r.code;}))picked.push(scored[i]);
 }
 return picked.map(function(pk){ return kpiOne(pk.r); });
}
function kpiOne(best){
 const d=best.raw,lines=[];
 lines.push('['+best.label+(best.page?('، ص'+best.page):'')+'] '+(d.term_en||'')+' ('+(d.term_ar||'')+')');
 if(d.definition_en)lines.push('Definition: '+d.definition_en);
 if(d.definition_ar)lines.push('التعريف: '+d.definition_ar);
 if(d.numerator)lines.push('Numerator: '+d.numerator);
 if(d.denominator)lines.push('Denominator: '+d.denominator);
 if(d.excluded)lines.push('Excluded: '+d.excluded);
 if(d.target)lines.push('Target: '+d.target);
 if(d.note)lines.push('Note: '+d.note);
 return {book:best.label+(best.page?(' (HIO 2013) ص'+best.page):' (إحصاءات المستشفيات)'),code:d.code,text:lines.join('\n').slice(0,1400)};
}
/* سقف لطول الرد + كشف التكرار: الموديل ساعات بيرجع كلام متكرر تالف */
function tidyAns(t){
 let a=String(t||'').replace(/\s+/g,' ').trim();
 const w=a.split(' ');
 if(w.length>40){
  const seen={};
  for(let i=0;i+8<=w.length;i++){
   const k=w.slice(i,i+8).join(' ');
   seen[k]=(seen[k]||0)+1;
   if(seen[k]>=3){ a=w.slice(0,i+8).join(' ')+' …'; break; }
  }
 }
 if(a.length>900)a=a.slice(0,900).replace(/\s+\S*$/,'')+' …';
 return a;
}
function kpiNote(ans,kp,unc){
 let a=String(ans||'').replace(/\(?\bCODE\b\)?/gi,' ').replace(/كود المعيار/g,' ');
 a=a.replace(/\s*[\(\[]+\s*KPI\.[A-Za-z0-9_.]+\s*[\)\]]+/g,'').replace(/\s*[\-–]\s*\((KPI[^)]*)\)/g,'').replace(/\s{2,}/g,' ').trim();
 if(!kp||!kp.length)return a;
 const uncTxt=unc?' · الإجابة غير مؤكدة، راجع التعريف':'';
 if(/ص\s*[٠-٩0-9]|HIO|التأمين الصحي|مؤشرات أداء المستشفيات/.test(a))return a+uncTxt;
 return a+' · المصدر: '+kp[0].book+uncTxt;
}
/* ---------- اختيار الإجابة من رد الموديل، ومن غير «مش موجود في الكتب» ---------- */
function askOpts(q){try{const P=lParseQ(q);return (P&&P.opts&&P.opts.length>=2)?P.opts:null;}catch(e){return null;}}
/* ٢٨ ديسمبر: نص فاضي/بلاسهولدر ميتعرضش */
function usable(t){
 const b=String(t||'').replace(/\(?\bKPI[\w.]*\b\)?/gi,' ').replace(/\bCODE\b/gi,' ').replace(/كود المعيار|الكود/g,' ')
  .replace(/[\s*_—\-–:()\[\]]+/g,' ').trim();
 if(!b)return false;
 return !/^(code|كود|الكود|الإجابة|الاجابة|الجواب|إجابة|answer|n\/a)$/i.test(b);
}
/* ٢٨ ديسمبر: كاش إجابات مراجَع — نفس السؤال يرجّع نفس الإجابة، من غير موديل */
let ASK_KEY=null,ASK_KEY_P=null;
function askKeyLoad(){
 if(ASK_KEY)return Promise.resolve(ASK_KEY);
 if(ASK_KEY_P)return ASK_KEY_P;
 ASK_KEY_P=fetch('ask-key.json?t='+Date.now(),{cache:'no-store'}).then(function(r){return r.json();}).then(function(list){
  ASK_KEY={list:(list||[])};
  return ASK_KEY;
 }).catch(function(){ASK_KEY_P=null;return {list:[]};});
 return ASK_KEY_P;
}
function askKeyGet(qq){
 if(!ASK_KEY||!ASK_KEY.list||!ASK_KEY.list.length)return null;
 const nq=normAr(qq);
 const NEG=/(^|\s)(not|never|except|excluding|without|مش|غير|ماعدا|ما عدا|باستثناء|الا|إلا)(\s|$)/;
 for(const e of ASK_KEY.list){
  const stem=normAr(e.q||'');
  const must=(e.must||[]).map(function(x){return normAr(x);}).filter(Boolean);
  const opts=(e.opts||[]).map(function(o){return normAr(o);}).filter(function(o){return o&&o.length>=10;});
  let hits=0; for(const o of opts){ if(nq.indexOf(o.slice(0,40))>=0)hits++; }
  /* لازم نص السؤال نفسه، أو كل كلمات must، قبل أي إرجاع من المفتاح (١٣:١٣ مارلين) */
  const stemOk = stem.length>=8 && nq.indexOf(stem)>=0;
  const mustOk = must.length>=2 && must.every(function(m){return nq.indexOf(m)>=0;});
  if(!stemOk && !mustOk) continue;
  /* دليل الخيارات: لازم خيار واحد على الأقل من خيارات السؤال */
  if(hits<1) continue;
  /* سؤال منفي أو «ماعدا»: نختبر النفي في نص السؤال نفسه بس (مش جوه الخيارات) */
  let head=String(qq||'');
  try{ const f=opts[0]; const at=nq.indexOf(f.slice(0,40)); if(at>0)head=head.slice(0,Math.max(0,Math.floor(at*0.9))); }catch(e){}
  if(NEG.test(normAr(head)) && !NEG.test(stem)) continue;
  /* «ما عدا / باستثناء / من غير» قبل السؤال نفسه: نافذة قصيرة (٣ كلمات قبل نص السؤال)،
     ومن غير رقم سؤال بينهم — عشان عنوان قسم فيه «ما عدا» فوق سؤال عادي ميتحسبش نفي. */
  try{
    const _s=nq.indexOf(stem);
    if(_s>0){
      const _pre=nq.slice(Math.max(0,_s-60),_s).trim();
      const _win=_pre.split(/\s+/).slice(-3).join(' ');
      if(NEG.test(_win) && !/[0-9٠-٩]\s*[\-).]\s*$/.test(_pre)) continue;
    }
  }catch(e){}
  /* «except / ما عدا» قبل الخيارات: نرفض من المفتاح (٢٨ ديسمبر).
     بنقيس على الجزء اللي قبل أول خيار بس، عشان خيارات زي «excluding …» متتحسبش نفي. */
  try{
    const f0=opts[0];
    const oAt=f0?nq.indexOf(f0.slice(0,40)):-1;
    const sAt=nq.indexOf(stem);
    if(sAt>=0){
      const gs=sAt+stem.length;
      const ge=(oAt>gs)?oAt:Math.min(nq.length, gs+40);
      if(NEG.test(nq.slice(gs,ge))) continue;
    }
  }catch(e){}
  /* نفي مباشر بعد نص السؤال نفسه: «inpatient is NOT …» مش سؤال المفتاح */
  const STRONG=/(^|\s)(not|never|مش|غير|ماعدا|باستثناء|الا|إلا)(\s|$)/;
  { const at=nq.indexOf(stem);
    if(at>=0){ const after=nq.slice(at+stem.length, at+stem.length+26);
      if(STRONG.test(after)) continue; } }
  return e;
 }
 return null;
}
function keyAnswer(e){ const _a=e.a; const _b=Array.isArray(_a)?_a.map(function(x,i){return (i+1)+') '+String(x).trim();}).join('\n'):String(_a||''); return _b+(e.src?' · المصدر: '+e.src:''); }
function finalClean(t){
 return String(t||'').replace(/\(?\bCODE\b\)?/gi,' ').replace(/كود المعيار/g,' ').replace(/\[\s*\]|\(\s*\)/g,' ')
  .replace(/\s{2,}/g,' ').replace(/\s+([·،])/g,' $1').trim();
}
/* ٢٨ ديسمبر: اختيار الخيار بمطابقته لنص المصدر (تعريف البند/صفحة الكتاب) */
function optRefN(qq,kp){
 let ref='';
 try{ if(kp&&kp.length){ for(const k of kp) ref+=' '+String(k.text||''); } }catch(e){}
 try{ const hp=kpiPage(qq); if(hp&&hp.length) ref+=' '+String(hp[0].en||'')+' '+String(hp[0].ar||''); }catch(e){}
 try{ const sb=strongBookCtx(qq); if(sb&&sb.length) ref+=' '+sb.map(function(x){return String(x.text||'');}).join(' '); }catch(e){}
 return normAr(ref);
}
function optScoreN(optT,refN){
 const o=normAr(String(optT||''));
 const toks=o.split(' ').filter(function(t){return t.length>=4&&!STOP.has(t);});
 if(!toks.length||!refN)return 0;
 let hit=0; for(const t of toks){ const k=t.slice(0,6); if(k.length>=4&&refN.indexOf(k)>=0)hit++; }
 return hit/toks.length;
}
function pickByRef(qq,opts,kp){
 const ref=optRefN(qq,kp); if(!ref)return null;
 const nq=casNorm(qq);
 const multi=/(اختار|اختر|ضع علامة صح امام)\s*(كل\s*)?(الاجابات|الجمل)|الاجابات الصحيحة|الجمل الصحيحة|علامة صح امام الجمل/.test(nq);
 const sc=opts.map(function(o){return optScoreN(String((o&&(o.t||o.text))||o||''),ref);});
 let mx=0; for(const v of sc) if(v>mx)mx=v;
 if(mx<0.5)return null;
 const th=multi?Math.max(0.5,mx-0.08):0.5;
 const idx=[]; for(let i=0;i<sc.length;i++) if(sc[i]>=th) idx.push(i);
 if(!idx.length)return null;
 if(!multi)return [sc.indexOf(mx)];
 return idx;
}
/* أقرب خيار بكلمات السؤال (آخر حل، معلّم غير مؤكد) */
function bestOpt(q,opts){
 try{
  const nq=normAr(q), toks=nq.split(' ').filter(function(t){return t.length>=4&&!STOP.has(t);});
  let bi=-1,bs=0;
  for(let i=0;i<opts.length;i++){
   const o=normAr(String((opts[i]&&(opts[i].t||opts[i].text))||opts[i]||''));
   let sc=0; for(const t of toks){ if(o.indexOf(t.slice(0,5))>=0)sc++; }
   if(sc>bs){bs=sc;bi=i;}
  }
  return (bs>=2)?bi:null;
 }catch(e){return null;}
}
function pickOpt(reply,opts){
 if(!reply||!opts||!opts.length)return null;
 const t=String(reply).replace(/\s+/g,' ').trim();
 const m=t.match(/(?:^|[\s(\[،])([a-eA-E])\s*[\)\.\-–:]/);
 if(m){const i='abcde'.indexOf(m[1].toLowerCase());if(i>=0&&opts[i])return{idx:i,opt:opts[i]};}
 const n=normAr(t);
 for(let i=0;i<opts.length;i++){const o=normAr(opts[i].t);if(o&&o.length>=4&&n.indexOf(o)>=0)return{idx:i,opt:opts[i]};}
 return null;
}
function optInstr(opts){
 return {book:'',code:'',text:'من المقاطع المرفقة، اختر الاختيار الصحيح من الاختيارات دي بس، واكتب نصه زي ما هو بالحرف في سطر واحد بالشكل: <نص الاختيار> — (كود المعيار). ممنوع شرح أو هزار أو كلام زيادة.\n'+opts.map(function(o){return String(o.key)+') '+String(o.t);}).join('\n')};
}
function showAnswer(ansText,code,note){
 const body=String(ansText||'').replace(/\(?\bCODE\b\)?/gi,' ').replace(/كود المعيار|\[\s*\]/g,' ').replace(/\s+/g,' ').trim();
 const cd=String(code||'').replace(/\s/g,'').toUpperCase();
 return body+(cd?' — ('+cd+')':'')+(note?' · '+note:'');
}

/* ---------- كلام عادي/هزار: رد فوري من غير أي بحث ---------- */
function casNorm(q){
 return String(q||'').replace(/[\u064B-\u0652]/g,'').replace(/[\u0623\u0625\u0622]/g,'\u0627').replace(/\u0649/g,'\u064A').replace(/\u0629/g,'\u0647').replace(/\s+/g,' ').trim();
}
const STD_WORDS=/(معيار|معايير|كود|بنود|بند|سياسه|سياسات|لائحه|لوائح|اجراء|اجراءات|مطلوب|تعريف|هدف|اهداف|مستشفي|مستشفيات|مريض|مرضي|عدوي|عدوى|تعقيم|تطهير|سقوط|دواء|ادويه|جرعه|جرعات|تمريض|ممرض|طبيب|اطباء|قسم|اقسام|تسليم|ورديه|ورديات|تقييم|مؤشر|مؤشرات|اعتماد|جوده|سلامه|مخاطر|تدريب|لجنه|لجان|توثيق|سجل|سجلات|موارد|بشريه|بيئه|خدمه|خدمات|رعايه|طوارئ|عمليات|نظافه|مكافحه|عزل|حريق|ابلاغ|حوادث|شكوي|رضا|حقوق|خصوصيه|موافقه|اخلاق|بحث|تعليم|كفاءه|اداء|مخزون|معدات|اجهزه|صيانه|عقود|توريد|تفتيش|مراجعه|تصحيح|تحسين|خطه|خطط|نسبه|حدوث|اصابه|وفاه)/;
const STD_CODES=/(^|\s)(gsr|ipc|icd|act|apc|pcc|qpi|mms|imt|wfm|cai|ogm|efs|sip|aic|nabh|jci)(\s|$|[.\d])/i;
function isCasual(q){
 const raw=String(q||''); if(!raw)return null;
 if(STD_CODES.test(raw))return null;
 const s=casNorm(raw);
 if(!s)return null;
 if(STD_WORDS.test(s))return null;
 /* ضحك صريح يفضل تحية مهما كان طوله (24 Dec) */
 if(/^(ه{2,}|ها{1,}|هي{1,})+$/.test(s)||/^[\u{1F600}-\u{1F606}\u{1F60A}\u{1F602}\s]+$/u.test(s))return 'greet';
 /* سؤال طويل مش تحية: التحية لازم تكون قصيرة أو تبدأ بصيغة تحية صريحة (24 Dec) */
 if(s.length>22&&!/^(صباح|مساء|اهلا|السلام|هاي|هلا|hello|hi|ازيك|عامله ايه|اخبارك|شكرا|متشكر|مبروك|باي|سلام)/.test(s))return null;
 if(/(انت مين|اسمك ايه|بتعمل ايه|بتعرف تعمل ايه|مين عملك|انت ايه)/.test(s))return 'about';
 if(/(شكرا|متشكر|تسلم|ربنا يخليك|جزاك الله)/.test(s))return 'thanks';
 if(/(مبروك|الف مبروك|عقبال)/.test(s))return 'congrats';
 if(/(باي|سلام|تصبح علي خير|اشوفك|مع السلامه)/.test(s))return 'bye';
 /* تحية بس لو فيها صيغة تحية فعلية — أي سؤال قصير مش تحية (24 Dec) */
 if(/^(صباح|مساء|اهلا|السلام|هاي|هلا|hello|hi|hey|ازيك|اخبارك|عامل ايه|عامله ايه|منور|نورت|تحياتي|يا هلا|كيفك|شلونك|الو)/.test(s))return 'greet';
 return null;
}
const CASUAL_G=[
 'صباح الفل يا فندم 🌞 أنا جهار، تحت أمرك في أي سؤال عن معايير GAHAR — وكمان بهزر معاك لو حبيت.',
 'أهلاً بيك 😄 أنا جهار. اسألني في المعايير والأكواد، أو قولّي نضحك شوية الأول.',
 'يا هلا 🌿 جهار معاك. معايير، أكواد، أو هزار — اللي تحبه.',
 'صباح النور ☀️ أنا جهار، جاهز لأي حاجة تخص معايير جهار.'
];
const CASUAL_A=[
 'أنا جهار 🤖 مساعد معايير GAHAR 2025 جوه المنظومة: بجاوب على أسئلة المعايير والأكواد، وبقرا الصور والـPDF كمان. والهزار شغال برضه 😄',
 'جهار — مساعد المعايير بتاعك. اسألني عن أي كود (زي IPC.05) أو أي بند في كتب جهار وأنا أطلعلك النص.'
];
const CASUAL_T=[
 'العفو يا فندم 🌿 أنا في الخدمة دايمًا — أي سؤال في معايير جهار أنا جاهز.',
 'تسلم يا رب 😊 ده واجبي. لو محتاج أي معيار أو كود، اكتبه وأنا أطلعلك النص.'
];
const CASUAL_C=[
 'مبروك يا فندم 🎉 ربنا يتمم على خير — ولو محتاج معيار ولا كود في أي وقت، أنا موجود.',
 'ألف مبروك 🎊 عقبال كل خير. جهار معاك لأي سؤال في المعايير.'
];
const CASUAL_B=[
 'في رعاية الله يا فندم 👋 أنا هنا في أي وقت تحتاجني.',
 'سلام يا فندم 🌿 لو رجعت ومعاك سؤال في المعايير، أنا مستنيك.'
];
const JOKE_RE=/(نكتة|نكته|نكت|ضحكني|ضحكنا|ضحك|اضحك|هزار|فكاهة|فكاهه|حاجة تضحك|حاجه تضحك|حاجة تفرح|joke|funny)/i;
const JOKES=[
 'مرة مريض سأل الممرضة: هو أنا محتاج موافقة مستنيرة على أكل المستشفى؟ قالتله: لأ يا حبيبي، ده محتاج شجاعة بس 😄',
 'فريق سلامة المرضى اجتمعوا يكتبوا خطة تحسين… فطلعوا بخطة إنهم يجتمعوا تاني 😄',
 'قالوا للمعايير: إحنا هنطبّقكم بالكامل. قالت: طيب ابدأوا بالتوثيق. قالوا: توثيق إيه؟ قالت: بالظبط كده 😄',
 'أكتر حاجة بحبها في المعايير؟ إنها بتخلص. (الحقيقة: كل ما تخلص معيار، تفتح اللي بعده 😄)',
 'مرة الدكتور قال للفريق: لازم نسلّم الوردية بدقة. الفريق سأل: بالورق ولا بالكلام؟ قال: بالاتنين… عشان الاجتماع الجاي يبقى أقصر 😄',
 'سؤال فلسفي: لو حطينا كل سياسات المستشفى في ملف واحد، هيتحمّل؟ لأ… بس الطابعة هتشتكي 😄',
 'واحد دخل يقول للمسؤول: أنا عايز أعمل حدث عارض. قاله: خير؟ قال: لأ، سلام — أنا بس عايز أعرف الإجراء 😄'
];
function jokeReply(q){
 const t=String(q||'');
 if(!JOKE_RE.test(t))return null;
 return JOKES[Math.floor(Math.random()*JOKES.length)];
}
function casualReply(q){
 const k=isCasual(q); if(!k)return null;
 let arr=CASUAL_G;
 if(k==='about')arr=CASUAL_A;
 else if(k==='thanks')arr=CASUAL_T;
 else if(k==='congrats')arr=CASUAL_C;
 else if(k==='bye')arr=CASUAL_B;
 return arr[Math.floor(Math.random()*arr.length)];
}

/* ===== خريطة المواضيع (Topic map) — 24 Dec 2026 =====
   كلمات ومصطلحات شائعة → أكواد المعايير الصح. بتتقدم على البحث النصي،
   وكل كود هنا متأكدين إنه موجود فعلًا في الفهرس (بيتم فلترته وقت التشغيل). */
const T_MAP=[
 {label:'السقوط', w:['سقوط','سقط','وقع','وقعت','يقع','وقوع','انزلاق','اتزحلق','زحلق','تعثر','اتعثر','يتعثر','طاح','اتطاح','هوي','هوى','اتعور','مشلول','كسر','كسور','fall','falls'], p:[/من السرير/,/علي الارض/,/وقع من/,/من الكرسي/,/حد وقع/,/وقع في المستشفي/,/حد سقط/,/حد طاح/], codes:['ICD.10','GSR.05']},
 {label:'مكافحة العدوى والتعقيم', w:['عدوي','تعقيم','تطهير','معقم','مطهر','معقمات','مطهرات','التعقيم','نطهر','طهر','نتطهر','مطهره','infect','infection','hygiene','قفازات','جوانتي','جوانتيات','جراثيم','ميكروب','بكتيريا','فيروس'], p:[/نظافه الايدي/,/نظافه اليدين/,/غسل الايدي/,/مكافحه العدوي/,/hand hygiene/], codes:['IPC.02','IPC.01','IPC.04','GSR.22','IPC.14','IPC.06']},
 {label:'الأدوية والجرعات', w:['دواء','ادويه','دوا','جرعه','جرعات','كهارل','بوتاسيوم','medication','medications','عقار','عقاقير','حقنه','حقن','امبول','فiales','فايل','سيرنج','سرنجه'], p:[/high alert/,/عاليه الخطوره/,/متشابهه شكل/,/متشابهه نطق/,/جرعه غلط/,/دوا غلط/], codes:['MMS.06','GSR.20','MMS.15','MMS.17','MMS.07']},
 {label:'التسليم والتسلم بين الورديات', w:['ورديه','ورديات','تسليم','تسلم','handover','shift','مناوبه','مناوبات'], p:[/تسليم وتسلم/,/تسليم الورديه/], codes:['ACT.08','GSR.04']},
 {label:'التعريف الصحيح بالمريض', w:['هويه','تعريف','identification','اسمه','اسم','يعرف','اعرفه','اعرف','مشعارف','اسوره','بند'], p:[/تعريف المريض/,/اسوره/,/id band/,/مش عارف اسمه/,/مش عارف مين/], codes:['GSR.01','ACT.03']},
 {label:'الألم', w:['الم','الام','وجع','بيوجع','توجع','اوجاع','pain','بيتوجع','مضايق'], p:[/تقييم الالم/,/علاج الالم/,/الم شديد/], codes:['ICD.09']},
 {label:'قرح الفراش', w:['قرح','قرحه','ulcer','فراش','تقرحات','تقرح','قرحه فراش'], p:[/pressure ulcer/,/bed sore/,/قرح الفراش/], codes:['ICD.11','GSR.06']},
 {label:'الحريق والدخان', w:['حريق','حرائق','حروق','دخان','اطفاء','اطفائيه','اخلاء','fire','طوارئ حريق'], p:[/خطه الحريق/,/تدريبات الحريق/,/حريق في/,/حريق بالمستشفي/], codes:['EFS.03','EFS.04','GSR.23','GSR.24']},
 {label:'الإبلاغ عن الحوادث والأحداث العارضة', w:['حادث','حادثه','حوادث','ابلاغ','بلاغ','بلاغات','ابلغ','نبلغ','تبليغ','يبلغ','incident','occurrence','report','وقيعه','وشيكه'], p:[/حدث عارض/,/وقائع وشيكه/,/حدث جسيم/,/نظام الابلاغ/,/ابلغ عن/], codes:['QPI.10','QPI.11']},
 {label:'الموافقة المستنيرة', w:['موافقه','consent','موافقات','توقيع'], p:[/موافقه مستنيره/,/رفض العلاج/,/موافقه علي العمليه/], codes:['PCC.08','PCC.09']},
 {label:'الشكاوى والمقترحات', w:['شكوي','شكاوى','مقترحات','complaint','complaints','اشتكي','بيشتكي','مضايق','زعلان'], p:[/شكوي مريض/,/صندوق الشكاوي/], codes:['PCC.16','PCC.15']},
 {label:'الخصوصية والسرية والكرامة', w:['خصوصيه','سريه','كرامه','privacy','اشاعه','سر','سري'], p:[/سرية البيانات/,/خصوصيه المريض/], codes:['PCC.13','IMT.05']},
 {label:'القيود والعزل', w:['قيود','تقييد','قيد','عزل','restraint','مقيد','معزول'], p:[], codes:['CSS.12','IPC.12']},
 {label:'الحقن الآمن والقسطرة الوريدية', w:['حقن','حقنت','حقنه','نحقن','يحقن','حقنو','ابره','ابر','قسطره','كانيولا','injection','iv','كانيولا','محلول'], p:[/حقنه غلط/,/حقنت غلط/], codes:['IPC.08','IPC.10']},
 {label:'الجراحة والتحقق الجراحي', w:['جراحه','جراحي','عمليه','عمليات','surgery','surgical','شق','غيار','خياطه'], p:[/time out/,/timeout/,/وسم موضع/,/عد الشاش/,/قبل الشق/], codes:['SAS.07','SAS.05','SAS.09']},
 {label:'الإنعاش وتدهور الحالة', w:['انعاش','تدهور','arrest','deterioration','اغماء','غيبوبه','توقف'], p:[/توقف القلب/,/كود ازرق/,/تدهور الحاله/,/توقف التنفس/], codes:['CSS.05','GSR.10','ICD.22','GSR.11']},
 {label:'الإنذارات الحرجة', w:['انذار','انذارات','alarm','alarms','صفاره'], p:[], codes:['CSS.02','GSR.08']},
 {label:'الأوامر الشفهية والهاتفية', w:['شفهي','شفهيه','تليفوني','هاتفي','verbal'], p:[/امر شفهي/,/اوامر شفهيه/], codes:['ICD.18','GSR.02']},
 {label:'النتائج الحرجة', w:['حرجه','حرج','critical','تحليل','تحاليل','نتيجه','نتائج','معمل','مختبر'], p:[/نتائج حرجه/,/نتيجه حرجه/,/نتيجه تحليل/], codes:['ICD.19','GSR.03']},
 {label:'نقل الدم ومكوناته', w:['دم','تبرع','transfusion','blood','نزيف','صفائح','بلازما'], p:[/نقل الدم/,/بنك الدم/,/نزيف شديد/], codes:['ICD.21','DAS.25','DAS.30']},
 {label:'التدريب والتهيئة', w:['تدريب','تدريبات','تعليم','تهيئه','تاهيل','training','كورس','دوره'], p:[/تعليم مستمر/,/العاملين الجدد/], codes:['WFM.08','WFM.07']},
 {label:'تقييم أداء العاملين', w:['كفاءه','performance','الاداء','تقييم'], p:[/تقييم الاداء/,/تقييم اداء/,/مراجعه الاقران/], codes:['WFM.09','WFM.13','WFM.14']},
 {label:'السجل الطبي والتوثيق', w:['سجل','سجلات','توثيق','documentation','record','records','ملف','ملفات','ورق','مستندات'], p:[/سجل طبي/,/ملف المريض/,/السجل الطبي/], codes:['IMT.08','IMT.09','IMT.03']},
 {label:'المياه والمرافق', w:['مياه','كهرباء','مرافق','مولد','utilities','water','تكييف','مولدات'], p:[/مياه الغسيل/,/انقطاع التيار/], codes:['EFS.12','EFS.11','GSR.28']},
 {label:'الأجهزة الطبية وصيانتها', w:['جهاز','اجهزه','صيانه','معايره','equipment','معدات','الات'], p:[/اجهزه طبيه/,/جهاز طبي/], codes:['EFS.10','GSR.27']},
 {label:'أمن المستشفى', w:['امن','security','حراسه','شرطه'], p:[], codes:['EFS.09']},
 {label:'الطوارئ والكوارث', w:['طوارئ','كارثه','كوارث','emergency','disaster','ازمه','زلزال'], p:[], codes:['EFS.13','ICD.03']},
 {label:'التغذية', w:['تغذيه','غذاء','nutrition','diet','اكل','وجبات','مطبخ'], p:[], codes:['ICD.13','IPC.20']},
 {label:'حقوق المرضى', w:['حقوق','rights'], p:[/حقوق المرضي/,/حقوق المريض/], codes:['PCC.02','PCC.03']},
 {label:'رضا المرضى', w:['رضا','satisfaction'], p:[], codes:['PCC.15']},
 {label:'الخروج والتحويل', w:['خروج','تحويل','discharge','اتنقل','نقل','يمشي'], p:[/ملخص الخروج/,/خروج ضد/,/عايز يمشي/], codes:['ACT.15','ACT.14']},
 {label:'الاختصارات والرموز', w:['اختصارات','رموز','abbreviation','abbreviations'], p:[], codes:['IMT.04','GSR.29']},
 {label:'الانتحار والسلامة النفسية', w:['انتحار','suicide','ايذاء'], p:[], codes:['CSS.11']},
 {label:'المرض النفسي', w:['نفسي','نفسيه','psychiatric','مكتئب','اكتئاب'], p:[], codes:['CSS.11','PCC.12']},
 {label:'سلامة البيئة والمنشأة', w:['بيئه','سلامه','environment','نظافه عامه'], p:[/سلامه البيئه/,/سلامه المنشأه/], codes:['EFS.02','GSR.26']},
 {label:'المواد الخطرة والنفايات', w:['نفايات','خطره','hazardous','زباله','مخلفات'], p:[], codes:['EFS.06','GSR.25']},
 {label:'الاعتماد والزيارة التقييمية', w:['اعتماد','تقييمي','accreditation','تفتيش','لجنه','لجان','زياره','مراجعه','تقييم'], p:[/زياره تقييميه/,/لجنه الاعتماد/,/تفتيش جهار/], codes:['APC.01','APC.03']},
 {label:'مؤشرات الأداء', w:['مؤشر','مؤشرات','kpi','indicators','احصائيات'], p:[], codes:['QPI.05','QPI.06']},
 {label:'إدارة المخاطر', w:['مخاطر','risk','خطر'], p:[], codes:['QPI.09','QPI.01']},
 {label:'تحسين الجودة', w:['جوده','تحسين','quality','تطوير'], p:[], codes:['QPI.02','QPI.03','QPI.12']},
 {label:'السجلات والنسخ الاحتياطي', w:['نسخ','احتياطي','backup'], p:[], codes:['IMT.12','IMT.06']},
 {label:'الوفاة وما بعدها', w:['توفى','وفاه','مات','متوفي','جثه'], p:[/توفى المريض/,/بعد الوفاه/], codes:['IPC.21','PCC.13']}
];
function tNormWords(q){
 const s=casNorm(q); if(!s)return [];
 return s.split(/[^\u0621-\u064A0-9a-zA-Z]+/).filter(Boolean).map(function(w){
  let x=w.replace(/^(وال|بال|كال|فال|لل)/,''); x=x.replace(/^ال/,''); x=x.replace(/^(و|ف)(?=[\u0621-\u064A]{4,})/,'');
  return {raw:w,stem:x};
 });
}
function topicOf(q){
 try{
  const s=casNorm(q); if(!s)return null;
  const ws=tNormWords(q); if(!ws.length)return null;
  let best=null;
  for(let i=0;i<T_MAP.length;i++){
   const t=T_MAP[i]; let sc=0;
   for(let j=0;j<(t.w||[]).length;j++){
    const st=t.w[j];
    for(let k=0;k<ws.length;k++){
     const raw=ws[k].raw, w=ws[k].stem;
     let hit=(raw===st||w===st);
     if(!hit&&st.length>=4)hit=(w.indexOf(st)===0||raw.indexOf(st)===0);
     if(hit){sc+=1;break;}
    }
   }
   for(let j=0;j<(t.p||[]).length;j++){ if(t.p[j].test(s))sc+=2; }
   if(sc&&(!best||sc>best.sc))best={t:t,sc:sc};
  }
  return best?best.t:null;
 }catch(e){return null;}
}
function topicCodes(t,q){
 try{
  if(!t||!t.codes||!IDX)return [];
  const aud=audience(q);
  const out=[];
  for(let i=0;i<t.codes.length;i++){
   const c=t.codes[i];
   const hits=IDX.filter(function(s){return normc(s.code)===normc(c);});
   if(!hits.length)continue;
   let pick=hits;
   try{
    if(aud&&aud.ids&&aud.ids.length){
     const inAud=hits.filter(function(s){return aud.ids.indexOf(s._man)>=0;});
     const main=inAud.filter(function(s){return !isProv(MANUALS[s._man]);});
     if(main.length)pick=main; else if(inAud.length)pick=inAud;
    }
   }catch(e){}
   out.push({code:pick[0].code,row:pick[0]});
  }
  return out;
 }catch(e){return [];}
}
/* 26 Dec: هل السؤال فعلاً عن المعيار ده؟ لازم كلمة من السؤال (٤ حروف أو أكتر) تكون موجودة في نص/غرض المعيار نفسه */
function topicFits(q,code){
 try{
  const cb=cardByCode(code,q); if(!cb)return false;
  const srcW=tNormWords(String(cb.head||'')+' '+String(cb.intent||''));
  if(!srcW.length)return false;
  const set={};
  for(let i=0;i<srcW.length;i++){ if(srcW[i].stem)set[srcW[i].stem]=1; if(srcW[i].raw)set[srcW[i].raw]=1; }
  const ws=tNormWords(q); if(!ws.length)return false;
  for(let i=0;i<ws.length;i++){
   const w=ws[i].stem||'', raw=ws[i].raw||'';
   if(w.length>=4&&set[w])return true;
   if(raw.length>=4&&set[raw])return true;
  }
  return false;
 }catch(e){return true;}
}
function topicAnswer(q){
 try{
  /* سؤال طويل (سيناريو): خريطة المواضيع بتغلط فيه بثقة — نسيبها للمصنّف/nearList (24 Dec) */
  try{ if(casNorm(q).length>50)return null; }catch(e){}
  /* أسئلة الرعاية الأولية: ترتيب EQR هو الصح مش خريطة أكواد المستشفيات */
  try{ if(audience(q).fac==='phc')return null; }catch(e){}
  const t=topicOf(q); if(!t)return null;
  let cs=topicCodes(t,q); if(!cs.length)return null;
  /* 26 Dec: خريطة المواضيع ما تردش على سؤال مش عن المعيار ده نفسه، والمعيار الأساسي يكون اللي بيخص السؤال فعلًا */
  const _fit=cs.filter(function(x){return topicFits(q,x.code);});
  if(!_fit.length)return null;
  cs=_fit;
  const lines=[];
  for(let i=0;i<cs.length;i++){
   const cb=cardByCode(cs[i].code,q);
   const head=cb?(cb.head||''):String(cs[i].row.text_ar||'').split('|')[0].replace(/\s+/g,' ').trim();
   lines.push((i+1)+') ('+cs[i].code+') '+head.slice(0,190));
  }
  const top=cardByCode(cs[0].code,q);
  let out='الموضوع: '+t.label+'. المعايير اللي تخصه من كتب جهار:\n'+lines.join('\n');
  if(top&&top.text)out+='\n\nنص المعيار ('+cs[0].code+'):\n'+String(top.text).slice(0,700);
  LASTSTD=cs[0].code||LASTSTD;
  return out;
 }catch(e){return null;}
}

/* ===== Botpress brain + راوتر بوتات (24 Dec 2026) =====
   قايمة بوتات: زوّد سطر واحد بس عشان تضيف بوت جديد. الوسيط بيجرب بالترتيب،
   ولو بوت فشل/خلص سقفه/ما ردّش في وقته بينتقل للي بعده، وآخر حل المحلي. */
const BP_BOTS=[
 {id:'66b1bc05-8581-4fc2-940e-7c3e60ad8398', label:'gahar-main'},
 /* {id:'xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx', label:'backup-1'}, */
];
const BP_TTL=1000*60*60*24*7;
const BP_MS_FIRST=15000, BP_MS_NEXT=10000;
function bpLS(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v);return v;}catch(e){return null;}}
function bpCacheGet(q){try{const c=JSON.parse(bpLS('bpCacheV2')||'{}')||{};const x=c[q];if(x&&x.t&&(Date.now()-x.ts)<BP_TTL)return x.t;}catch(e){}return null;}
function bpCacheDel(q){try{const c=JSON.parse(bpLS('bpCacheV2')||'{}')||{};delete c[q];bpLS('bpCacheV2',JSON.stringify(c));}catch(e){}}
function bpCachePut(q,t){try{const c=JSON.parse(bpLS('bpCacheV2')||'{}')||{};c[q]={t:t,ts:Date.now()};const ks=Object.keys(c);if(ks.length>80){ks.sort(function(a,b){return (c[a].ts||0)-(c[b].ts||0)});for(let i=0;i<ks.length-80;i++)delete c[ks[i]];}bpLS('bpCacheV2',JSON.stringify(c));}catch(e){}}
function bpStat(id,ok){try{const s=JSON.parse(bpLS('bpStats')||'{}')||{};const o=s[id]||{ok:0,fail:0};if(ok){o.ok++;o.lastOk=Date.now();}else o.fail++;s[id]=o;bpLS('bpStats',JSON.stringify(s));if(ok)bpLS('bpLastBot',id);}catch(e){}}
function bpUserFor(botId){
 const key='bpUK_'+botId;
 return (async function(){
  let k=bpLS(key); if(k)return k;
  const rk=(window.crypto&&crypto.randomUUID)?crypto.randomUUID():String(Date.now())+Math.random();
  const r=await fetch('https://chat.botpress.cloud/'+botId+'/users',{method:'POST',headers:{'x-user-key':rk,'Content-Type':'application/json'},body:'{}'});
  const j=await r.json();
  if(!j||!j.key)throw new Error('nouser');
  bpLS(key,j.key); if(j.user&&j.user.id)bpLS('bpUID_'+botId,j.user.id);
  return j.key;
 })();
}
function bpConvFor(botId,k){
 const key='bpConv_'+botId;
 return (async function(){
  let c=null; try{c=sessionStorage.getItem(key);}catch(e){}
  if(c)return c;
  const r=await fetch('https://chat.botpress.cloud/'+botId+'/conversations',{method:'POST',headers:{'x-user-key':k,'Content-Type':'application/json'},body:'{}'});
  const j=await r.json();
  if(!j||!j.conversation||!j.conversation.id)throw new Error('noconv');
  try{sessionStorage.setItem(key,j.conversation.id);}catch(e){}
  return j.conversation.id;
 })();
}
/* سياق البوت: لحد ٥ معايير بنصهم الكامل (نص المعيار + المقصود + عناصر القياس) */
function bpCtx(q){
 try{
  const r=aRank(q);
  if(!r||!r.rows||!r.rows.length)return '';
  let n=2, cap=400;
  try{ if(r.rows.length>1){ const a1=r.rows[0].sc||0, b1=r.rows[1].sc||0; if(!b1||(a1/b1)<1.5){ n=5; cap=700; } } }catch(e){}
  const tops=r.rows.slice(0,n);
  const out=[];
  for(let i=0;i<tops.length;i++){
   const st=tops[i].s;
   const parts=[];
   const head=String(st.text_ar||'').replace(/\s+/g,' ').trim();
   if(head)parts.push(head);
   const it=String(st.intent_ar||'').replace(/\s+/g,' ').trim();
   if(it&&it!==head)parts.push('المقصود: '+it);
   const els=(st._els||[]).map(function(e){return String(e.text_ar||'').replace(/\s+/g,' ').trim();}).filter(Boolean);
   if(els.length)parts.push('عناصر القياس: '+els.slice(0,6).join(' • '));
   let body=parts.join('\n');
   if(body.length>cap)body=body.slice(0,cap);
   out.push((i+1)+') ['+manName(st._man)+'] '+(st.code||'')+'\n'+body);
  }
  return out.join('\n\n');
 }catch(e){return '';}
}
try{window.__bpSet=function(a){try{BP_BOTS.length=0;for(var i=0;i<(a||[]).length;i++)BP_BOTS.push(a[i]);return BP_BOTS.length;}catch(e){return -1}};}catch(e){}
/* كاش إجابات المساعد: نفس السؤال ما يستهلكش نداء تاني (24 Dec) */
function askCacheGet(q){try{const m=JSON.parse(localStorage.getItem('askCacheV2')||'{}');const e=m[casNorm(q)];if(e&&e.v)return e.v;return null;}catch(e){return null;}}
function askCachePut(q,v){try{const m=JSON.parse(localStorage.getItem('askCacheV2')||'{}');m[casNorm(q)]={t:Date.now(),v:v};const ks=Object.keys(m);if(ks.length>400)delete m[ks[0]];localStorage.setItem('askCacheV2',JSON.stringify(m));}catch(e){}}
/* نداء بوت واحد: مستخدم -> محادثة -> رسالة -> انتظار الرد (24 Dec) */
async function bpAskOne(botId,q,ms){
 const t0=Date.now();
 const base='https://chat.botpress.cloud/'+botId;
 const key=await bpUserFor(botId);
 const ck='bpConv_'+botId;
 let cid=bpLS(ck);
 if(!cid){
  const rc=await fetch(base+'/conversations',{method:'POST',headers:{'x-user-key':key,'Content-Type':'application/json'},body:'{}'});
  const jc=await rc.json();
  if(!jc||!jc.conversation||!jc.conversation.id)throw new Error('noconv');
  cid=jc.conversation.id; bpLS(ck,cid);
 }
 /* لقطة الرسائل قبل الإرسال: أي رسالة موجودة أصلاً متتحسبش رد (24 Dec) */
 let seen={};
 try{ const rs=await fetch(base+'/conversations/'+cid+'/messages',{headers:{'x-user-key':key}}); const js=await rs.json(); for(const m of ((js&&js.messages)||[]))if(m&&m.id)seen[m.id]=1; }catch(e){}
 const rm=await fetch(base+'/messages',{method:'POST',headers:{'x-user-key':key,'Content-Type':'application/json'},body:JSON.stringify({conversationId:cid,payload:{type:'text',text:String(q)}})});
 if(!rm.ok)throw new Error('send'+rm.status);
 while(Date.now()-t0<ms){
  await new Promise(z=>setTimeout(z,700));
  const rg=await fetch(base+'/conversations/'+cid+'/messages',{headers:{'x-user-key':key}});
  if(!rg.ok)continue;
  const jg=await rg.json();
  const arr=(jg&&jg.messages)||[];
  for(let i=arr.length-1;i>=0;i--){
   const m=arr[i]; const pl=m&&m.payload;
   if(!pl||pl.type!=='text'||!pl.text)continue;
   if(m.direction==='outgoing')continue;
   if(m.id&&seen[m.id])continue;
   /* الرد الجديد بس: أي رسالة أقدم من لحظة الإرسال تتجاهل (24 Dec) */
   try{ const ct=m.createdAt?new Date(m.createdAt).getTime():0; if(ct&&ct<t0-1000)continue; }catch(e){}
   const txt=String(pl.text);
   if(!txt.trim()||txt.trim()===String(q).trim())continue;
   /* متكررش رد اتبعت قبل كده لسؤال تاني (رد متأخر) */
   try{ const prev=JSON.parse(bpLS('bpPrevAns')||'[]'); if(prev.indexOf(txt)>=0)continue; prev.push(txt); while(prev.length>8)prev.shift(); bpLS('bpPrevAns',JSON.stringify(prev)); }catch(e){}
   return txt;
  }
 }
 return null;
}
/* الموديل من Apps Script: بديل بوت بريس لما يفشل (24 Dec) */
async function askAppsModel(q,maxMs){
 try{
  const tok=(JSON.parse(sessionStorage.getItem('sb-xqmkrqonnjvspljbupbs-auth-token')||localStorage.getItem('sb-xqmkrqonnjvspljbupbs-auth-token')||'{}')||{}).access_token;
  let ctx=[]; try{ ctx=q?askCtx(q):[]; }catch(e){}
  let a=null; try{ a=audience(q); }catch(e){}
  const ac=new AbortController(); const ato=setTimeout(()=>{try{ac.abort()}catch(e){}},Math.max(2000,Math.min(8000,maxMs||8000)));
  const _mt=Date.now();
  let j=null;
  try{
   const r=await fetch(ASK_URL,{method:'POST',headers:{'Content-Type':'text/plain'},signal:ac.signal,body:JSON.stringify({action:'ask',token:tok,q:q,ctx:ctx,file:null,aud:a?a.fac:'',prov:a?a.prov:false,books:a?a.ids.map(manName):[]})});
   j=await r.json();
  }catch(e){ window.__lastModelReason=(e&&e.name==='AbortError')?'timeout':'fail'; }
  finally{clearTimeout(ato); tmark('apps',Date.now()-_mt);}
  if(!j||!j.ok||!j.answer||!String(j.answer).trim()){ window.__lastModelReason=window.__lastModelReason||'fail'; return null; }
  try{ window.__lastModelSrc=String(j.source||''); }catch(e){}
  const ans=String(j.answer);
  const clean=sanitizeCodes(ans);
  if(!clean||!clean.trim()){ window.__lastModelReason='sanitize'; return null; }
  if(!relOK(q,clean)){ window.__lastModelReason='rel'; return null; }
  window.__lastModelReason='ok';
  return clean;
 }catch(e){ window.__lastModelReason='fail'; return null; }
}
/* بحث على النت: يتفعل أول ما action=search يبقى موجود في الـendpoint (24 Dec) */
async function askWebSearch(q,maxMs){
 try{
  const tok=(JSON.parse(sessionStorage.getItem('sb-xqmkrqonnjvspljbupbs-auth-token')||localStorage.getItem('sb-xqmkrqonnjvspljbupbs-auth-token')||'{}')||{}).access_token;
  const ac=new AbortController(); const ato=setTimeout(()=>{try{ac.abort()}catch(e){}},8000);
  const _mt=Date.now();
  let j=null;
  try{
   const r=await fetch(ASK_URL,{method:'POST',headers:{'Content-Type':'text/plain'},signal:ac.signal,body:JSON.stringify({action:'search',token:tok,q:q})});
   j=await r.json();
  }finally{clearTimeout(ato); tmark('search',Date.now()-_mt);}
  if(!j||!j.ok)return null;
  let arr=j.results||j.items||j.data||null;
  if(!Array.isArray(arr)||!arr.length)return null;
  const lines=[];
  for(let i=0;i<Math.min(arr.length,4);i++){
   const it=arr[i]||{};
   const t=String(it.title||it.name||'').slice(0,120);
   const u=String(it.url||it.link||'').slice(0,200);
   const sn=String(it.snippet||it.text||it.content||it.description||'').slice(0,400);
   if(sn||t)lines.push((i+1)+') '+t+(u?' — '+u:'')+(sn?'\n'+sn:''));
  }
  if(!lines.length)return null;
  const WEB_INSTR='انت مساعد جهار. جاوب سؤال المستخدم من نتايج البحث اللي تحت بس (مش من كتب جهار). ممنوع تقول «مش موجود في المقاطع» أو «مش موجود في الكتب». اكتب إجابة عملية مختصرة، واذكر اسم المصدر أو رابطه في آخر سطر. لو النتايج مش كفاية قول إنك محتاج تفاصيل أكتر.';
  const ctxText='نتايج بحث من الإنترنت:\n'+lines.join('\n\n');
  let ans=await askAppsModelWithCtx(q,[WEB_INSTR,ctxText]);
  if(!ans)return null;
  try{
   const parts=String(ans).split(/(?<=[.!؟])\s+|\n+/);
   const keep=[]; let prev='';
   for(const pt of parts){ const t=pt.trim(); if(!t)continue; if(t===prev)continue; keep.push(t); prev=t; }
   ans=keep.join(' ');
   if(ans.length>700)ans=ans.slice(0,700)+'…';
  }catch(e){}
  const urls=[];
  for(let i=0;i<Math.min(arr.length,4);i++){ const it=arr[i]||{}; const u=String(it.url||it.link||''); if(u)urls.push(u); }
  return ans+(urls.length?('\n\nالمصادر:\n'+urls.join('\n')):'');
 }catch(e){ return null; }
}
/* نداء الموديل بسياق جاهز (لبحث النت) */
async function askAppsModelWithCtx(q,ctxParts){
 try{
  const tok=(JSON.parse(sessionStorage.getItem('sb-xqmkrqonnjvspljbupbs-auth-token')||localStorage.getItem('sb-xqmkrqonnjvspljbupbs-auth-token')||'{}')||{}).access_token;
  const ac=new AbortController(); const ato=setTimeout(()=>{try{ac.abort()}catch(e){}},8000);
  const _mt=Date.now();
  let j=null;
  try{
   const r=await fetch(ASK_URL,{method:'POST',headers:{'Content-Type':'text/plain'},signal:ac.signal,body:JSON.stringify({action:'ask',token:tok,q:q,ctx:ctxParts,file:null,aud:'',prov:false,books:[],web:true})});
   j=await r.json();
  }finally{clearTimeout(ato); tmark('webmodel',Date.now()-_mt);}
  if(!j||!j.ok||!j.answer||!String(j.answer).trim())return null;
  return String(j.answer);
 }catch(e){ return null; }
}
/* 26 Dec: الدالتين دول اتحذفوا في نسخة سابقة والكود لسه بيناديهم — رجعناهم (كانوا سبب فشل مسار الموديل) */
function tmark(p,ms){try{window.__askT=window.__askT||[];window.__askT.push({p:p,ms:Math.round(ms)});if(window.__askT.length>200)window.__askT.shift();}catch(e){}}
/* ممنوع أكواد معايير مش موجودة في الكتب (24 Dec) */
function sanitizeCodes(txt){
 try{
  return String(txt).replace(/\b([A-Z]{2,4})\.(\d{1,2})\b/g,function(m,c,n){
   try{ if(cardByCode(c+'.'+n,null))return m; }catch(e){}
   return '';
  }).replace(/[\s]{2,}/g,' ').replace(/\(\s*\)/g,'').replace(/\s+([،.:])/g,'$1').trim();
 }catch(e){ return String(txt); }
}
/* 26 Dec: أي إجابة مش من نص المعيار — نشيل منها أي كود معيار خالص، وأي آثار برومبت زي <...> */
function stripCodes(t,keep){
 try{
  var s=String(t||'');
  var K=keep||{};
  function ok(c){ try{ return !!K[String(c||'').toUpperCase().replace(/\s/g,'')]; }catch(e){ return false; } }
  s=s.replace(/<\s*([^<>\n]{1,240})\s*>/g,'$1');
  s=s.replace(/\[\s*([A-Z]{2,4})\s?\.\s?(\d{1,2})\s*\]/g,function(m,c,n){ return ok(c+'.'+n)?m:''; });
  s=s.replace(/\(\s*([A-Z]{2,4})\s?\.\s?(\d{1,2})\s*\)/g,function(m,c,n){ return ok(c+'.'+n)?m:''; });
  s=s.replace(/\s*[—–-]\s*([A-Z]{2,4})\s?\.\s?(\d{1,2})\s*$/g,function(m,c,n){ return ok(c+'.'+n)?m:''; });
  s=s.replace(/[\s]{2,}/g,' ').replace(/\s+([،.:])/g,'$1').replace(/[\s—–\-·]+$/,'').trim();
  return s;
 }catch(e){ return String(t||''); }
}
function relOK(q,txt){
 try{
  const t=String(txt||'').trim();
  if(!t)return false;
  if(t.length>=60)return true;
  const na=casNorm(t);
  const nq=casNorm(q);
  const toks=nq.split(' ').filter(function(w){return w.length>3;});
  for(const w of toks){ if(na.indexOf(w)>=0)return true; }
  try{
   const r=aRank(q);
   const st=(r&&r.rows&&r.rows[0]&&r.rows[0].s)||null;
   if(st){
    const src=casNorm(String(st.text_ar||'')+' '+String(st.intent_ar||''));
    for(const w of toks){ if(w.length>4&&src.indexOf(w)>=0&&na.indexOf(w)>=0)return true; }
   }
  }catch(e){}
  return t.length>=25;
 }catch(e){ return true; }
}
async function bpAsk(q,budget){
 const hit=bpCacheGet(q); if(hit){ if(relOK(q,hit))return {text:hit,cached:true,bot:'cache'}; else { try{bpCacheDel(q);}catch(e){} } }
 const dl=Math.max(Math.min(window.__askDeadline||0, Date.now()+((budget||20000)))||(Date.now()+20000), Date.now()+9000);
 /* ١) الموديل (Apps Script) الأول (24 Dec) */
 try{
  if(Date.now()<dl-1500){
   const _m=await askAppsModel(q,Math.min(8000,dl-Date.now()-1500));
   if(_m&&_m.trim()){
    const _c=sanitizeCodes(_m);
    if(_c&&_c.trim()){
     /* 27 Dec: ممنوع الويب لأسئلة الشغل — قاعدة فادي: الكتب الأول، والويب مش بديل */
     bpCachePut(q,_c); return {text:_c,bot:'apps'};
    }
   }
  }
 }catch(e){}
 /* ٢) بوت بريس — قاطع ٣٠ دقيقة بعد ٣ فشل ورا بعض */
 if(Date.now()>dl-2500)return null;
 try{ const sk=+(bpLS('bpSkipUntil')||0); if(Date.now()<sk)return null; }catch(e){}
 for(let i=0;i<BP_BOTS.length;i++){
  const b=BP_BOTS[i];
  for(let att=0;att<2;att++){
   const left=dl-Date.now();
   if(left<2500)break;
   const want=(att?BP_MS_NEXT:((i===0)?BP_MS_FIRST:BP_MS_NEXT));
   const ms=Math.min(want,left-500);
   let t=null; const _bt=Date.now();
   try{ t=await bpAskOne(b.id,q,ms); }catch(e){ t=null; }
   tmark('bot',Date.now()-_bt);
   if(t&&String(t).trim()){
    const _c2=sanitizeCodes(t);
    if(_c2&&_c2.trim()){ bpStat(b.id,true); bpCachePut(q,_c2); try{bpLS('bpFailStreak','0');}catch(e){} return {text:_c2,bot:b.label||b.id}; }
   }
   if(att===0)await new Promise(z=>setTimeout(z,1000));
  }
  bpStat(b.id,false);
 }
 try{ const n=+(bpLS('bpFailStreak')||0)+1; bpLS('bpFailStreak',String(n)); if(n>=3)bpLS('bpSkipUntil',String(Date.now()+1800000)); }catch(e){}
 /* ٣) بحث النت: يتفعل تلقائيًا لو الـendpoint بقى بيدعم action=search (24 Dec) */
 /* 27 Dec: مسار الويب مقفول — أسئلة الشغل بتتجاوب من الكتب بس */
 return null;
}
/* ===== LOCAL ANSWER ENGINE v1 (Dec 22, 2026) =====
   يجاوب سؤال الاختيار من متعدد و«نعم/لا» من نص المعيار المختار نفسه
   (نص المعيار + المقصود من المعيار + عناصر القياس)، من غير أي موديل.
   الموديل بيتسأل بس لما الثقة المحلية قليلة. الشكل الظاهر ما اتغيرش:
   «نص الإجابة — (كود المعيار)». */
const L_SYN={
 'ذوي':['اسر','اهل'],'اسر':['ذوي'],'اهل':['اسر'],
 'عامل':['موظف'],'موظف':['عامل'],'عاملين':['موظفين'],'موظفين':['عاملين'],'عاملون':['موظفين'],'موظفون':['عاملين'],
 'كفاء':['اكفاء','كفء'],'اكفاء':['كفاء','كفء'],'كفء':['اكفاء'],
 'مريض':['مرضي'],'رضا':['رضاء'],'توقف':['تعطل','انقطاع'],'تعطل':['توقف'],'انقطاع':['توقف'],
 'عربه':['عربات'],'عربات':['عربه'],'دواء':['ادويه'],'ادويه':['دواء'],
 'غذاء':['اغذيه'],'اغذيه':['غذاء'],'اكلينيكي':['سريري'],'سريري':['اكلينيكي'],
 'مستلزم':['مستلزمات'],'انتحار':['انتحاري'],'تخدير':['تخديري'],'تخديري':['تخدير'],
 'تقييد':['تقيد'],'تقيد':['تقييد'],'سنه':['سنوي'],'سنوي':['سنه'],
 'الات':['معدات','اجهزه'],'ادوات':['معدات','اجهزه'],'معدات':['الات','ادوات','اجهزه'],'اجهزه':['معدات','الات'],
 'اختيار':['تختار','يختار'],'تختار':['اختيار'],'يختار':['اختيار'],
 'تعامل':['معالجه'],'معالجه':['تعامل'],'طريقه':['اسلوب'],'اسلوب':['طريقه'],
 'تهيئه':['تاهيل','توجيه'],'تاهيل':['تهيئه','توجيه'],'توجيه':['تهيئه','تاهيل']
};
let L_RANK='cov',L_RK_K=0.25;
const L_QSTOP=new Set(('ما ماذا متي متي اين كيف لماذا هل كم كام ايضا كذلك حيث بحيث الذي التي الذين اللي اي ايه ايهما كل بعض عند لدي وفق وفقا بحسب علي في من الي عن مع او ثم لكن بل قد كان كانت يكون تكون هذا هذه ذلك تلك هو هي هم ان انه يتم تم لا لم لن ليس غير سوف جدا فقط اكثر اقل يجب لازم ضروري برنامج سياسه اجراء اجراءات معيار معايير متطلبات التاليه التالي الاتيه مما سبق ورد ذكر تقدم ليس شي شيء').split(' ').map(normAr));
function lConceptOf(w){
 const st=aStem(w);
 if(!st||st.length<2||L_QSTOP.has(st)||L_QSTOP.has(w)) return null;
 if(/^[0-9]+$/.test(st)) return null;
 return st;
}
function lConcepts(text){
 const ws=normAr(text).split(' ').filter(Boolean);
 const out=[],seen={};
 for(const w of ws){
  const st=lConceptOf(w);
  if(!st||seen[st]) continue;
  const forms=[st],sy=L_SYN[st]||[];
  for(const x of sy){const k=aStem(normAr(x)); if(k&&forms.indexOf(k)<0) forms.push(k);}
  seen[st]=1; for(const f of forms) seen[f]=1;
  out.push({k:st,forms:forms,w:aIdf(st)});
 }
 return out;
}
function lPhrases(text){
 const ws=normAr(text).split(' ').map(aStem).filter(x=>x&&x.length>=2);
 const out=[];
 for(let n=3;n>=2;n--) for(let i=0;i+n<=ws.length;i++) out.push(ws.slice(i,i+n).join(' '));
 return out;
}
function lClauseSet(c){
 if(!c._set){const s=new Set(String(c.s2||'').split(' ').filter(Boolean));c._set=s;c._ws=' '+String(c.s2||'')+' ';}
 return c;
}
function lHas(set,tok){
 if(set.has(tok)) return true;
 if(tok.length>=4&&tok.charAt(0)==='ا'&&set.has(tok.slice(1))) return true;
 if(tok.length>=5){
  for(const w of set){ if(w.length>=5&&(w.indexOf(tok)===0||tok.indexOf(w)===0)) return true; }
 }
 return false;
}
function lScoreText(text,cls,bonus){
 const cs=lConcepts(text), phs=lPhrases(text);
 let best=null;
 for(const c of cls){
  const cc=lClauseSet(c), set=cc._set, ws=cc._ws;
  let hit=0,tot=0;
  for(const con of cs){
   tot+=con.w;
   for(const f of con.forms){ if(lHas(set,f)){hit+=con.w;break;} }
  }
  let ph=0;
  for(const p of phs){ if(ws.indexOf(' '+p+' ')!==-1){ph++; if(ph>=2)break;} }
  const cov=tot?hit/tot:0;
  const v=cov+0.09*ph+(bonus?bonus(c):0);
  if(!best||v>best.v) best={cov:cov,abs:hit,ph:ph,v:v,n:cs.length,cl:c};
 }
 return best||{cov:0,abs:0,ph:0,v:0,n:cs.length,cl:null};
}
/* ---------- قراءة السؤال ---------- */
function lChain(text,order,re){
 const out=[];let m;re.lastIndex=0;
 while((m=re.exec(text))){
  const k=String(m[1]).toLowerCase().replace(/[ـ]/g,'');
  const idx=order.indexOf(k);
  if(idx>=0) out.push({idx:idx,key:k,start:m.index,end:re.lastIndex});
  if(re.lastIndex===m.index) re.lastIndex++;
 }
 let best=[];
 for(let i=0;i<out.length;i++){
  if(out[i].idx!==0) continue;
  const ch=[out[i]];
  for(let j=i+1;j<out.length;j++){
   if(out[j].idx===ch[ch.length-1].idx+1&&out[j].start>=ch[ch.length-1].end) ch.push(out[j]);
  }
  if(ch.length>best.length) best=ch;
 }
 return best.length>=2?best:[];
}
function lParseQ(q){
 const raw=String(q||'').replace(/\s+/g,' ').trim();
 const rawL=String(q||'').replace(/\r/g,'').replace(/[ \t]+/g,' ').trim();
 const res={raw:raw,kind:'mc',stem:raw,opts:[],neg:false};
 if(/نعم\s*[\/\u060c]?\s*لا|نعم\s*او\s*لا/.test(raw)){
  res.kind='yn';
  res.stem=raw.replace(/[:：]?\s*نعم\s*[\/\u060c]?\s*لا\s*$/,'').replace(/نعم\s*[\/\u060c]?\s*لا/,'').trim();
  res.opts=[{key:'نعم',t:'نعم'},{key:'لا',t:'لا'}];
  return res;
 }
 let ch=lChain(raw,['a','b','c','d','e'],/(?:^|[\s،:؛(])([a-e])(?:\s*[)\].\-–:]|\s)\s*/gi);
 if(!ch.length) ch=lChain(raw,['أ','ا','ب','ج','د','ه','و','ز'],/(?:^|[\s،:؛(])([أ-ي])\s*[)\].\-–]\s*/g);
 if(ch.length>=2){
  res.stem=raw.slice(0,ch[0].start).replace(/[:：\-–]\s*$/,'').trim();
  res.opts=ch.map(function(mk,i){
   const t=raw.slice(mk.end,i+1<ch.length?ch[i+1].start:raw.length).replace(/[،؛]\s*$/,'').trim();
   return {key:mk.key,t:t};
  }).filter(function(o){return o.t;});
 }else{
  /* اختيارات على أسطر: ١) 2) أ) a) — أو أسطر عريانة بعد متن منتهي بنقطتين */
  const ln=rawL.split(/\n+/).map(function(l){return l.trim();}).filter(Boolean);
  if(!res.opts.length&&ln.length>=3){
   const mk=ln.map(function(l){return l.match(/^[\(\[]?\s*([0-9٠-٩]{1,3}|[أ-يa-e])\s*[\)\].\-–]\s*(.+)$/);});
   const nMark=mk.filter(Boolean).length;
   if(nMark>=2){
    const fi=mk.findIndex(Boolean);
    res.stem=ln.slice(0,fi).join(' ').trim();
    res.opts=mk.filter(Boolean).map(function(m){return {key:m[1],t:m[2].trim()};}).filter(function(o){return o.t;});
   }else if(ln.length>=4&&/[:：]\s*$/.test(ln[0])){
    res.stem=ln[0].replace(/[:：]\s*$/,'').trim();
    res.opts=ln.slice(1).map(function(t,i){return {key:String(i+1),t:t};}).filter(function(o){return o.t;});
   }
  }
  if(!res.opts.length){
   const bl=rawL.split(/\n\s*\n/).map(function(b){return b.trim();}).filter(Boolean);
   if(bl.length>=2){
    const cand=bl[1].split(/\n+/).map(function(l){return l.trim();}).filter(Boolean);
    let list=cand;
    if(list.length<2) list=bl[1].split(/\s*[\/•]\s*/).map(function(x){return x.trim();}).filter(Boolean);
    if(list.length>=2){res.stem=bl[0].replace(/[:：]\s*$/,'').trim();res.opts=list.map(function(t,i){return {key:String(i+1),t:t};});}
   }
  }
  if(res.opts.length>=2) return res;
  const parts=raw.split(/\s*\/\s*/).map(function(x){return x.trim();}).filter(Boolean);
  if(parts.length>=3){
   const f=parts[0],ci=Math.max(f.lastIndexOf(':'),f.lastIndexOf('：'));
   let first=f;
   if(ci>0){res.stem=f.slice(0,ci).replace(/[:：\-–]\s*$/,'').trim();first=f.slice(ci+1).trim();}
   res.opts=[{key:'1',t:first}].concat(parts.slice(1).map(function(t,i){return {key:String(i+2),t:t};}));
  }
 }
 if(!res.opts.length){
  const isQ=/[؟?]/.test(raw)||/(^|\s)(ايه|إيه|ايوه|ما|ماذا|كيف|لماذا|هل|امتي|متي|فين|أين|كام|كم)\s/.test(raw);
  if(!isQ){res.kind='yn';res.stmt=1;res.opts=[{key:'نعم',t:'نعم'},{key:'لا',t:'لا'}];res.stem=raw;}
 }
 if(res.opts.length===2){
  const o0=normAr(res.opts[0].t).replace(/[^\u0621-\u064A]/g,''),o1=normAr(res.opts[1].t).replace(/[^\u0621-\u064A]/g,'');
  if((o0==='نعم'&&o1==='لا')||(o0==='لا'&&o1==='نعم')){
   res.kind='yn';res.opts=[{key:'نعم',t:'نعم'},{key:'لا',t:'لا'}];
  }
 }
 return res;
}

/* لو المعيار فيه أكتر من قائمة «… ما يلي:» (زي برنامج التأهيل العام/القسم/الوظيفة)،
   نختار القائمة اللي عنوانها بيشبه نص السؤال، وبنود الخيارات بتتقيّم جواها */
function lSegments(std){
 const it=String(std&&std.intent_ar||'');
 if(!it) return null;
 const parts=it.split(/ما\s*يلي\s*:?/);
 if(parts.length<3) return null;
 const segs=[];
 for(let i=0;i<parts.length-1;i++){
  const head=parts[i].slice(-200), body=parts[i+1];
  if(!body||body.length<20) continue;
  const c={t:body,n:normAr(body)};
  c.s2=c.n.split(' ').map(aStem).join(' ');
  const h={t:head,n:normAr(head)};
  h.s2=h.n.split(' ').map(aStem).join(' ');
  segs.push({head:h,cl:c});
 }
 return segs.length>=2?segs:null;
}
/* ---------- كتل المعيار: عنوان + بنوده (أ) ب) ج) …) ---------- */
function lBlocks(cls){
 const out=[]; let hdr=null;
 for(const c of cls){
  const t=String(c.t||'').trim();
  if(/^([أ-ي]|[0-9٠-٩]+)\s*[\)\.\-–]/.test(t)) out.push(hdr||c);
  else {hdr=c; out.push(c);}
 }
 return out;
}

/* ---------- مصنّف محلي متعلَّم من بنك الأسئلة (TF-IDF + انحدار لوجستي) ---------- */
let CLF=null,L_CLF_W=1.0,CLF_P=null,L_CLF_T=0.45;
function lClfSet(m){CLF=m||null;if(m&&m.kind==='svc'){L_CLF_W=0.5;L_CLF_T=0.2;}}
function lClfLoad(){
 if(CLF) return Promise.resolve();
 if(!CLF_P) CLF_P=fetch('bank_model.json',{cache:'force-cache'}).then(function(r){return r.json();}).then(function(j){lClfSet(j);}).catch(function(){CLF_P=null;});
 return CLF_P;
}
function lClfNorm(t){
 let x=String(t||'').replace(/[\u064B-\u0652\u0640]/g,'');
 x=x.replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/ؤ/g,'و').replace(/ئ/g,'ي');
 x=x.replace(/[^\u0600-\u06FFa-zA-Z0-9]+/g,' ');
 return x.replace(/\s+/g,' ').trim().toLowerCase();
}
function lClfScore(opt,qt){
 if(!CLF) return 0;
 const ws=lClfNorm(opt+' '+qt).split(' ').filter(Boolean);
 const tf={};
 for(let i=0;i<ws.length;i++){
  tf[ws[i]]=(tf[ws[i]]||0)+1;
  if(i+1<ws.length){const g=ws[i]+' '+ws[i+1];tf[g]=(tf[g]||0)+1;}
 }
 for(let i=0;i<ws.length;i++){
  const w=ws[i]; if(w.length<2) continue;
  const p=' '+w+' ';
  for(let n=3;n<=5;n++){
   for(let j=0;j+n<=p.length;j++){const g=p.slice(j,j+n);tf[g]=(tf[g]||0)+1;}
  }
 }
 let nrm=0; const parts=[];
 for(const g in tf){
  const e=CLF.W?CLF.W[g]:null; if(!e) continue;
  const wv=(1+Math.log(tf[g]))*e[0];
  parts.push([wv,e[1]]); nrm+=wv*wv;
 }
 nrm=Math.sqrt(nrm)||1;
 let sc=CLF.bias;
 for(let i=0;i<parts.length;i++) sc+=(parts[i][0]/nrm)*parts[i][1];
 return sc;
}
/* ---------- الاختيار ---------- */
const L_ALLRE=/^(كل|جميع|كلا|جميع)\s*(ما\s*)?(سبق|ورد|ذكر|تقدم)/;
const L_NONERE=/^(ليس|لا|لاشي|ولا)\s*(شي|شئ)?\s*(ما\s*)?(سبق|ورد|ذكر)|^لا\s*شي/;
let ANCHOR_ON=false;
/* اختيارات «مفيش حاجة/إلغاء/إتلاف/الصمت» شكلها إجابة امتحان غلط دايمًا تقريبًا */
const L_ABSRE=/^(لا\s*(شي|شئ|حاجه|حاجة|حق)|الصمت|السكوت|اتلاف|إتلاف|الغاء|إلغاء|اعفاء|إعفاء|اهمال|إهمال|تجاهل|لا\s*احد|لا\s*أحد|بلا\s|دون\s|ألا\s|الا\s|لا\s*يعرف|لا\s*يسأل|لا\s*يجب)/;
const L_ABS2=/^(لا\s*(شي|شئ|حاجه|حاجة)|الصمت|السكوت|اتلاف|إتلاف)/;
let L_ABS_W=0.55, L_ABS2_W=1.5, L_NONE_T=0.15;
function lAbsPen(t){const n=normAr(t);return L_ABS2.test(n)?L_ABS2_W:(L_ABSRE.test(n)?L_ABS_W:0);}
function localAnswer(q,std){
 try{
  const P=lParseQ(q);
  if(!P.opts||P.opts.length<2) return null;
  const cls=(std&&(std._cl||aClauses(std)))||[];
  if(!cls.length) return null;
  let bonus=null;
  try{
   const blk=lBlocks(cls), hcov=new Map();
   const stem=P.kind==='yn'?P.stem:(P.stem||q);
   for(let i=0;i<cls.length;i++){
    const h=blk[i]; if(!h) continue;
    if(!hcov.has(h)) hcov.set(h,lScoreText(stem,[h]).cov);
   }
   bonus=function(c){const i=cls.indexOf(c);const h=i>=0?blk[i]:null;return h&&hcov.has(h)?0.45*hcov.get(h):0;};
  }catch(e){bonus=null;}
  /* اختيار القائمة الصح لو المعيار فيه قوائم متعددة */
  let segPick=null;
  try{
   const segs=lSegments(std);
   if(segs&&segs.length>=2){
    let bestS=null;
    for(const sg of segs){const sc0=lScoreText(P.stem,[sg.head]);if(!bestS||sc0.cov>bestS.cov)bestS={cov:sc0.cov,sg:sg};}
    if(bestS&&bestS.cov>0) segPick=bestS.sg;
   }
  }catch(e){segPick=null;}
  const sc=P.opts.map(function(o){
   const base=lScoreText(o.t,cls,bonus);
   if(CLF&&P.kind!=='yn'&&!ANCHOR_ON){try{base.clf=lClfScore(o.t,P.stem||q);}catch(e){base.clf=0;}}else{base.clf=0;}
   if(segPick){const inSeg=lScoreText(o.t,[segPick.cl]);base.seg=inSeg.cov;base.v+=0.35*inSeg.cov;}
   return base;
  });
  const neg=/(لا\s*تشمل|لا\s*يشمل|لا\s*يتضمن|ماعدا|ما\s*عدا|باستثناء|غير\s*مشمول|لا\s*يدخل|لا\s*يعتبر)/.test(P.stem);
  if(P.kind==='yn'){
   const s=lScoreText(P.stem,cls); let cov=s.cov;
   const stmtNeg0=/(ليس|لا\s*يجب|غير\s*مطلوب|غير\s*ضروري|لا\s*يشمل|ممنوع|لا\s*يتم|لا\s*يوجد|لا\s*تحتاج|لا\s*يحتاج|بدون|لا\s*يلزم)/.test(P.stem);
   if(!stmtNeg0&&std){
    try{
     const full={t:[String(std.text_ar||''),String(std.intent_ar||'')].concat((std._els||[]).map(function(e){return String(e&&e.text_ar||'');})).join(' ')};
     full.n=normAr(full.t); full.s2=full.n.split(' ').map(aStem).join(' ');
     const cf=lScoreText(P.stem,[full]).cov;
     if(cf>cov) cov=cf;
    }catch(e){}
   }
   const only=/فقط/.test(P.stem), clauseOnly=cls.some(function(c){return /فقط/.test(String(c.t||''));});
   const stmtNeg=/(ليس|لا\s*يجب|غير\s*مطلوب|غير\s*ضروري|لا\s*يشمل|ممنوع|لا\s*يتم|لا\s*يوجد|لا\s*تحتاج|لا\s*يحتاج|بدون|لا\s*يلزم)/.test(P.stem);
   let ans=null,conf=0,why='';
   if(only&&!clauseOnly){ans='لا';conf=0.55+0.45*cov;why='فقط';}
   else if(stmtNeg){ans=cov>=0.45?'لا':'نعم';conf=(cov>=0.45||cov<=0.35)?0.5:0;why='نفي';}
   else if(cov>=(P.stmt?0.30:0.55)){ans='نعم';conf=0.45+(cov-(P.stmt?0.30:0.55));why='مطابقة';}
   else if(cov<=0.45){ans='لا';conf=0.45+(0.45-cov);why='مطابقة ضعيفة';}
   else{ans=null;conf=0;why='حدود';}
   return {kind:'yn',ans:ans,cov:cov,conf:conf,why:why,code:std.code,ph:s.ph};
  }
  const idxs=[],special={all:-1,none:-1,both:-1};
  P.opts.forEach(function(o,i){
   const t=normAr(o.t);
   if(L_ALLRE.test(t)) special.all=i;
   else if(L_NONERE.test(t)) special.none=i;
   else if(/^[a-e]\s*(&|و|and|,)\s*[a-e]$/i.test(String(o.t).trim())) special.both=i;
   else idxs.push(i);
  });
  if(!idxs.length) return null;
  if(neg){
   const srt=idxs.slice().sort(function(a,b){return sc[a].cov-sc[b].cov;});
   const top=srt[0],sec=srt[1];
   const gap=sec!==undefined?sc[sec].cov-sc[top].cov:1;
   return {kind:'mc',idx:top,ans:P.opts[top].t,cov:sc[top].cov,gap:gap,conf:0.3+gap*1.6,why:'أقل تطابقًا (سؤال منفي)',code:std.code,
    dbg:sc.map(function(s,i){return {k:P.opts[i].key,cov:+s.cov.toFixed(2),ph:s.ph};})};
  }
  if(special.all>=0){
   const covs=idxs.map(function(i){return sc[i].cov;});
   const mn=Math.min.apply(null,covs),mean=covs.reduce(function(a,b){return a+b;},0)/covs.length;
   if(mn>=0.5&&mean>=0.62) return {kind:'mc',idx:special.all,ans:P.opts[special.all].t,cov:mn,gap:mn,conf:0.3+mn,why:'كل ما سبق',code:std.code};
  }
  if(special.none>=0&&!lAbsPen(P.opts[special.none].t)){
   const mx=Math.max.apply(null,idxs.map(function(i){return sc[i].cov;}));
   if(mx<L_NONE_T) return {kind:'mc',idx:special.none,ans:P.opts[special.none].t,cov:mx,gap:L_NONE_T-mx,conf:0.4+L_NONE_T-mx,why:'ليس ما سبق',code:std.code};
  }
  if(special.both>=0){
   const refs=(String(P.opts[special.both].t).match(/[a-eA-E]/g)||[]).map(function(x){return x.toLowerCase();});
   const ridx=refs.map(function(k){return P.opts.findIndex(function(o){return String(o.key).toLowerCase()===k;});}).filter(function(i){return i>=0&&idxs.indexOf(i)>=0;});
   if(ridx.length===2){
    const mxr=Math.max.apply(null,ridx.map(function(i){return sc[i].cov;}));
    const mnr=Math.min.apply(null,ridx.map(function(i){return sc[i].cov;}));
    const others=idxs.filter(function(i){return ridx.indexOf(i)<0;});
    const mxo=others.length?Math.max.apply(null,others.map(function(i){return sc[i].cov;})):0;
    if(mxr>=0.5&&mnr>=0.08&&mxr>=mxo-0.02) return {kind:'mc',idx:special.both,ans:P.opts[special.both].t,cov:mxr,gap:0.1,conf:0.5,why:'A و B',code:std.code};
   }
  }
  if(CLF&&P.kind!=='yn'&&!ANCHOR_ON){
   try{
    const adj=function(i){return (sc[i].clf||0)-lAbsPen(P.opts[i].t);};
    const cs=idxs.map(adj).slice().sort(function(a,b){return b-a;});
    if(cs.length&&(cs[0]-(cs[1]!==undefined?cs[1]:0))>=L_CLF_T){
     let bi=idxs[0]; for(const i of idxs) if(adj(i)>adj(bi)) bi=i;
     return {kind:'mc',idx:bi,ans:P.opts[bi].t,cov:sc[bi].cov,gap:cs[0]-cs[1],conf:0.75,why:'مصنّف محلي (فرق واضح)',code:std.code};
    }
   }catch(e){}
  }
  let mxAbs=0; for(const i of idxs) if(sc[i].abs>mxAbs) mxAbs=sc[i].abs;
  const rk=function(i){return sc[i].cov+0.09*sc[i].ph+(mxAbs?L_RK_K*sc[i].abs/mxAbs:0)+0.35*(sc[i].seg||0)+(CLF?L_CLF_W*sc[i].clf:0)-lAbsPen(P.opts[i].t);};
  const srt=idxs.slice().sort(function(a,b){return rk(b)-rk(a);});
  const top=srt[0],sec=srt[1];
  const gap=sec!==undefined?(rk(top)-rk(sec))/(Math.abs(rk(top))||1):1;
  let conf=0.3+gap*1.7;
  if(sc[top].cov>=0.6) conf+=0.1;
  if(sc[top].ph>0&&(!sec||sc[sec].ph===0)) conf+=0.08;
  return {kind:'mc',idx:top,ans:P.opts[top].t,cov:sc[top].cov,gap:gap,conf:conf,why:'أعلى تطابق',code:std.code,
   dbg:sc.map(function(s,i){return {k:P.opts[i].key,t:P.opts[i].t.slice(0,40),cov:+s.cov.toFixed(2),ph:s.ph};})};
 }catch(e){return null;}
}
/* إشارات موضوعية من كتب جهار: السؤال عن «برنامج التهيئة/التأهيل العام» معياره WFM.07 */
const L_TOPIC=[{re:/(تهيي|تاهي|توجيه)[^\s]*\s+(العام|العامه)/,code:'WFM.07'}];
function lCodeMeta(stem,refTexts,rows){
 try{
  const qs2=String(stem||'')+' '+refTexts.join(' ');
  const S=lCodeScore(qs2,'');
  const eng={};let mx=0;
  (rows||[]).slice(0,5).forEach(function(r){eng[r.s.code]=r.sc;if(r.sc>mx)mx=r.sc;});
  if(!mx)mx=1;
  const cands={};
  (rows||[]).slice(0,5).forEach(function(r){cands[r.s.code]=1;});
  Object.keys(S.cos).sort(function(a,b){return S.cos[b]-S.cos[a];}).slice(0,5).forEach(function(c){cands[c]=1;});
  let best=null;
  for(const c in cands){
   let mn=1;
   for(const t of refTexts){
    const cl=lCodeClauses(c);
    const cv=(cl&&cl.length)?lScoreText(t,cl).cov:0;
    if(cv<mn)mn=cv;
   }
   const v=3.0*((eng[c]||0)/mx)+1.2*(S.cos[c]||0)+0.3*(S.rare[c]||0)+0.8*mn;
   if(!best||v>best.v) best={code:c,v:v,mn:mn};
  }
  return best?best.code:null;
 }catch(e){return null;}
}
function lNear(q){
 try{
  const P=lParseQ(q);
  if(!P.opts||P.opts.length<2) return null;
  const r=aRank(q); const top=r.rows[0]; if(!top) return null;
  const cls=top.s._cl||aClauses(top.s); if(!cls.length) return null;
  const sc=P.opts.map(function(o){return lScoreText(o.t,cls).cov;});
  let bi=0; for(let i=1;i<sc.length;i++) if(sc[i]>sc[bi]) bi=i;
  if(!(sc[bi]>0)) return null;
  const code=lCodePick(q,P.opts[bi].t,r.rows)||top.s.code;
  return {kind:P.kind,ans:P.opts[bi].t,idx:bi,cov:sc[bi],conf:0.3,why:'أقرب اختيار',code:code,opts:P.opts,std:top.s.code,top2:r.rows[1]?r.rows[1].s.code:''};
 }catch(e){return null;}
}
/* ترتيب معايير الرعاية الأولية: مطابقة كلمات على النص الكامل (المقصود + العناصر)،
   لأن نصوص EQR قصيرة والمقصود طويل. (24 Dec) */
function phcTop(q,k){
 try{
  const nq=normAr(q);
  const toks=qTokens(nq).filter(function(t){return t.length>=4;});
  const rows=IDX.filter(function(s){const _m=MANUALS[s._man]||{};return (_m.facility_type||'hospital')==='phc';});
  if(!rows.length)return [];
  /* تكرار الكلمة في معايير EQR: الكلمات العامة (سياسة، إجراء، المستشفى) وزنها صفر */
  const df={};
  rows.forEach(function(s){
   const seen={};
   const all=((s._n2||s._n||'')+'');
   for(const t of toks){ const k2=t.slice(0,5); if(!k2||seen[k2])continue; seen[k2]=1; if(all.indexOf(k2)>=0)df[k2]=(df[k2]||0)+1; }
  });
  const N=rows.length;
  const idf=function(t){ const k2=t.slice(0,5); const d=df[k2]||0; if(!d)return 0; const w=Math.log(1+N/d); return w<0.25?0:w; };
  const elsOf=function(s){ try{return (s._els||[]).map(function(e){return normAr(e.text_ar||'');}).join(' ');}catch(e){return '';} };
  const scored=rows.map(function(s){
   const nAll=String(s._n2||s._n||'');
   const nEls=elsOf(s);
   let sc=0, hits=0;
   for(const t of toks){
    const k2=t.slice(0,5); if(k2.length<4)continue;
    const w=idf(t); if(!w)continue;
    if(nEls.indexOf(k2)>=0){ sc+=w*3.0; hits++; }
    else if(nAll.indexOf(k2)>=0){ sc+=w*1.6; hits++; }
   }
   if(hits<1)return {s:s,sc:0};
   return {s:s,sc:sc};
  }).filter(function(x){return x.sc>0}).sort(function(a,b){return b.sc-a.sc});
  return scored.slice(0,k||3);
 }catch(e){return [];}
}
/* إجابة سؤال اختيار من متعدد في الرعاية الأولية: نختار النص الأقرب لبنود المعيار،
   ولو الفارق مش واضح نقول «مش متأكد» بدل اختيار غلط. (24 Dec) */
function phcAnswer(q){
 try{
  const P=lParseQ(q);
  if(!P||!P.opts||P.opts.length<2)return null;
  const top=phcTop(q,2);
  if(!top.length)return null;
  const s=top[0].s;
  const cls=(s._cl&&s._cl.length)?s._cl:aClauses(s);
  if(!cls||!cls.length)return null;
  const sc=P.opts.map(function(o){return lScoreText(o.t,cls).cov;});
  let bi=0; for(let i=1;i<sc.length;i++)if(sc[i]>sc[bi])bi=i;
  let second=0; for(let i=0;i<sc.length;i++){ if(i!==bi&&sc[i]>second)second=sc[i]; }
  const best=sc[bi];
  let stdRatio=99;
  try{ if(top.length>1&&top[1].sc>0)stdRatio=top[0].sc/top[1].sc; }catch(e){}
  const confident=(best>=0.35)&&(second<=0||best>=second*1.30)&&(stdRatio>=1.25);
  return {code:s.code,opt:P.opts[bi],idx:bi,cov:best,second:second,confident:confident,std:s};
 }catch(e){return null;}
}
/* أقرب المعايير: بدل «مش موجود» — أقرب ٣ معايير من الكتب بنصهم */
/* ممنوع نعرض معايير مش بتاعة السؤال: سطر واحد + تسجيل الفجوة (24 Dec) */
function logGap(q){try{const k='askGaps';const m=JSON.parse(localStorage.getItem(k)||'{}');const key=casNorm(q);m[key]={q:String(q).slice(0,200),n:((m[key]&&m[key].n)||0)+1,ts:Date.now()};const ks=Object.keys(m);if(ks.length>200){ks.sort(function(a,b){return (m[a].ts||0)-(m[b].ts||0);});for(let i=0;i<ks.length-200;i++)delete m[ks[i]];}localStorage.setItem(k,JSON.stringify(m));}catch(e){}}
function gapAnswer(q,site){window.__lastSrc='gap';var r=(window.__lastModelReason||'none');var k=(site||0)+':'+r;try{var g=JSON.parse(localStorage.getItem('askGapReasons')||'{}');g[k]=(g[k]||0)+1;localStorage.setItem('askGapReasons',JSON.stringify(g));}catch(e){}logGap(q);return 'مش لاقي في الكتب إجابة للسؤال ده — جرّب تصيغه بكود المعيار أو بكلمات من نص المعيار.';}
function nearList(q){
 try{
  /* خريطة المواضيع الأول: البحث النصي ميجوزش يغلب موضوع واضح */
  try{const _tA=topicAnswer(q); if(_tA)return _tA;}catch(e){}
  /* رعاية أولية: ترتيب خاص على معايير EQR */
  try{
   if(audience(q).fac==='phc'){
    const pr=phcTop(q,3);
    if(pr.length){
     LASTSTD=pr[0].s.code||LASTSTD;
     const ls=[];
     for(let i=0;i<pr.length;i++){
      const st=pr[i].s;
      const head=String(st.text_ar||'').split('|')[0].replace(/\s+/g,' ').trim().slice(0,230);
      ls.push((i+1)+') ('+(st.code||'')+') '+head);
     }
     return 'أقرب المعايير لسؤالك:\n'+ls.join('\n');
    }
   }
  }catch(e){}
  const r=aRank(q);
  if(!r||!r.rows||!r.rows.length)return null;
  const top=r.rows.slice(0,3);
  if(top[0]&&top[0].s)LASTSTD=top[0].s.code||LASTSTD;
  const lines=[];
  for(let i=0;i<top.length;i++){
   const st=top[i].s;
   const head=String(st.text_ar||'').split('|')[0].replace(/\s+/g,' ').trim().slice(0,230);
   lines.push((i+1)+') ('+(st.code||'')+') '+head);
  }
  return 'أقرب المعايير لسؤالك:\n'+lines.join('\n');
 }catch(e){ return null; }
}
/* ذاكرة محادثة قصيرة + متابعة على نفس المعيار */
let HIST=[];
let LASTSTD=null;
function pushHist(r,t){ try{ HIST.push({r:r,t:String(t||'').slice(0,400)}); if(HIST.length>10)HIST.shift(); }catch(e){} }
function isFollow(q){
 const s=casNorm(q); if(!s)return false;
 if(s.length>32)return false;
 return /^(طب|طيب|ولو|كمّل|كمل|اشرح|اشرحلي|ليه|ليه يعني|ليه كده|وبعدين|وبعد|مثال|امثله|تاني|اكتر|اكثر|زيد|فهمت|مش فاهم|وضح|وضحلي|يعني|يعني ايه|ايه يعني|بعد كده|وبعدها|ازاي|ازاي يعني|وايه كمان|ايه كمان|مين قال|فين|امتي|مصدرك|المصدر|دليل ايه)/.test(s);
}
function cardByCode(code,q){
 try{
  const c=normc(code); if(!c)return null;
  let hits=IDX.filter(function(s){return normc(s.code)===c;});
  if(!hits.length)return null;
  try{ if(q){ const a=audience(q); if(a&&a.ids&&a.ids.length){ const p=hits.filter(function(x){return a.ids.indexOf(x._man)>=0;}); if(p.length)hits=p; } } }catch(e){}
  const s=hits.filter(function(x){return !isProv(MANUALS[x._man]);})[0]||hits[0];
  const head=String(s.text_ar||'').split('|')[0].replace(/\s+/g,' ').trim();
  const intent=String(s.intent_ar||'').replace(/\s+/g,' ').trim();
  let t=head; if(intent&&intent!==head)t+='\n'+intent;
  return {code:s.code,text:t.slice(0,1100),head:head.slice(0,600),intent:intent.slice(0,900)};
 }catch(e){ return null; }
}
/* كارت المعيار: لو السؤال فيه كود صريح والمحرك المحلي مالقاش إجابة بند، نعرض نص المعيار نفسه من الكتب */
function codeCard(q){
 try{
  const ct=(codeTokens(q)||[]).map(normc).filter(Boolean);
  if(!ct.length)return null;
  const a=audience(q);
  const hits=IDX.filter(function(s){return ct.indexOf(normc(s.code))>=0 && a.ids.indexOf(s._man)>=0 && (!a.prov||!isProv(MANUALS[s._man]));});
  if(!hits.length)return null;
  const s=hits[0];
  const head=String(s.text_ar||'').split('|')[0].replace(/\s+/g,' ').trim();
  const intent=String(s.intent_ar||'').replace(/\s+/g,' ').trim();
  let t=head;
  if(intent && intent!==head) t+='\n'+intent;
  t=t.slice(0,900);
  if(!t)return null;
  return {code:s.code,text:t,book:(MANUALS[s._man]||{}).name_ar||''};
 }catch(e){ return null; }
}
function localTry(q){
 try{
  ANCHOR_ON=false;
  const r=aRank(q);
  let top=r.rows[0];
  let anchored=false;
  /* كود صريح في السؤال: نثبت على المعيار صاحب الكود بدل الترتيب بالتشابه */
  try{
   const _ct=(codeTokens(q)||[]).map(normc).filter(Boolean);
   if(_ct.length){
    const _a=audience(q);
    const _hit=IDX.filter(function(s){return _ct.indexOf(normc(s.code))>=0 && _a.ids.indexOf(s._man)>=0 && (!_a.prov||!isProv(MANUALS[s._man]));})[0];
    if(_hit&&(_hit._cl||aClauses(_hit)).length){top={s:_hit,sc:top?top.sc:99};anchored=true;ANCHOR_ON=true;}
   }
  }catch(e){}
  if(!top) return null;
  const nq0=normAr(q);
  for(const t of L_TOPIC){
   if(t.re.test(nq0)){
    const aud0=audience(q);
    const hit=IDX.filter(function(s){return s.code===t.code&&aud0.ids.indexOf(s._man)>=0;})[0];
    if(hit&&(hit._cl||aClauses(hit)).length){top={s:hit,sc:top.sc};anchored=true;ANCHOR_ON=true;break;}
   }
  }
  let a=localAnswer(q,top.s);
  if(!a) a=lNear(q);
  if(!a) return null;
  if(anchored) a.conf=Math.max(a.conf,0.6);
  try{const P0=lParseQ(q); a.opts=(P0&&P0.opts&&P0.opts.length>=2)?P0.opts:null;}catch(e){a.opts=null;}
  a.std=top.s.code;
  a.top2=r.rows[1]?r.rows[1].s.code:'';
  /* كود المعيار: المحرك، وتصحيح بالتشابه مع (السؤال + الإجابة) إلا لو فيه تثبيت موضوعي */
  try{
   a.ret=top.s.code;
   if(!anchored&&a.ans!=null){
    let at=(a.kind==='yn')?'':String(a.ans||'');
    try{
     if(a.kind==='mc'&&a.opts&&a.opts.length){
      const body=normAr(String(a.ans||''));
      if(/^[a-e]\s*(&|و|and)/i.test(String(a.ans||'').trim())||/كل\s*ما\s*سبق/.test(body)){
       const refs=/^[a-e]/i.test(String(a.ans||'').trim())?(String(a.ans).match(/[a-eA-E]/g)||[]).map(function(x){return x.toLowerCase();}):null;
       const _refTxt=a.opts.filter(function(o){
        const k=String(o.key).toLowerCase();
        if(refs) return refs.indexOf(k)>=0;
        return !/^(كل|جميع|كلا|ليس|لا)\s*(ما\s*)?(سبق|ورد|ذكر|تقدم)|^لا\s*شي/.test(normAr(o.t));
       }).map(function(o){return o.t;});
       at=_refTxt.join(' ');
       a._meta=_refTxt;
      }
     }
    }catch(e){}
    let pk=null;
    if(a._meta&&a._meta.length){
     const st=lParseQ(q).stem||q;
     const rs2=aRank(st);
     pk=lCodeMeta(st,a._meta,rs2.rows.length?rs2.rows:r.rows);
    }else pk=lCodePick(q,at,r.rows);
    if(pk&&pk!==a.code){a.codeOld=a.code;a.code=pk;a.codeSwap=1;}
   }
  }catch(e){}
  return a;
 }catch(e){return null;}
}

/* ---------- اختيار كود المعيار (تاني) ----------
   محرك الكتب بيرتّب المعايير من نص السؤال؛ والإجابة الصح عادة بتسمّي الموضوع.
   هنا بنحسب تشابه نص المعيار (نصه + المقصود + عناصر القياس) مع (السؤال + الإجابة)،
   وبنضمّه لدرجة المحرك، وبنضيف «الفارق النادر» (كلمات قليلة التكرار بتفرّق
   المعايير الشقيقة جوه نفس القسم). */
let L_CIDX=null;
function lCodeIdx(){
 if(L_CIDX) return L_CIDX;
 const rows=[],df={};
 for(const s of IDX){
  const body=[String(s.text_ar||''),String(s.intent_ar||'')];
  for(const e of (s._els||[])) body.push(String((e&&e.text_ar)||''));
  const tf={};
  for(const w of normAr(body.join(' ')).split(' ')){
   if(w.length<2) continue;
   tf[w]=(tf[w]||0)+1;
  }
  rows.push({code:s.code,man:s._man,tf:tf});
  for(const w in tf) df[w]=(df[w]||0)+1;
 }
 const N=rows.length||1;
 const idf=function(w){const d=df[w]||0.5;return Math.max(0.35,Math.log((N+1)/(d+0.5)));};
 for(const r of rows){
  let nn=0;
  for(const w in r.tf){const v=(1+Math.log(r.tf[w]))*idf(w);r.tf[w]=v;nn+=v*v;}
  r.norm=Math.sqrt(nn)||1;
 }
 L_CIDX={rows:rows,df:df,idf:idf};
 return L_CIDX;
}
function lCodeScore(qt,ansText){
 const C=lCodeIdx();
 const q=normAr(String(qt||'')+' '+String(ansText||'')).split(' ').filter(function(w){return w.length>=2;});
 if(!q.length) return {cos:{},rare:{}};
 const qtf={}; for(const w of q) qtf[w]=(qtf[w]||0)+1;
 let qn=0; const qw={};
 for(const w in qtf){const v=(1+Math.log(qtf[w]))*C.idf(w);qw[w]=v;qn+=v*v;}
 qn=Math.sqrt(qn)||1;
 const cos={},rare={},rareMax={};
 for(const r of C.rows){
  let dot=0;
  for(const w in qw){const dv=r.tf[w];if(dv) dot+=qw[w]*dv;}
  const cv=dot/(qn*r.norm);
  if(!(r.code in cos)||cv>cos[r.code]) cos[r.code]=cv;
 }
 let rareDen=0;
 for(const w in qw){const d=C.df[w]||0;rareDen+=(d<=3?1:(d<=8?0.3:0));}
 rareDen=rareDen||1;
 for(const w in qw){
  const d=C.df[w]||0; const rw=(d<=3?1:(d<=8?0.3:0));
  if(!rw) continue;
  for(const r of C.rows){ if(r.tf[w]) rare[r.code]=(rare[r.code]||0)+rw; }
 }
 for(const c in rare) rare[c]=rare[c]/rareDen;
 return {cos:cos,rare:rare};
}
let L_CW={eng:0.4,cos:1.8,rare:0.35,cov:0};
function lCodeClauses(code){
 const C=lCodeIdx();
 if(!C.cl) C.cl={};
 if(C.cl[code]) return C.cl[code];
 let out=null;
 for(const s of IDX){ if(s.code===code){ const c=(s._cl||aClauses(s)); if(c&&c.length){out=c;break;} } }
 C.cl[code]=out;
 return out;
}
function lCodePick(q,ansText,rows,keepCode){
 try{
  const S=lCodeScore(q,ansText);
  const eng={}; let mx=0;
  (rows||[]).slice(0,5).forEach(function(r){eng[r.s.code]=r.sc;if(r.sc>mx)mx=r.sc;});
  if(!mx) mx=1;
  const cands={};
  (rows||[]).slice(0,5).forEach(function(r){cands[r.s.code]=1;});
  const cl=Object.keys(S.cos).sort(function(a,b){return S.cos[b]-S.cos[a];}).slice(0,5);
  cl.forEach(function(c){cands[c]=1;});
  if(keepCode) cands[keepCode]=1;
  let best=null;
  const at=String(ansText||'');
  for(const c in cands){
   let cov=0;
   if(L_CW.cov&&at){
    try{const cl=lCodeClauses(c);if(cl&&cl.length)cov=lScoreText(at,cl).cov;}catch(e){cov=0;}
   }
   const v=L_CW.eng*((eng[c]||0)/mx)+L_CW.cos*(S.cos[c]||0)+L_CW.rare*(S.rare[c]||0)+L_CW.cov*cov;
   if(!best||v>best.v) best={code:c,v:v};
  }
  return best?best.code:null;
 }catch(e){return null;}
}

/* ---------- UI ---------- */
const css=`
#askFab{position:fixed;top:auto;bottom:14px;left:14px;right:auto;width:auto;max-width:calc(100vw - 40px);z-index:10050;background:linear-gradient(180deg,#1b4fa3,#0f3270);color:#fff;border:0;border-radius:999px;padding:11px 18px;font:700 14px Tahoma;box-shadow:0 8px 22px #0f327055;cursor:pointer;display:flex;align-items:center;gap:8px}
#askFab:hover{filter:brightness(1.08)}
@media (max-width:820px){#askFab{bottom:64px}}
body:has(#pwahelp) #askFab{bottom:170px}
#askFab img{width:26px;height:26px;border-radius:50%;border:2px solid #f3cf6a}
#askOv{position:fixed;inset:0;background:#0b1f4a99;z-index:200;display:flex;align-items:flex-end;justify-content:center;padding-bottom:96px;box-sizing:border-box}
#askSheet{background:linear-gradient(180deg,#eef4ff,#f7faff);width:100%;max-width:720px;max-height:calc(100vh - 110px);border-radius:26px 26px 0 0;display:flex;flex-direction:column;font-family:Tahoma;direction:rtl;box-shadow:0 -14px 44px #0005;animation:askIn .28s cubic-bezier(.2,.9,.3,1)}
@keyframes askIn{from{transform:translateY(28px) scale(.97);opacity:.5}to{transform:none;opacity:1}}
#askSheet .hd{background:linear-gradient(120deg,#0f3270,#1b4fa3 70%,#2f6fd6);color:#fff;padding:12px 16px;border-radius:26px 26px 0 0;display:flex;align-items:center;gap:10px;box-shadow:0 6px 18px #0f327033}
#askSheet .hd img.askMascot{width:50px;height:50px;border-radius:50%;border:3px solid #f3cf6a;box-shadow:0 4px 12px #0004;flex:0 0 auto;background:#0f3270}
#askSheet .hdT{flex:1;display:flex;flex-direction:column;line-height:1.35}
#askSheet .hdT b{font-size:16px}
#askSheet .hdT span{font-size:11.5px;opacity:.85}
#askSheet .bd{padding:14px 16px 10px;overflow:auto;display:flex;flex-direction:column;gap:10px;flex:1 1 auto;min-height:0}#askSheet .ft{padding:8px 12px 14px;border-top:1px solid #e6eefb;background:#fbfdff;display:flex;flex-direction:column;gap:6px}
#askQBub{display:none;background:linear-gradient(180deg,#1b4fa3,#123a7d);color:#fff;border-radius:18px 18px 6px 18px;padding:10px 14px;max-width:86%;margin-inline-start:auto;font-size:14px;line-height:1.8;box-shadow:0 4px 14px #1b4fa333}
.askA{display:flex;align-items:flex-start;gap:8px;display:none}
.askA img{width:34px;height:34px;border-radius:50%;border:2px solid #f3cf6a;flex:0 0 auto;background:#0f3270;margin-top:4px}
.askBubA{background:#fff;border:1px solid #e2e9f6;border-radius:6px 18px 18px 18px;padding:12px 14px;max-width:92%;box-shadow:0 6px 18px #0f327012;font-size:14.5px;line-height:1.95;white-space:pre-wrap;color:#16294d}
#askThink{display:none;align-items:center;gap:8px;color:#4a5b7a;font-size:13px}
#askThink .dots{display:inline-flex;gap:4px}
#askThink .dots i{width:7px;height:7px;border-radius:50%;background:#1b4fa3;opacity:.35;animation:askDot 1.1s infinite}
#askThink .dots i:nth-child(2){animation-delay:.18s}
#askThink .dots i:nth-child(3){animation-delay:.36s}
@keyframes askDot{0%,70%,100%{opacity:.28;transform:translateY(0)}35%{opacity:1;transform:translateY(-3px)}}
.askInput{background:#fff;border:2px solid #dbe5f5;border-radius:18px;padding:8px 10px;display:flex;align-items:flex-end;gap:8px;box-shadow:0 4px 14px #0f32700d}
#askQ{flex:1;min-height:48px;max-height:130px;border:0;outline:0;padding:6px 4px;font:14px Tahoma;resize:none;box-sizing:border-box;background:transparent}
.askClip{background:#eef3fc;border:0;border-radius:50%;width:40px;height:40px;font-size:18px;cursor:pointer;color:#1b4fa3;flex:0 0 auto}
.askClip:hover{background:#e2ebfa}
.askBtn{background:linear-gradient(180deg,#f3cf6a,#d9a521);color:#3a2a00;border:0;border-radius:14px;padding:10px 20px;font:800 14px Tahoma;cursor:pointer;flex:0 0 auto;box-shadow:0 4px 12px #d9a52155}
.askBtn2{background:#fff;color:#0f3270;border:2px solid #cfdcf2;border-radius:12px;padding:8px 12px;font:700 12.5px Tahoma;cursor:pointer}
#askFile{display:none}
#askFileName{font-size:11.5px;color:#556;align-self:center}
.askBadge{display:inline-block;font-size:11.5px;font-weight:700;border-radius:999px;padding:3px 10px;margin-bottom:6px}
.askBadge.books{background:#e7f6ec;color:#1e7b3c}
.askBadge.chat{background:#eaf0ff;color:#1b4fa3}
.askBadge.net{background:#fff4d6;color:#8a6414}
.askBadge.none{background:#fde8e8;color:#b03a3a}
.askLinks{font-size:12px;margin-top:10px;border-top:1px dashed #ccd6ea;padding-top:8px}
.askLinks a{color:#1b4fa3;word-break:break-all}
#askStat{font-size:12.5px;color:#667;min-height:16px}
.askExports{display:flex;gap:8px;flex-wrap:wrap;margin-top:2px}
`;
const st=document.createElement('style'); st.textContent=css; document.head.appendChild(st);

let fab=document.getElementById('askFab');
if(!fab){fab=document.createElement('button');fab.id='askFab';document.body.appendChild(fab);}
fab.innerHTML='<img src="'+MASCOT+'" alt="" loading="lazy" decoding="async">اسأل مع جهار';

let panelOpen=false;
function bpMode(){
 try{
  const h=document.getElementById('fab-root'); if(!h||!h.shadowRoot)return;
  let st=h.shadowRoot.getElementById('psmAskBp');
  if(!st){st=document.createElement('style');st.id='psmAskBp';h.shadowRoot.appendChild(st);}
  st.textContent=panelOpen
   ? '.bpFabWrapper,.bpFab,.bpMessagePreview{display:none!important}'
   : '@media (max-width:820px){.bpFabWrapper{bottom:12px!important;right:10px!important;transform:scale(.72)!important;transform-origin:bottom right!important;opacity:.4!important}.bpMessagePreview.bpFABMessagePreview{display:none!important}}';
 }catch(e){}
}
function closePanel(){try{if(!ov)return;ov.style.display='none';}catch(e){}panelOpen=false;try{var _fb2=document.getElementById('askFab');if(_fb2)_fb2.style.display='';}catch(e){}bpMode();}
let ov=null;
function fitSheet(){
 try{
  var ph=document.getElementById('pwahelp');var h=0;
  if(ph){var r=ph.getBoundingClientRect();if(getComputedStyle(ph).display!=='none'&&r.height>0)h=Math.round(r.height);}
  var ovv=document.getElementById('askOv'),sh=document.getElementById('askSheet');
  if(!ovv||!sh)return;
  ovv.style.paddingBottom=(h+16)+'px';
  sh.style.maxHeight=Math.max(240,innerHeight-h-120)+'px';
  sh.style.borderRadius='18px';
 }catch(e){}
}
function openPanel(){
 try{ (async function(){ try{ const b=BP_BOTS&&BP_BOTS[0]; if(b){ await bpUserFor(b.id); } }catch(e){} })(); }catch(e){}
 panelOpen=true;try{var _fb=document.getElementById('askFab');if(_fb)_fb.style.display='none';}catch(e){}bpMode();setTimeout(bpMode,1200);
 if(ov){ov.style.display='flex';return;}
 ov=document.createElement('div'); ov.id='askOv';
 ov.innerHTML=`<div id="askSheet">
  <div class="hd"><img class="askMascot" src="${MASCOT}" alt="" loading="lazy" decoding="async"><div class="hdT"><b>اسأل مع جهار</b><span>مساعدك في معايير جهار 2025 · <b id="askVer" style="font-weight:400;opacity:.9">v43</b></span></div><button type="button" class="askBtn2" id="askClose" style="border-color:#ffffff66;color:#fff;background:#ffffff1a">✕</button></div>
  <div class="bd">
   <div id="askQBub"></div>
   <div class="askA" id="askAns">
    <img src="${MASCOT}" alt="" loading="lazy" decoding="async">
    <div style="max-width:92%"><span class="askBadge" id="askBadge"></span><div class="askBubA" id="askText"></div><div class="askLinks" id="askLinks" style="display:none"></div>
     <div class="askExports"><button type="button" class="askBtn2" id="askPdf">⬇ PDF</button><button type="button" class="askBtn2" id="askPng">⬇ صورة</button></div>
    </div>
   </div>
   <div id="askThink"><span class="dots"><i></i><i></i><i></i></span><span id="askThinkTxt">بفكر…</span></div>
  </div>
  <div class="ft">
   <div class="askInput">
    <button type="button" class="askClip" id="askClip" title="ارفق صورة أو PDF">📎</button>
    <textarea id="askQ" placeholder="اكتب سؤالك عن معايير جهار… مثال: المطلوب في المعيار IPC.05؟"></textarea>
    <button type="button" class="askBtn" id="askGo">اسأل</button>
   </div>
   <div style="display:flex;gap:8px;align-items:center"><span id="askFileName"></span><span id="askStat"></span></div>
  </div>
 </div>`;
 document.body.appendChild(ov);
 fitSheet();
 window.addEventListener('resize',()=>{fitSheet();bpMode();});
 ov.addEventListener('click',e=>{if(e.target===ov)closePanel()});
 ov.querySelector('#askClose').onclick=closePanel;
 ov.querySelector('#askGo').onclick=ask;
var _fi=document.createElement('input');_fi.type='file';_fi.id='askFile';_fi.accept='image/*,.pdf';_fi.style.display='none';ov.appendChild(_fi);
 ov.querySelector('#askClip').onclick=()=>ov.querySelector('#askFile').click();
ov.querySelector('#askFile').onchange=e=>{
  const f=e.target.files[0];
  ov.querySelector('#askFileName').textContent=f?f.name:'';
  window.__askFile=null;
  if(!f)return;
  if(f.size>4*1024*1024){ov.querySelector('#askStat').textContent='الملف كبير — الحد 4 ميجا';e.target.value='';return;}
  const rd=new FileReader();
  rd.onload=()=>{window.__askFile={b64:String(rd.result).split(',')[1],mime:f.type||( /\.pdf$/i.test(f.name)?'application/pdf':'image/jpeg')};ov.querySelector('#askStat').textContent='الملف اتجهز ✅';};
  rd.readAsDataURL(f);
 };
 ov.querySelector('#askPdf').onclick=exportPdf;
 ov.querySelector('#askPng').onclick=exportPng;
}
fab.onclick=openPanel;
try{lClfLoad();}catch(e){}
window.__askOpen=openPanel;

const stat=t=>{if(ov)ov.querySelector('#askStat').textContent=t};
const ASK_URL='https://script.google.com/macros/s/AKfycbyvL3XAqWdLwaBfKJbCjlBo4wbNRIcjnD_CrujhDC8gAZgWZ4oqjBmUJMH57gGCGbU2GQ/exec';
const GEN_URL='https://script.google.com/macros/s/AKfycbx-dm3TU6vQXcuoziPkCTD1-l8-fSGO1rj_ag8TUWNbQCNUkXDHQCoSP6s1PaHxPipaKA/exec';

function askTok(){try{return (JSON.parse(sessionStorage.getItem('sb-xqmkrqonnjvspljbupbs-auth-token')||localStorage.getItem('sb-xqmkrqonnjvspljbupbs-auth-token')||'{}')||{}).access_token||'';}catch(e){return '';}}
async function pickCodes(q){
 try{
  const tok=askTok(); if(!tok) return null;
  const aud=audience(q);
  const byCode={};
  for(const s of IDX){const nc=normc(s.code);if(!byCode[nc]&&aud.ids.indexOf(s._man)>=0)byCode[nc]=s;}
  let list=Object.keys(byCode).map(k=>byCode[k]);
  if(list.length<50){const all={};for(const s of IDX){const nc=normc(s.code);if(!all[nc])all[nc]=s;}list=Object.keys(all).map(k=>all[k]);}
  const cands=list.map(s=>{const ti=String(s._ti||'').split(' — ')[0];const tx=((ti&&ti!==String(s.text_ar||'').split('|')[0].trim())?ti+' — ':'')+String(s.text_ar||'');return {code:s.code,t:tx.slice(0,110)}});
  if(!cands.length)return null;
  const ctrl=new AbortController();
  const to=setTimeout(()=>{try{ctrl.abort()}catch(e){}},6000);
  let j=null;
  try{
   const r=await fetch(GEN_URL,{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify({action:'match',token:tok,q:q,cands:cands}),signal:ctrl.signal});
   j=await r.json();
  }catch(e){j=null;}
  clearTimeout(to);
  if(!j||!j.ok||!j.codes||!j.codes.length)return null;
  /* حد أدنى للكود المرجّع: لازم يلمس كلمتين من السؤال على الأقل،
     عشان كود بعيد ميتفرضش على الإجابة */
  const toks=qTokens(normAr(q)).filter(t=>t.length>=3);
  const bmap={};for(const s of IDX){const nc=normc(s.code);if(!bmap[nc])bmap[nc]=s;}
  const kept=j.codes.filter(c=>{
   const s=bmap[normc(c)];if(!s)return false;
   const body=normAr(String(s.code||'')+' '+String(s._ti||'')+' '+String(s.text_ar||'')+' '+String(s.intent_ar||''));
   let n=0;for(const t of toks){if(body.indexOf(t)>=0)n++}
   return n>=2;
  });
  return kept.length?kept.slice(0,5):null;
 }catch(e){return null;}
}

async function ask(){
 const qEl=ov.querySelector('#askQ');
 const q=qEl.value.trim();




 const file=window.__askFile||null;
 if(!q&&!file){stat('اكتب سؤال أو ارفق صورة الأول');return;}
 window.__askDeadline=Date.now()+45000; window.__askT=[]; window.__lastSrc=null;
 const ans=ov.querySelector('#askAns');
 const badge=ov.querySelector('#askBadge'),txt=ov.querySelector('#askText'),links=ov.querySelector('#askLinks');
 const qb=ov.querySelector('#askQBub');
 qb.textContent=q||'سؤال في الملف المرفق';
 qb.style.display='block';
 badge.style.display='none'; links.style.display='none'; links.innerHTML='';
 txt.textContent='ثانية واحدة…';
 ans.style.display='flex';
 const think=ov.querySelector('#askThink');
 const thinkTxt=ov.querySelector('#askThinkTxt');
 think.style.display='none';
 const ackT=setTimeout(()=>{think.style.display='flex';},700);
 const _thinkSafe=setTimeout(()=>{try{think.style.display='none';}catch(e){}},30000);
 let sent=q;
 let _ghQ=false;
 try{ _ghQ = (codeTokens(q)||[]).length>0 || !!topicOf(q) || STD_CODES.test(q) || STD_WORDS.test(casNorm(q)); }catch(e){ _ghQ=false; }
 try{
  if(_ghQ){ await loadIdx(stat); }
  else{
   try{ if(!MANUALS)MANUALS={}; }catch(e){}
   try{ loadIdx(stat).catch(function(){}); }catch(e){}
  }
  stat('ثانية واحدة…'); thinkTxt.textContent='بفكر…';
  /* فورم ملزوق فيه كذا سؤال: نحل كل سؤال لوحده */
  const _isMC=(function(){try{const P=lParseQ(q);return !!(P&&P.kind==='mc'&&P.opts&&P.opts.length>=2);}catch(e){return false;}})();
  const _parts=(q&&!file)?splitQuestions(q):null;
  /* فورم فيه ٣ أسئلة أو أكتر ياخد الأولوية على تشخيص «سؤال واحد باختيارات» */
  const multi=(_parts&&_parts.length>1&&(_parts.length>=3||!_isMC))?_parts:null;
  if(multi&&multi.length>1){
   stat('بسأل جهار…');
   const mAud=audience(q);
   const live=t=>{try{txt.textContent=t.map((l,i)=>((i+1)+') '+(l||'…'))).join('\n');}catch(e){}};
   live(new Array(multi.length).fill(''));
   const mTxt=await askMany(multi,mAud,live);
   clearTimeout(ackT); think.style.display='none';
   qEl.value=''; stat('');
   badge.style.display='inline-block'; badge.className='askBadge chat'; badge.textContent='إجابات جهار';
   txt.textContent=mTxt;
   return;
  }
  const aud=q?audience(q):null;
  const direct=q?countAnswer(q):null;
  const miss=q?codeOutside(q):null;
  /* إشارة جهار: كود صريح، أو موضوع من الخريطة، أو كلمات المعايير.
     لو مفيش إشارة يبقى السؤال برّه الكتب: ممنوع يتجاوب من صفحات الدليل/المؤشرات. */
  let _gh=_ghQ;
  const showBooks=(t,bd)=>{clearTimeout(ackT);think.style.display='none';qEl.value='';ans.style.display='flex';links.style.display='none';links.innerHTML='';badge.style.display='inline-block';badge.className='askBadge books';badge.textContent=bd||'من كتب جهار';window.__lastSrc='book';txt.textContent=t;pushHist('bot',t);};
  try{ if(!file){ await askKeyLoad(); const _kk=askKeyGet(q); if(_kk){ stat(''); showBooks(keyAnswer(_kk)); return; } } }catch(e){}
  if(direct){stat('');showBooks('في '+direct.books.join(' و ')+':\n'+direct.items.map(x=>'• '+x.f+' = '+x.n+' معيارًا').join('\n'));return;}
  if(miss){stat('');showBooks('الكود '+miss.code+' مش موجود في '+(aud?aud.ids.map(manName).join(' و '):'الكتب المختارة')+'. هو موجود في '+miss.books.join(' و ')+'.');return;}
  const showChat=(t)=>{clearTimeout(ackT);think.style.display='none';qEl.value='';ans.style.display='flex';links.style.display='none';links.innerHTML='';badge.style.display='inline-block';badge.className='askBadge chat';badge.textContent='مساعد جهار';txt.textContent=t;pushHist('bot',t);LASTSTD=null;};
  if(q&&!file)pushHist('user',q);
  const _jk=q?jokeReply(q):null;
  if(_jk&&!file){stat('');showChat(_jk);return;}
  /* الطبقة المحلية ترد بس في حالتين: كود صريح، أو موضوع واضح من الخريطة.
     أي حاجة تانية تروح للبوت (قاعدة 24 Dec). */
  let _ynShape=false,_explicitCode=false;
  if(q&&!file){
   try{
    const _cn=casNorm(q);
    _ynShape=/^(هل|صح|ينفع|يجوز|مسموح|ممنوع|لازم|يجب|ممكن|هل لازم|هل يجب)/.test(_cn);
    _explicitCode=(codeTokens(q)||[]).length>0;
    if(!_explicitCode){
     let _phc=false; try{_phc=(audience(q).fac==='phc');}catch(e){}
     if(_phc){
      /* رعاية أولية: اختيار من متعدد → نختار الأقرب بثقة، وإلا نقول مش متأكد (24 Dec) */
      const _pa=phcAnswer(q);
      if(_pa&&_pa.confident){
       stat('');
       showBooks(showAnswer(_pa.opt.t,_pa.code));
       return;
      }
      if(_pa&&!_pa.confident&&_pa.code){
       const _cb=cardByCode(_pa.code,q);
       let _t='مش متأكد من الاختيار الصح — راجع المعيار ('+_pa.code+')';
       if(_cb&&_cb.head)_t+=':\n'+_cb.head.slice(0,400);
       _t+='\n\nالاختيارات:\n'+_pa.opt.t;
       stat('');showBooks(_t);return;
      }
      /* بدل سطر الفجوة: نكمل للمسار العام (موديل/بوت/بحث) — 24 Dec */
     }else{
      const _ta0=topicAnswer(q);
      if(_ta0){stat('');showBooks(_ta0);return;}
     }
    }
   }catch(e){}
  }
  if(q&&!file&&isFollow(q)&&!STD_WORDS.test(casNorm(q))&&!STD_CODES.test(q)&&!topicOf(q)){
   const _fq=casNorm(q);
   if(!LASTSTD){ stat(''); showChat('ليه/ازاي إيه يا فندم؟ 😊 اكتب السؤال الأول (أو كود المعيار) وأنا أشرحلك من كتب جهار.'); return; }
   const _fb=cardByCode(LASTSTD,q);
   if(_fb){
    const _why=/^(ليه|ليه يعني|ليه كده|مين قال|مصدرك|المصدر|دليل ايه)/.test(_fq);
    const _ex=/^(مثال|امثله)/.test(_fq);
    let _t;
    if(_why) _t='ليه المعيار ('+LASTSTD+') بيطلب كده؟ — من نص الكتاب:\n'+(_fb.intent||_fb.head);
    else if(_ex) _t='مثال من نص المعيار ('+LASTSTD+'):\n'+_fb.text;
    else _t='تكملة على ('+LASTSTD+'):\n'+_fb.text;
    _t+='\n\n(ده نص من كتب جهار — مش اجتهاد)';
    stat(''); showBooks(_t); return;
   }
  }
  const _cas=q?casualReply(q):null;
  if(_cas&&!topicOf(q)){stat('');showChat(_cas);return;}
  if(q) stat('بدور في المعايير…');
  /* المحرك المحلي: لو عرف يختار الإجابة من نص المعيار بثقة، يرد على طول من غير موديل */
  if(_gh&&q&&!file){try{await lClfLoad();}catch(e){}}
  let loc0=null; /* localTry مابقاش يرد من نفسه: البوت هو الافتراضي */
  /* إجابة «نعم/لا» على سؤال مش من نوع نعم/لا = إجابة ملفّقة: نرفضها ونروح لأقرب المعايير */
  try{
   if(loc0&&loc0.ans!=null){
    const _a=String(loc0.ans).replace(/\s+/g,' ').trim();
    const _yn=/^(نعم|لا|أيوه|ايوه|كلا)(\s|$|[.،—(])/.test(_a);
    const _q=casNorm(q);
    const _hasQ=/[؟?]/.test(String(q||''));
    const _isYN=/(هل|أليس|الا ان|ألا)/.test(_q) || (_hasQ && /(لازم|يجب|مطلوب|مسموح|ممنوع|يشترط|يجوز|يمكن|مسموحه)/.test(_q));
    const _short=_q.split(' ').filter(Boolean).length<3;
    if(_yn&&(!_isYN||_short))loc0=null;
   }
  }catch(e){}
  if(loc0&&loc0.ans!=null&&loc0.code&&(loc0.conf>=0.35||loc0.cov>=0.35)){
   try{window.__askStats=window.__askStats||{local:0,model:0,last:[]};window.__askStats.local++;window.__askStats.last.push({q:q.slice(0,60),code:loc0.code,conf:loc0.conf,src:'local'});}catch(e){}
   LASTSTD=loc0.code||LASTSTD;
   stat('');showBooks(showAnswer(loc0.ans,loc0.code));return;
  }
  /* سؤال بصيغة نعم/لا والمحرك المحلي ماردّش: خريطة المواضيع قبل البحث النصي */
  if(!loc0&&q&&!file&&_ynShape){
   try{const _tt2=topicAnswer(q); if(_tt2){stat('');showBooks(_tt2);return;}}catch(e){}
  }
  try{
   const _ct=(codeTokens(q)||[]);
   if(_ct.length&&IDX&&IDX.length){
    const _have={}; for(const _s of IDX){_have[String(_s.code||'').toUpperCase().replace(/\s/g,'')]=1;}
    const _any=_ct.some(function(c){return _have[String(c).toUpperCase().replace(/\s/g,'')];});
    if(!_any){stat('');showBooks('مش موجود في كتب جهار.');return;}
   }
  }catch(e){}
  const _cc=(!loc0&&q&&!file)?codeCard(q):null;
  if(_cc){LASTSTD=_cc.code;stat('');showBooks(showAnswer(_cc.text,_cc.code));return;}
  /* مفيش كود ومفيش إجابة محلية: البوت ثم الموديل ثم سطر الفجوة (nearList اتشال) */
  const _nl=null;
  /* 25 Dec: حالة الاختيار تتصفّر كل سؤال — اختيار فاشل ميعرضش معيار سؤال قديم */
  window.__lastPick=null; window.__lastSrc='';
  /* سؤال مفتوح: البوت الأول، وأقرب المعايير fallback لو ما ردّش في ١٥ ثانية */
  let _pickPre=null;
  let _gateTop=0,_gateSec=0,_gateClear=false;
  if(_gh&&q&&!file){
   try{ const _r0=aRank(q); const _rr=(_r0&&_r0.rows)||[]; _gateTop=_rr[0]?_rr[0].sc:0; _gateSec=_rr[1]?_rr[1].sc:0; _gateClear=false; }catch(e){}
   window.__gate={top:Math.round(_gateTop),sec:Math.round(_gateSec),clear:_gateClear};
  }
  /* دليل مؤشرات الأداء: يُحمّل ويُحسب قبل أي نداء للمساعد (وقبل أي فحص يعتمد عليه) */
  let _kpi=[];
  try{ if(_gh&&q&&!file){ await kpiLoad(); _kpi=kpiCtx(q); } }catch(e){_kpi=[];}
  if(_gh&&q&&!file&&!_gateClear&&!(_kpi&&_kpi.length)){
   try{ _pickPre=await pickCtx(q); }catch(e){ _pickPre=null; }
   window.__pickTried=(window.__pickTried||0)+1;
   if(_pickPre&&_pickPre.length){window.__pickHit=(window.__pickHit||0)+1;window.__askDeadline=Date.now()+45000;}
  }
  /* ٢٨ ديسمبر: التعريفات (بصفحة) الأول، وصفحات الدليل احتياطي */
  if(_gh&&(!_kpi||!_kpi.length)&&q&&!file){
   try{ await hioPages(); const _hp=kpiPage(q);
    if(_hp&&_hp.length){
     let _ho=false; try{ const _P1=lParseQ(q); _ho=!!(_P1&&_P1.opts&&_P1.opts.length>=2); }catch(e){}
     if(!_ho){ const _h=_hp[0]; const _t=String(_h.ar||_h.en||'').split('\n').filter(Boolean).slice(0,8).join('\n');
      stat(''); showBooks(_t+'\n· المصدر: '+_h.book, _h.book); return; }
    }
   }catch(e){}
  }
  if(_gh&&_kpi&&_kpi.length&&q&&!file){
   let _hasOpts=false;
   try{ const _P0=lParseQ(q); _hasOpts=!!(_P0&&_P0.opts&&_P0.opts.length>=2); }catch(e){}
   if(!_hasOpts){
    const _k=_kpi[0];
    const _lines=String(_k.text||'').split('\n').filter(Boolean).slice(0,6).join('\n');
    const _pg=(String(_k.book||'').match(/ص\s*(\d+)/)||[])[1]||'';
    const _lbl='دليل مؤشرات الأداء (HIO 2013)'+(_pg?' ص'+_pg:'');
    stat('');showBooks(_lines+'\n· المصدر: '+_lbl, _lbl);
    return;
   }
  }
  /* ٢٨ ديسمبر: بوت بريس بقى بعد الموديل وقبل النت (شيلناه من هنا) */

  if(_nl){stat('');showBooks(_nl);return;}
  /* السؤال فيه كود معيار صريح: مش محتاجين matcher خارجي (كان بيستنى لحد ٦ ثواني ببلاش) */
  /* بنود المعيار المختار بس — معيار واحد، ومفيش خلط بين كتب */
  let ctxParts=(_kpi&&_kpi.length)?_kpi.slice(0):((_gh&&q)?askCtx(q):[]);
  if(_pickPre&&_pickPre.length&&!(_kpi&&_kpi.length)){ctxParts=_pickPre;window.__lastPick=_pickPre[0].code;}
  if(!loc0&&q&&!file&&!_kpi.length&&String(q).length<220){const nr=lNear(q);if(nr&&nr.ans!=null&&nr.cov>=0.35){stat('');showBooks(showAnswer(nr.ans,nr.code,'راجع المعيار'));return;}}
  if(q&&!ctxParts.length&&loc0&&loc0.ans!=null){stat('');showBooks(showAnswer(loc0.ans,loc0.code,'راجع المعيار'));return;}
  /* مفيش سياق من كتب جهار: ممنوع نقفل الباب بكلمة «مش موجود في الكتب» — الموديل يقرر (كتب/إنترنت/كلام) */
  const _opts=(loc0&&loc0.opts)||askOpts(q);
  const ctx=[(!_gh?A_GEN:(_opts?optInstr(_opts):A_INSTR))].concat(ctxParts);
  stat('بسأل جهار…'); thinkTxt.textContent='بفكر… (ممكن تاخد لحد دقيقة)';
  let tok=(JSON.parse(sessionStorage.getItem('sb-xqmkrqonnjvspljbupbs-auth-token')||localStorage.getItem('sb-xqmkrqonnjvspljbupbs-auth-token')||'{}')||{}).access_token;
  /* v44: جدّد الجلسة قبل ما تخلص بدل ما المستخدم يشوف رسالة تعطيل */
  try{ if(tok&&!tokFresh(tok)){ const _t2=await tokRefresh(); if(_t2)tok=_t2; } }catch(e){}
  sent=q;qEl.value='';
  /* نداء المساعد: كاش للسؤال المتكرر + محاولة تانية بعد ثانية + backoff + رد محلي لو كله فشل (24 Dec) */
  let j=(file?null:askCacheGet(q));
  if(!j){
   let _lastE=null;
   /* ٢٩ ديسمبر: محاولة واحدة بس بسقف ١٣ ثانية — مفيش ٣ محاولات ورا بعض.
      السيرفر بيرد عادة في ٢–٦ ثواني، والباقي كان انتظار فاضي. */
   for(let _try=0;_try<2&&!j;_try++){
    const _ac=new AbortController(); const _ato=setTimeout(()=>{try{_ac.abort()}catch(e){}},13000);
    try{
     const r=await fetch(ASK_URL,{method:'POST',headers:{'Content-Type':'text/plain'},signal:_ac.signal,body:JSON.stringify({action:'ask',token:tok,q,ctx,file,aud:aud?aud.fac:'',prov:aud?aud.prov:false,books:aud?aud.ids.map(manName):[]})});
     const _jj=await r.json();
     if(_jj&&_jj.ok){j=_jj; if(!file)askCachePut(q,_jj);}
     else{
      _lastE=new Error((_jj&&_jj.e)||'notok');
      /* v44: توكن قديم → جدّد وكرر نفس السؤال مرة واحدة من غير ما المستخدم يحس */
      if(_jj&&_jj.e==='auth'&&_try===0){const _nt=await tokRefresh();if(_nt){tok=_nt;continue;}}
     }
    }catch(e){_lastE=e;}
    finally{clearTimeout(_ato);}
   }
   if(!j){try{window.__mdlDown=Date.now()+60000;}catch(e){}}
  }
  stat('');
  if(!j){
   /* سؤال برّه الكتب: مفيش سلاسل احتياطية — رد فورًا من غير أي معيار ملزوق. */
   if(!_gh){ clearTimeout(ackT);stat('');think.style.display='none';qEl.value=sent;
     ans.style.display='flex';links.style.display='none';links.innerHTML='';badge.style.display='none';
     txt.textContent='معلش، حصل تعطيل بسيط. اسأل تاني بعد لحظة.';
     pushHist('bot',txt.textContent); return; }
   /* بوت بريس: خط احتياطي بعد الموديل وقبل النت (٢٨ ديسمبر) */
   try{ const _bp2=await bpAsk(q,20000);
    if(_bp2&&_bp2.text){clearTimeout(ackT);stat('');think.style.display='none';qEl.value=sent;showChat(kpiNote(_bp2.text,_kpi));return;}
   }catch(e){}
   let _alt2=null;
   try{ _alt2=await srvAsk(q,[],tok,[],aud,true); }catch(e){_alt2=null;}
   if(_alt2){clearTimeout(ackT);stat('');think.style.display='none';qEl.value=sent;showChat(kpiNote(_alt2,_kpi));return;}
   clearTimeout(ackT);think.style.display='none';qEl.value=sent;
   ans.style.display='flex';links.style.display='none';links.innerHTML='';
   badge.style.display='none';
   txt.textContent=gapAnswer(q,3);
   pushHist('bot',txt.textContent);
   return;
  }
  if(!j.ok){
   let _alt=null;
   try{ _alt=await srvAsk(q,[],tok,[],aud,true); }catch(e){_alt=null;}
   if(_alt){clearTimeout(ackT);stat('');think.style.display='none';qEl.value=sent;showChat(kpiNote(_alt,_kpi));return;}
   clearTimeout(ackT);stat('');think.style.display='none';qEl.value=sent;txt.textContent=j.e==='auth'?'سجل دخول تاني من فضلك':'مش قادر أرد دلوقتي، جرّب تاني بعد شوية';return;
  }
  try{
   const _raw=String(j.answer||'').trim();
   if(!_raw||/^(مش موجود|غير موجود|مش متوفر)/.test(_raw)){
    /* v46: سؤال في نطاق المعايير ومفيش نص في الكتب → «مش موجود في كتب جهار» صريحة، ممنوع إجابة موديل */
    if(_gh){j.answer='مش موجود في كتب جهار.';j.source='books_none';}
    else{const _alt=await srvAsk(q,[],tok,[],aud,true);if(_alt){j.answer=_alt;j.source='chat';}}
   }
  }catch(e){}
  /* رد الكتب «غير مؤكد»: نروح للموديل بدل ما نعرض معيار ممكن يكون مش المقصود */
  try{
   if(j.ok&&j.source==='books_unconfirmed'){
    /* v46: في نطاق المعايير مفيش «رد غير مؤكد» يروح للموديل — نقولها صريحة */
    if(_gh){j.answer='مش موجود في كتب جهار.';j.source='books_none';}
    else{const _alt3=await srvAsk(q,[],tok,[],aud,true);if(_alt3){j.answer=_alt3;j.source='chat';}}
   }
  }catch(e){}
  try{ if(_kpi&&_kpi.length) j.answer=kpiNote(j.answer||'',_kpi,true); }catch(e){}
  clearTimeout(ackT);
  window.__lastSrc='model';
  const _pk=_opts?pickOpt(j.answer||'',_opts):null;
  if(_pk&&loc0&&loc0.code){ txt.textContent=showAnswer(_pk.opt.t,loc0.code); }
  else if(_pk){ txt.textContent=showAnswer(_pk.opt.t,(loc0&&loc0.code)||''); }
  else if(j.source==='books'&&j.answer&&!/مش موجود|غير موجود|مش متوفر/.test(String(j.answer).slice(0,40))){
   const ca=cleanAns(j.answer);
   if(ca&&!/مش موجود في الكتب/.test(ca)){ txt.textContent=ca; }
   else if(loc0&&loc0.ans!=null){ txt.textContent=showAnswer(loc0.ans,loc0.code,'راجع المعيار'); }
   else { txt.textContent=showAnswer(j.answer,'','راجع المعيار'); }
  }
  else if(j.answer&&String(j.answer).trim()&&!/مش موجود|غير موجود|مش متوفر/.test(String(j.answer).slice(0,40))){
   /* 26 Dec: إجابة مش من نص الكتب تظهر من غير كود معيار — الكود بس لما الرد نفسه من الكتب */
   if(j.source!=='books'){
    var _keep={};
    try{ (ctxParts||[]).forEach(function(c){ if(c&&c.code)_keep[String(c.code).toUpperCase().replace(/\s/g,'')]=1; }); }catch(e){}
    txt.textContent=stripCodes(cleanBp(j.answer),_keep); window.__lastSrc='model';
   }
   else {
    const ca2=cleanAns(j.answer);
    if(ca2&&!/مش موجود في الكتب/.test(ca2)){ txt.textContent=ca2; window.__lastSrc='model'; }
    else if(loc0&&loc0.ans!=null){ txt.textContent=showAnswer(loc0.ans,loc0.code,'راجع المعيار'); }
    else { txt.textContent=showAnswer(j.answer,'','راجع المعيار'); }
   }
  }
  else if(loc0&&loc0.ans!=null){ txt.textContent=showAnswer(loc0.ans,loc0.code,'راجع المعيار'); }
  else if(window.__lastPick&&ctxParts&&ctxParts.length){ window.__lastSrc='book'; const _c0=ctxParts[0]; txt.textContent=showAnswer(String(_c0.text||'').slice(0,900),_c0.code||window.__lastPick,'راجع المعيار'); pushHist('bot',txt.textContent); }
  else { const nr2=(!loc0&&q)?lNear(q):null; if(nr2){ window.__lastSrc='book'; txt.textContent=showAnswer(nr2.ans,nr2.code,'راجع المعيار'); } else { badge.style.display='none'; txt.textContent=gapAnswer(q,4); } pushHist('bot',txt.textContent); }
  links.style.display='none'; links.innerHTML='';
  badge.style.display='inline-block';
  if(j.source==='books'){const _kpiOnly=(_kpi&&_kpi.length&&!(ctxParts||[]).some(function(c){return c&&c.code&&!/^KPI\./.test(String(c.code));}));badge.className='askBadge books';badge.textContent=_kpiOnly?'دليل مؤشرات الأداء':'من كتب جهار'}else if(j.source==='books_unconfirmed'){badge.className='askBadge';badge.style.display='inline-block';badge.textContent='غير مؤكد'}else if(j.source==='books_none'){badge.className='askBadge';badge.style.display='inline-block';badge.textContent='مش في الكتب'}
  else if(j.source==='chat'){badge.className='askBadge chat';badge.textContent='مساعد جهار'}
  else if(j.source==='internet'){
   badge.className='askBadge net';badge.textContent='من الإنترنت';
   if(j.links&&j.links.length){links.style.display='block';links.innerHTML='<b>المصادر:</b><br>'+j.links.map((l,i)=>`${i+1}. <a href="${l.url}" target="_blank" rel="noopener">${l.title||l.url}</a>`).join('<br>');}
  }else{
   badge.style.display='none';
   txt.textContent='مش قادر أرد على ده دلوقتي. جرّب تصيغ السؤال بطريقة تانية، أو اكتب كود المعيار اللي تقصده (زي IPC.05) وأنا أدور عليه.';
  }
  ans.style.display='flex';
 }catch(e){try{if(!(e&&e.name==='AbortError'))window.__mdlDown=Date.now()+60000;}catch(_md){}think.style.display='none';stat('');try{qEl.value=sent;ans.style.display='flex';links.style.display='none';links.innerHTML='';const _cx=(q?askCtx(q):[]);const _top=_cx&&_cx.length?_cx[0]:null;if(_top&&_top.code){window.__lastSrc='book';badge.style.display='inline-block';badge.className='askBadge books';badge.textContent='من كتب جهار';txt.textContent=((e&&e.name==='AbortError')?'السؤال أخد وقت أطول من اللازم':'مش قادر أوصل للمساعد دلوقتي')+' — راجع المعيار بنفسك ('+_top.code+'):\n'+String(_top.text||'').slice(0,500);}else{badge.style.display='none';txt.textContent=gapAnswer(q,5);}pushHist('bot',txt.textContent);}catch(_e){}}
 finally{clearTimeout(ackT);try{clearTimeout(_thinkSafe);}catch(e){}think.style.display='none';}
}

/* ---------- exports ---------- */
try{window.__askCtx=askCtx;window.__aRank=aRank;}catch(e){}
function mkPdf(pages){
 const enc=new TextEncoder(); const chunks=[]; const offsets=[]; let pos=0;
 const push=u8=>{chunks.push(u8);pos+=u8.length};
 const pushStr=t=>push(enc.encode(t));
 const addObj=(n,body,stream)=>{offsets[n]=pos;
  if(stream){pushStr(n+" 0 obj\n"+body+"\nstream\n");push(stream);pushStr("\nendstream\nendobj\n");}
  else{pushStr(n+" 0 obj\n"+body+"\nendobj\n");}};
 pushStr("%PDF-1.4\n");
 const kids=pages.map((_,i)=>(3+3*i)+" 0 R").join(" ");
 addObj(1,"<< /Type /Catalog /Pages 2 0 R >>");
 addObj(2,"<< /Type /Pages /Kids ["+kids+"] /Count "+pages.length+" >>");
 pages.forEach((p,i)=>{
  const pageNo=3+3*i,contNo=4+3*i,imgNo=5+3*i;
  addObj(pageNo,"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 "+p.w+" "+p.h+"] /Resources << /XObject << /Im0 "+imgNo+" 0 R >> >> /Contents "+contNo+" 0 R >>");
  const content="q\n"+p.w+" 0 0 "+p.h+" 0 0 cm\n/Im0 Do\nQ\n";
  addObj(contNo,"<< /Length "+content.length+" >>",enc.encode(content));
  addObj(imgNo,"<< /Type /XObject /Subtype /Image /Width "+p.w+" /Height "+p.h+" /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length "+p.jpeg.length+" >>",p.jpeg);
 });
 const xrefPos=pos;
 let xref="xref\n0 "+offsets.length+"\n0000000000 65535 f \n";
 for(let i=1;i<offsets.length;i++){xref+=String(offsets[i]).padStart(10,"0")+" 00000 n \n";}
 pushStr(xref);
 pushStr("trailer\n<< /Size "+offsets.length+" /Root 1 0 R >>\nstartxref\n"+xrefPos+"\n%%EOF\n");
 const total=chunks.reduce((a,c)=>a+c.length,0); const out=new Uint8Array(total); let o=0;
 for(const c of chunks){out.set(c,o);o+=c.length;}
 return out;
}
function pdfPages(){
 const body=document.getElementById('askText').textContent||'';
 const badge=document.getElementById('askBadge').textContent||'';
 const lk=document.getElementById('askLinks');
 const links=(lk&&lk.style.display!=='none')?(lk.innerText||''):'';
 const W=1240,H=1754,pad=90,lineH=46;
 const cv=document.createElement('canvas'); cv.width=W; cv.height=H;
 const c=cv.getContext('2d');
 const pages=[];
 function newPage(first){
  c.fillStyle='#fff'; c.fillRect(0,0,W,H);
  c.fillStyle='#0f3270'; c.fillRect(0,0,W,110);
  c.fillStyle='#d9a521'; c.fillRect(0,110,W,8);
  c.fillStyle='#fff'; c.font='bold 34px Tahoma'; c.direction='rtl'; c.textAlign='right';
  c.fillText('اسأل مع جهار - إدارة سلامة المرضى بمطروح',W-pad,70);
  if(first){
   c.fillStyle='#667'; c.font='24px Tahoma'; c.textAlign='right';
   c.fillText(badge+'  -  '+new Date().toLocaleString('ar-EG'),W-pad,170);
  }
  return first?210:170;
 }
 let y=newPage(true);
 c.fillStyle='#16294d'; c.font='28px Tahoma'; c.direction='rtl'; c.textAlign='right';
 const words=body.split(/\s+/); let line='';
 const flush=()=>{
  if(!line)return;
  if(y>H-pad){ pages.push({jpeg:jpegOf(cv),w:W,h:H}); y=newPage(false); c.fillStyle='#16294d'; c.font='28px Tahoma'; c.direction='rtl'; c.textAlign='right'; }
  c.fillText(line,W-pad,y); y+=lineH; line='';
 };
 for(const w of words){
  const t=line?line+' '+w:w;
  if(c.measureText(t).width>W-2*pad){flush();line=w;} else line=t;
 }
 flush();
 if(links){
  y+=20;
  if(y>H-pad){pages.push({jpeg:jpegOf(cv),w:W,h:H}); y=newPage(false);}
  c.fillStyle='#667'; c.font='22px Tahoma';
  for(const ln of links.split('\n')){
   if(y>H-pad){pages.push({jpeg:jpegOf(cv),w:W,h:H}); y=newPage(false);}
   c.fillText(ln.slice(0,110),W-pad,y); y+=34;
  }
 }
 c.fillStyle='#99a'; c.font='20px Tahoma'; c.textAlign='left';
 c.fillText('psm-matrouh.github.io',pad,H-40);
 pages.push({jpeg:jpegOf(cv),w:W,h:H});
 return pages;
}
function jpegOf(cv){
 const b64=cv.toDataURL('image/jpeg',0.92).split(',')[1];
 const bin=atob(b64); const u=new Uint8Array(bin.length);
 for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
 return u;
}
function exportPdf(){
 try{
  const pages=pdfPages();
  const bytes=mkPdf(pages);
  let bin=''; const CH=0x8000;
  for(let i=0;i<bytes.length;i+=CH)bin+=String.fromCharCode.apply(null,bytes.subarray(i,i+CH));
  window.__lastPdfB64=btoa(bin);
  const blob=new Blob([bytes],{type:'application/pdf'});
  const a=document.createElement('a');
  a.href=URL.createObjectURL(blob); a.download='ask-gahar.pdf'; a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),5000);
  stat('تم تحميل ملف PDF ('+pages.length+' صفحة)');
 }catch(e){ stat('تعذر إنشاء PDF - جرب تحميل صورة'); }
}
function exportPng(){
 const body=ov.querySelector('#askText').textContent;
 const badge=ov.querySelector('#askBadge').textContent;
 const W=900,pad=36,lineH=30;
 const cv=document.createElement('canvas');
 const meas=cv.getContext('2d'); meas.font='16px Tahoma';
 const words=body.split(/\s+/); const lines=[]; let cur='';
 for(const wd of words){const t=cur?cur+' '+wd:wd; if(meas.measureText(t).width>W-2*pad){lines.push(cur);cur=wd;}else cur=t;}
 if(cur)lines.push(cur);
 const H=pad+50+30+lines.length*lineH+pad+40;
 cv.width=W; cv.height=H;
 const c=cv.getContext('2d');
 c.fillStyle='#fff'; c.fillRect(0,0,W,H);
 c.fillStyle='#0f3270'; c.fillRect(0,0,W,64);
 c.fillStyle='#d9a521'; c.fillRect(0,64,W,5);
 c.fillStyle='#fff'; c.font='bold 20px Tahoma'; c.direction='rtl'; c.textAlign='right';
 c.fillText('📚 اسأل مع جهار — إدارة سلامة المرضى بمطروح',W-pad,40);
 c.fillStyle='#667'; c.font='13px Tahoma';
 c.fillText(badge+' — '+new Date().toLocaleString('ar-EG'),W-pad,100);
 c.fillStyle='#16294d'; c.font='16px Tahoma';
 lines.forEach((l,i)=>c.fillText(l,W-pad,100+30+(i+1)*lineH));
 c.fillStyle='#99a'; c.font='11px Tahoma'; c.textAlign='left';
 c.fillText('psm-matrouh.github.io',pad,H-14);
 cv.toBlob(b=>{
  const a=document.createElement('a');
  a.href=URL.createObjectURL(b); a.download='ask-gahar.png'; a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),4000);
 });
}

try{window.__topicDbg=function(q){try{const t=topicOf(q);const cs=t?topicCodes(t,q):[];const a=topicAnswer(q);return JSON.stringify({label:t?t.label:null,codes:cs.map(function(x){return x.code}),ok:!!a,head:a?a.slice(0,60):null});}catch(e){return 'ERR '+e.message;}};}catch(e){}
try{window.__askLocal={load:loadIdx,rank:aRank,ctx:askCtx,aud:audience,answer:localAnswer,try:localTry,idx:function(){return IDX;},norm:normAr,parse:lParseQ,setRank:function(v){L_RK_K=+v||0;},setClf:lClfSet,setW:function(v){L_CLF_W=+v||0;},setCodeW:function(o){Object.assign(L_CW,o||{});},setAbs:function(w,t,w2){L_ABS_W=+w;if(t!=null)L_NONE_T=+t;if(w2!=null)L_ABS2_W=+w2;},setT:function(v){L_CLF_T=+v||0.45;},splitQ:splitQuestions,clean:cleanAns,meta:lCodeMeta,cosf:lCodeScore,clf:lCodeClauses,score:lScoreText};}catch(e){}
})();


/* PSM offline library cache (IndexedDB) v1
   Keeps a copy of the static GAHAR library so it can be read with no network:
     gahar-index.json      -> structure + titles (its "updated" is the version stamp)
     gahar-search.json     -> searchable text per standard
     gahar-std/<CODE>.json -> full text per standard
   Nothing here touches Supabase or any account: it is the same public snapshot
   the library already reads. */
(function(){
  var DB='psm_off', KV='kv', SS='std';
  var dbp=null, building=null;

  function open(){
    if(dbp) return dbp;
    dbp=new Promise(function(res,rej){
      if(!('indexedDB' in window)) return rej(new Error('no-indexeddb'));
      var r;
      try{ r=indexedDB.open(DB); }catch(e){ return rej(e); }  /* من غير رقم نسخة: يفتح الموجود بأي نسخة، وينشئ جديد لو مفيش */
      r.onupgradeneeded=function(){ var d=r.result; if(!d.objectStoreNames.contains(KV)) d.createObjectStore(KV); if(!d.objectStoreNames.contains(SS)) d.createObjectStore(SS); };
      r.onsuccess=function(){
        var d=r.result;
        /* قاعدة موجودة من غير المخازن (اتفتحت من مكان تاني من غير نسخة) -> نرفع النسخة مرة واحدة بدل ما المكتبة تفضل واقفة */
        if(!d.objectStoreNames.contains(KV)||!d.objectStoreNames.contains(SS)){
          var v=d.version+1; try{ d.close(); }catch(e){}
          var r2; try{ r2=indexedDB.open(DB,v); }catch(e){ return rej(e); }
          r2.onupgradeneeded=function(){ var d2=r2.result; if(!d2.objectStoreNames.contains(KV)) d2.createObjectStore(KV); if(!d2.objectStoreNames.contains(SS)) d2.createObjectStore(SS); };
          r2.onsuccess=function(){ res(r2.result); };
          r2.onerror=function(){ rej(r2.error||new Error('idb-open2')); };
          return;
        }
        res(d);
      };
      r.onerror=function(){ rej(r.error||new Error('idb-open')); };
    });
    return dbp;
  }
  function st(name,mode){ return open().then(function(d){ return d.transaction(name,mode).objectStore(name); }); }
  function get(name,k){
    return st(name,'readonly').then(function(s){ return new Promise(function(res,rej){ var q=s.get(k); q.onsuccess=function(){res(q.result)}; q.onerror=function(){rej(q.error)}; }); });
  }
  function put(name,k,v){
    return st(name,'readwrite').then(function(s){ return new Promise(function(res,rej){ var q=s.put(v,k); q.onsuccess=function(){res(true)}; q.onerror=function(){rej(q.error)}; }); });
  }
  function j(u,fresh){
    return fetch(u,fresh?{cache:'no-store'}:undefined).then(function(r){ if(!r.ok) throw new Error(u+' HTTP '+r.status); return r.json(); });
  }

  /* build(cb): make sure the stored copy matches the published snapshot.
     cb(done,total) is called as each standard lands. Returns
     {idx, stamp, n, fail, cached}. */
  function build(cb){
    if(building){
      return building.then(function(v){ if(cb) try{cb(v.n,v.n)}catch(e){} return v; });
    }
    var p=j('gahar-index.json?t='+Date.now(),true).then(function(idx){
      if(!idx||!idx.standards||!idx.standards.length) throw new Error('bad-index');
      return get(KV,'stamp').then(function(meta){
        /* النسخة المحفوظة تعتبر كاملة بس لو كل معايير الفهرس نزلت فعلًا:
           قبل كده كان أي فشل في التنزيل بيتحفظ ويكمّل للأبد لحد ما الفهرس يتغير. */
        if(meta && meta.stamp===idx.updated && meta.fail===0 && meta.n===idx.standards.length){
          return {idx:idx, stamp:meta.stamp, n:meta.n, fail:0, cached:true};
        }
        return j('gahar-search.json?v='+encodeURIComponent(idx.updated),true).then(function(srch){
          var codes=idx.standards.map(function(s){ return s.id; });
          var i=0, done=0, fail=0;
          function lane(){
            if(i>=codes.length) return Promise.resolve();
            var c=codes[i++];
            return j('gahar-std/'+encodeURIComponent(c)+'.json?v='+encodeURIComponent(idx.updated),true)
              .then(function(d){ return put(SS,c,d).then(function(){ done++; if(cb) try{cb(done,codes.length)}catch(e){} }); })
              .catch(function(){ fail++; if(cb) try{cb(done,codes.length)}catch(e){} })
              .then(lane);
          }
          var lanes=[]; for(var k=0;k<6;k++) lanes.push(lane());
          return Promise.all(lanes).then(function(){
            return put(KV,'idx',idx)
              .then(function(){ return put(KV,'srch',srch); })
              .then(function(){ return put(KV,'stamp',{stamp:idx.updated,n:done,fail:fail,at:new Date().toISOString()}); })
              .then(function(){ return {idx:idx,stamp:idx.updated,n:done,fail:fail,cached:false}; });
          });
        });
      });
    });
    building=p;
    var clear=function(){ if(building===p) building=null; };
    p.then(clear,clear);
    return p;
  }

  /* load(): what the page can draw right now, with no network. */
  function load(){
    return Promise.all([get(KV,'idx'),get(KV,'srch'),get(KV,'stamp')]).then(function(a){
      return {idx:a[0]||null, srch:a[1]||null, stamp:(a[2]&&a[2].stamp)||null, n:(a[2]&&a[2].n)||0};
    });
  }

  /* stdFresh: نسخة الشبكة لنفس المعيار (لو متصل) — بتحفظها وتعيدها، عشان أي تحديث
     للبيانات يوصل من غير ما نعتمد على طابع الفهرس لوحده. */
  function stdFresh(c,stamp){
    if(!navigator.onLine) return Promise.resolve(null);
    return j('gahar-std/'+encodeURIComponent(c)+'.json?v='+encodeURIComponent(stamp||'')+'&t='+Date.now(),true)
      .then(function(d){ if(!d||!d.text) return null; return put(SS,c,d).then(function(){ return d; }); })
      .catch(function(){ return null; });
  }
  window.PSMOFF={build:build, load:load, stdGet:function(c){ return get(SS,c); }, stdFresh:stdFresh, clear:function(){ try{ indexedDB.deleteDatabase(DB); }catch(e){} }};
})();

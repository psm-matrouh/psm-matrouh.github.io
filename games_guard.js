/* حماية صفحات الألعاب: الحساب اللي اللعبة مقفولة عليه يترجع للرئيسية حتى لو فتح اللينك مباشرة */
(function(){
  var URL='https://xqmkrqonnjvspljbupbs.supabase.co';
  var KEY='sb_publishable_Sl-pO2_QLOlRQxvUgmw57Q_MQkUKYM_';
  var MAP={'spot.html':'g_spot','survival.html':'g_surv','quiz-play.html':'g_quiz','quiz.html':'g_quiz','mahkama-play.html':'g_mahk','mahkama.html':'g_mahk'};
  try{
    var page=(location.pathname.split('/').pop()||'').toLowerCase();
    var need=MAP[page]; if(!need) return;
    var raw=localStorage.getItem('sb-xqmkrqonnjvspljbupbs-auth-token');
    if(!raw) return;
    var st=JSON.parse(raw)||{};
    var tok=st.access_token||(st.currentSession&&st.currentSession.access_token);
    var uid=st.user&&st.user.id;
    if(!tok||!uid) return;
    fetch(URL+'/rest/v1/profiles?select=role,modules&id=eq.'+uid,{headers:{apikey:KEY,Authorization:'Bearer '+tok}})
      .then(function(r){return r.json()})
      .then(function(a){
        var p=a&&a[0]; if(!p) return;
        if(p.role==='master_admin'||p.role==='super_admin') return;
        var mods=Array.isArray(p.modules)?p.modules:[];
        if(mods.indexOf(need)<0){
          try{ document.documentElement.style.visibility='hidden'; }catch(e){}
          location.replace('quality.html#home');
        }
      }).catch(function(){});
  }catch(e){}
})();

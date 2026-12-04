(function(){
  'use strict';
  window.createReading538=function(api){
    const {getData,save,navigate,escapeHtml:esc,speak}=api;
    let revealed=false,view='cards',query='';
    const pack=()=>window.READING538_PACK;
    function state(){const d=getData();d.reading538||={tier:'all',filter:'all',direction:'forward',positions:{},progress:{}};return d.reading538;}
    const key=()=>[state().tier,state().filter,state().direction].join(':');
    const rows=()=>pack().rows.filter(r=>(state().tier==='all'||String(r.tier)===state().tier)&&(state().filter==='all'||state().filter==='difficult'&&state().progress[r.id]?.result==='difficult'||state().filter==='new'&&!state().progress[r.id]));
    const current=()=>rows().find(r=>r.id===state().positions[key()])||rows()[0];
    function update(){save();navigate('reading538');}
    function move(step){const rs=rows(),r=current(),i=rs.indexOf(r);if(i+step>=0&&i+step<rs.length){state().positions[key()]=rs[i+step].id;revealed=false;update();}}
    function render(){
      const s=state(),rs=rows(),r=current(),index=rs.indexOf(r),learned=pack().rows.filter(r=>s.progress[r.id]).length,difficult=pack().rows.filter(r=>s.progress[r.id]?.result==='difficult').length;
      const filtered=rs.filter(r=>(r.word+' '+r.meaning+' '+r.replacements).toLowerCase().includes(query.toLowerCase()));
      return `<section class="page lc-page r538-page"><header class="lc-heading"><div><p class="lc-eyebrow">独立阅读词库</p><h1>阅读538 · 同义替换专项</h1><p>只练这份资料，不混入其他阅读词汇 · 已练 ${learned} / ${pack().count} 组 · 难词 ${difficult} 组</p></div><button class="button" data-route="study">返回今日背词</button></header>
      <div class="r538-info">按原PDF整理为 ${pack().count} 组考点词及其替换表达，保留第1类20组、第2类100组、第3类256组。“538”是资料名称中的词汇总量，不是538张词卡。进度单独保存，并随当前学习账号同步。</div>
      <div class="r538-controls"><label>资料分组<select id="r538Tier">${[['all','全部三类（仅本资料）'],['1','第1类 · 20组'],['2','第2类 · 100组'],['3','第3类 · 256组']].map(([v,t])=>`<option value="${v}" ${s.tier===v?'selected':''}>${t}</option>`).join('')}</select></label><label>练习范围<select id="r538Filter">${[['all','全部考点'],['new','尚未练习'],['difficult','只练难词']].map(([v,t])=>`<option value="${v}" ${s.filter===v?'selected':''}>${t}</option>`).join('')}</select></label><label>回忆方向<select id="r538Direction"><option value="forward" ${s.direction==='forward'?'selected':''}>考点词 → 替换表达</option><option value="reverse" ${s.direction==='reverse'?'selected':''}>替换表达 → 考点词</option></select></label></div>
      <div class="lc-actions"><button class="button ${view==='cards'?'primary':''}" data-r538="cards">翻卡背诵</button><button class="button ${view==='list'?'primary':''}" data-r538="list">查看本资料词表</button></div>
      ${view==='list'?`<label class="r538-search">搜索本资料<input id="r538Search" type="search" value="${esc(query)}" placeholder="输入英文、中文或替换表达"></label><div class="r538-list">${filtered.map(x=>`<article><div><strong>${esc(x.word)}</strong><span>${esc(x.meaning)}</span><p>${esc(x.replacements)}</p><small>第${x.tier}类 · PDF第${x.page}页</small></div><button class="button" data-r538-open="${x.id}">练这组</button></article>`).join('')||'<p>当前范围没有匹配词条。</p>'}</div>`:!r?'<div class="r538-empty"><h2>当前范围已练完或暂无难词</h2><p>可以切换“全部考点”继续复习；已完成的记录会保留。</p></div>':`<article class="r538-card"><div class="r538-card-top"><span>第${r.tier}类 · PDF第${r.page}页</span><strong>${index+1} / ${rs.length}</strong></div><small>${s.direction==='forward'?'考点词':'原表替换／关联表达'}</small><h2>${esc(s.direction==='forward'?r.word:r.replacements)}</h2><button class="button" data-r538-speak="${esc(s.direction==='forward'?r.word:r.replacements)}">听发音</button><p class="r538-prompt">${s.direction==='forward'?'试着说出另一种英文表达，再翻卡核对。':'回想它对应的考点词，再翻卡核对。'}</p>${revealed?`<div class="r538-reveal"><small>${s.direction==='forward'?'替换／关联表达':'对应考点词'}</small><h3>${esc(s.direction==='forward'?r.replacements:r.word)}</h3><p>${esc(r.meaning)}</p><button class="button" data-r538-speak="${esc(s.direction==='forward'?r.replacements:r.word)}">听答案发音</button><p class="r538-caution">${esc(r.note)}</p></div><div class="lc-actions"><button class="button" data-r538="difficult">还不熟 · 加入难词</button><button class="button primary" data-r538="remembered">记住了 · 下一组</button></div>`:'<button class="button primary" data-r538="reveal">显示答案</button>'}<div class="r538-navigation"><button class="button" data-r538="prev" ${index===0?'disabled':''}>上一组</button><span>${s.progress[r.id]?s.progress[r.id].result==='difficult'?'已标记难词':'已练习':'未练习'}</span><button class="button" data-r538="next" ${index===rs.length-1?'disabled':''}>下一组</button></div></article>`}</section>`;
    }
    document.addEventListener('click',e=>{
      const open=e.target.closest('[data-r538-open]');if(open){view='cards';state().positions[key()]=open.dataset.r538Open;revealed=false;update();return;}
      const audio=e.target.closest('[data-r538-speak]');if(audio){speak(audio.dataset.r538Speak);return;}
      const b=e.target.closest('[data-r538]');if(!b)return;const action=b.dataset.r538;
      if(action==='reveal'){revealed=true;navigate('reading538');return;}
      if(action==='cards'||action==='list'){view=action;revealed=false;navigate('reading538');return;}
      if(action==='prev'||action==='next'){move(action==='prev'?-1:1);return;}
      if(action==='difficult'||action==='remembered'){
        const rs=rows(),r=current();if(!r||!revealed)return;const next=rs[rs.indexOf(r)+1],old=state().progress[r.id];
        state().progress[r.id]={result:action,reviews:(old?.reviews||0)+1,at:Date.now()};
        if(next)state().positions[key()]=next.id;
        revealed=false;update();
      }
    });
    document.addEventListener('change',e=>{
      const field={r538Tier:'tier',r538Filter:'filter',r538Direction:'direction'}[e.target.id];
      if(field){state()[field]=e.target.value;revealed=false;update();}
    });
    document.addEventListener('input',e=>{if(e.target.id==='r538Search'){query=e.target.value;const start=e.target.selectionStart;navigate('reading538');const input=document.getElementById('r538Search');input.focus();input.setSelectionRange(start,start);}});
    return {render};
  };
})();
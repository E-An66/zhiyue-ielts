(function(){
 'use strict';
 const packs=new Map();let clipUrl=null,attempt=0;
 const base=new URL('.',document.currentScript.src);
 function cancel(){attempt++;if(clipUrl){URL.revokeObjectURL(clipUrl);clipUrl=null;}}
 window.stopAuditedPronunciation=cancel;
 window.playAuditedPronunciation=async function(player,word,rate,valid,complete,status,failed){
   cancel();const token=attempt,entry=window.DICTATION_AUDIO_V2?.[word];
   if(!entry){failed('这个词的音频尚未就绪，请先核对词典英音。');return;}
   player.pause();player.onended=player.onerror=null;status('正在加载英式合成音…');
   try{
     if(!packs.has(entry.file)){
       const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000);
       const request=fetch(new URL(entry.file,base),{signal:controller.signal}).finally(()=>clearTimeout(timer)).then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.arrayBuffer();}).catch(e=>{packs.delete(entry.file);throw e;});packs.set(entry.file,request);
     }
     const data=await packs.get(entry.file);
     if(token!==attempt||!valid())return;
     if(entry.offset<0||entry.length<1000||entry.offset+entry.length>data.byteLength)throw Error('invalid clip');
     clipUrl=URL.createObjectURL(new Blob([data.slice(entry.offset,entry.offset+entry.length)],{type:'audio/mpeg'}));
     player.src=clipUrl;player.playbackRate=rate;player.preservesPitch=true;
     player.onended=()=>{if(token===attempt&&valid())complete();};
     player.onerror=()=>{if(token===attempt&&valid())failed('本站音频未能播放，请点击重试。');};
     status('正在播放英式合成音（完整词／词组）');
     await player.play();
   }catch(e){if(token===attempt&&valid())failed(e.name==='NotAllowedError'?'请点击播放按钮开始，浏览器阻止了自动播放。':'本站音频未能加载，请点击重试。');}
 };
})();
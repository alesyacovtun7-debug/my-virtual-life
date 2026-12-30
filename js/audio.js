'use strict';
// A single media element prevents overlap. Local Kokoro clips also work over file://.
const voice=(()=>{
  const player=new Audio(),api=window.speechSynthesis;
  player.preload='none';
  let generation=0,active=false;
  function stop(){
    ++generation;player.pause();player.onended=player.onerror=null;
    if(api?.speaking)api.cancel();active=false;
    const b=document.querySelector('[data-do="listenDay"]');
    if(b)b.textContent='Listen to my day';
  }
  function say(text,manual=false,end,character=false){
    stop();
    if(!options.sound&&!manual)return;
    const token=generation;
    const queue=Array.isArray(text)?text.slice():[text];
    const lookup=s=>s.toLowerCase().replace(/[.!?]$/,'');
    active=true;
    function next(){
      if(token!==generation)return;
      if(!queue.length){active=false;end?.();return}
      const line=queue.shift(),k=lookup(line),boy=character&&run&&!run.profile.girl;
      const src=(boy&&clips['boy/'+k])||clips[k];
      let failed=false;
      function fallback(){
        if(failed||token!==generation)return;failed=true;
        const v=api?.getVoices().find(v=>/^en[-_]US/i.test(v.lang));
        if(!api||!v){active=false;end?.();if(manual)notify('Audio unavailable. Read the text instead.');return}
        const u=new SpeechSynthesisUtterance(line);
        u.voice=v;u.lang='en-US';u.rate=options.slow?.7:.91;
        u.onend=next;u.onerror=()=>{if(token===generation){active=false;end?.()}};
        api.speak(u);
      }
      if(!src){fallback();return}
      player.onended=next;player.onerror=fallback;
      player.src='assets/audio/'+src;player.playbackRate=options.slow?.78:1;player.preservesPitch=true;
      player.play().catch(fallback);
    }
    next();
  }
  return {say,stop,get active(){return active}};
})();


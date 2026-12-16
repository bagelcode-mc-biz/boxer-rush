// No session or save exists during the story. A valid level-one, backup, or legacy save skips it.
function startWithOpening(startGame){
 const opening=$('opening');
 if(s!==initialPlayer){
  opening.remove();
  startGame();
  return;
 }
 const pages=[...opening.querySelectorAll('.page')],last=pages.length-1;
 const forward=$('nextPage'),back=$('lastPage'),skip=$('skipPages'),begin=$('startRound');
 let shown=0,unlock,touch=null;
 document.querySelector('main').inert=true;
 document.body.append(opening);
 for(const image of opening.querySelectorAll('[data-art]'))image.src=assets[image.dataset.art];
 opening.hidden=false;

 function turnTo(index){
  if(index<0||index>last||index===shown||opening.inert)return;
  const keyboard=opening.contains(document.activeElement)&&document.activeElement.matches(':focus-visible');
  clearTimeout(unlock);
  pages[shown].hidden=true;
  shown=index;
  opening.dataset.step=String(index+1);
  pages[index].hidden=false;
  forward.hidden=skip.hidden=index===last;
  back.hidden=index===0;
  begin.hidden=index!==last;
  if(index===last){
   // A second tap meant for the last line must not start the game.
   begin.disabled=true;
   unlock=setTimeout(()=>{
    begin.disabled=false;
    if(keyboard)begin.focus({preventScroll:true});
   },240);
  }else if(keyboard)forward.focus({preventScroll:true});
 }
 forward.onclick=()=>turnTo(shown+1);
 skip.onclick=()=>turnTo(last);
 back.onclick=()=>turnTo(shown-1);
 opening.addEventListener('touchstart',event=>{
  touch=event.touches.length===1&&!event.target.closest('#startRound, .opNav')?event.touches[0]:null;
 },{passive:true});
 opening.addEventListener('touchend',event=>{
  if(!touch)return;
  const dx=event.changedTouches[0].clientX-touch.clientX,dy=event.changedTouches[0].clientY-touch.clientY;
  touch=null;
  if(Math.abs(dx)>52&&Math.abs(dx)>Math.abs(dy)*1.6){
   event.preventDefault();
   turnTo(shown+(dx<0?1:-1));
  }
 },{passive:false});
 opening.addEventListener('touchcancel',()=>{touch=null});
 function storyKey(event){
  if(event.altKey||event.ctrlKey||event.metaKey)return;
  if(event.key==='ArrowLeft')turnTo(shown-1);
  else if(event.key==='ArrowRight')turnTo(shown+1);
  else if(event.key==='Escape')turnTo(last);
  else if(event.key==='Enter'||event.key===' '){
   if(!event.repeat){
    if(document.activeElement!==document.body)return;
    if(shown===last)begin.click();else turnTo(shown+1);
   }
  }else return;
  event.preventDefault();
 }
 document.addEventListener('keydown',storyKey);
 begin.onclick=event=>{
  if(shown!==last||opening.inert||begin.disabled)return;
  event.stopPropagation();
  document.removeEventListener('keydown',storyKey);
  opening.inert=true;
  begin.textContent='전투 준비 중…';
  // A second tab may have started a session while this one was still reading.
  s=readPlayer();
  startGame();
 };
}

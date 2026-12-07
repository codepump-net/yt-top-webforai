
(() => {
 const b=document.querySelector('#copy-article'),a=document.querySelector('#copy-zone article'),msg=document.querySelector('#copy-status');
 if(!b||!a||!msg)return;
 b.hidden=false;
 const select=()=>{const range=document.createRange();range.selectNodeContents(a);const s=window.getSelection();s.removeAllRanges();s.addRange(range);};
 b.addEventListener('click',async()=>{
   if(navigator.clipboard&&window.ClipboardItem){
     try{
       const payload=new ClipboardItem({'text/html':new Blob([a.outerHTML],{type:'text/html'}),'text/plain':new Blob([a.innerText],{type:'text/plain'})});
       await navigator.clipboard.write([payload]);msg.textContent='본문을 복사했습니다.';return;
     }catch(_){}
   }
   select();
   try{if(document.execCommand('copy')){msg.textContent='본문을 복사했습니다.';return;}}catch(_){}
   msg.textContent='본문을 선택했습니다. Ctrl+C 또는 Command+C로 복사해 주세요.';
 });
})();

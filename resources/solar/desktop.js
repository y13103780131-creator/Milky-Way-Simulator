'use strict';
// The desktop host writes PNG files beside the application; normal web use is unchanged.
(()=>{
 if(window.parent!==window&&new URLSearchParams(location.search).get('embedded')==='galaxy'){
  const exit=document.getElementById('desktopExit');
  exit.classList.remove('desktop-exit');
  const fullscreen=document.getElementById('desktopFullscreen');
  const fullscreenLabel=document.getElementById('desktopFullscreenLabel');
  const isDesktop=Boolean(window.chrome&&window.chrome.webview);
  if(!isDesktop){
   exit.hidden=true;
   fullscreenLabel.textContent='进入全屏';
   fullscreen.setAttribute('aria-label','进入全屏');
  }
  const send=message=>window.parent.postMessage(message,location.origin);
  const back=document.createElement('button');
  back.id='returnToGalaxy';
  back.type='button';
  back.className='hud-toggle';
  back.textContent='返回银河航图';
  back.id='returnGalaxy';
  document.querySelector('header .view-location').prepend(back);
  back.addEventListener('click',()=>send('galaxy:closeSolar'));
  fullscreen.addEventListener('click',()=>send('galaxy:toggleFullscreen'));
  exit.addEventListener('click',()=>send('galaxy:exit'));
  window.addEventListener('message',event=>{
   if(event.source!==window.parent||event.origin!==location.origin||event.data?.type!=='galaxy:solar-hud')return;
   if(typeof event.data.desktop==='boolean')exit.hidden=!event.data.desktop;
   if(typeof event.data.fullscreenAvailable==='boolean')fullscreen.hidden=!event.data.fullscreenAvailable;
   const label=event.data.fullscreen?'退出全屏':'进入全屏';
   fullscreenLabel.textContent=label;
   fullscreen.setAttribute('aria-label',label);
  });
  send('galaxy:solar-ready');
  window.saveEmbeddedSolarScreenshot=blob=>{
   const url=URL.createObjectURL(blob);
   const link=document.createElement('a');
   link.href=url;
   link.download='solar-system-'+new Date().toISOString().replace(/[:.]/g,'-')+'.png';
   document.body.appendChild(link);
   link.click();
   link.remove();
   setTimeout(()=>URL.revokeObjectURL(url),10000);
  };
  return;
 }
 if(!window.chrome||!window.chrome.webview){
  const exit=document.getElementById('desktopExit');
  if(exit)exit.hidden=true;
  const fullscreen=document.getElementById('desktopFullscreen');
  const fullscreenLabel=document.getElementById('desktopFullscreenLabel');
  const supported=Boolean(document.fullscreenEnabled||document.webkitFullscreenEnabled);
  if(fullscreen&&fullscreenLabel){
   if(!supported){
    fullscreen.hidden=true;
   }else{
    const isFull=()=>Boolean(document.fullscreenElement||document.webkitFullscreenElement);
    const syncFull=()=>{
     const label=isFull()?'退出全屏':'进入全屏';
     fullscreenLabel.textContent=label;
     fullscreen.setAttribute('aria-label',label);
    };
    syncFull();
    fullscreen.addEventListener('click',()=>{
     const op=isFull()
      ?(document.exitFullscreen||document.webkitExitFullscreen)?.call(document)
      :(document.documentElement.requestFullscreen||document.documentElement.webkitRequestFullscreen)?.call(document.documentElement);
     op?.catch?.(()=>{});
    });
    document.addEventListener('fullscreenchange',syncFull);
    document.addEventListener('webkitfullscreenchange',syncFull);
   }
  }
  return;
 }
 const nativeFetch=window.fetch.bind(window);let pending=null;
 window.chrome.webview.addEventListener('message',event=>{if(typeof event.data!=='string')return;if(event.data.startsWith('FULLSCREEN|')){const full=event.data==='FULLSCREEN|1';document.getElementById('desktopFullscreenLabel').textContent=full?'退出全屏':'进入全屏';document.getElementById('desktopFullscreen').setAttribute('aria-label',full?'退出全屏':'进入全屏');return}if(!pending||!event.data.startsWith('OK|')&&!event.data.startsWith('ERR|'))return;const task=pending;pending=null;clearTimeout(task.timer);if(event.data.startsWith('OK|'))task.resolve(new Response(JSON.stringify({name:event.data.slice(3)}),{status:200,headers:{'Content-Type':'application/json'}}));else task.reject(new Error(event.data.startsWith('ERR|')?event.data.slice(4):'桌面程序未能保存截图'));});
 document.getElementById('desktopExit').addEventListener('click',()=>window.chrome.webview.postMessage('desktop:exit'));
 document.getElementById('desktopFullscreen').addEventListener('click',()=>window.chrome.webview.postMessage('desktop:toggleFullscreen'));
 window.addEventListener('keydown',event=>{if(event.key==='F11'&&!event.repeat){event.preventDefault();event.stopPropagation();window.chrome.webview.postMessage('desktop:toggleFullscreen')}},true);
 window.fetch=(input,options)=>{if(input!=='/api/screenshot'||!options||options.method!=='POST')return nativeFetch(input,options);if(pending)return Promise.reject(new Error('截图正在保存'));return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onerror=()=>reject(new Error('读取截图失败'));reader.onload=()=>{pending={resolve,reject,timer:setTimeout(()=>{pending=null;reject(new Error('保存截图超时'))},30000)};window.chrome.webview.postMessage('screenshot:'+reader.result)};reader.readAsDataURL(options.body)});};
})();

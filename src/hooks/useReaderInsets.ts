import { useEffect } from 'react';
export function useReaderInsets() {
 useEffect(()=>{
  const root=document.querySelector('[data-reader-root]');if(!root)return;
  const observed=new Set<Element>();
  const update=()=>{
   const elements=root.querySelectorAll<HTMLElement>('[data-reader-chrome]');
   let height=0;elements.forEach(element=>{height+=element.getBoundingClientRect().height;if(!observed.has(element)){observed.add(element);resize.observe(element);}});
   document.documentElement.style.setProperty('--reader-chrome-height',`${Math.ceil(height)}px`);
   document.documentElement.style.setProperty('--reader-viewport-height',`${Math.round(window.visualViewport?.height||window.innerHeight)}px`);
  };
  const resize=new ResizeObserver(update),mutations=new MutationObserver(update);
  mutations.observe(root,{childList:true,subtree:true});window.addEventListener('resize',update);window.visualViewport?.addEventListener('resize',update);update();
  return()=>{resize.disconnect();mutations.disconnect();window.removeEventListener('resize',update);window.visualViewport?.removeEventListener('resize',update);document.documentElement.style.removeProperty('--reader-chrome-height');document.documentElement.style.removeProperty('--reader-viewport-height');};
 },[]);
}

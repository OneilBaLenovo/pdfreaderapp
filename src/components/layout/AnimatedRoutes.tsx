import { useLayoutEffect,useRef,useState,type ReactNode } from 'react';
import { Routes,useLocation } from 'react-router-dom';
import ScrollReset from '@/components/layout/ScrollReset';
const TABS=['/','/library','/browse','/bookmarks','/settings'];
interface Props { children:ReactNode; }
export default function AnimatedRoutes({children}:Props) {
 const location=useLocation(),[displayed,setDisplayed]=useState(location),host=useRef<HTMLDivElement>(null),animation=useRef<Animation|null>(null);
 useLayoutEffect(()=>{
  let active=true;let frame=0;animation.current?.cancel();
  const element=host.current,from=TABS.indexOf(displayed.pathname),to=TABS.indexOf(location.pathname);
  if(!element||!element.animate||from<0||to<0||from===to||matchMedia('(prefers-reduced-motion: reduce)').matches){setDisplayed(location);return;}
  // In RTL, subsequent tabs are to the left; entering content follows that physical direction.
  const direction=to>from?-1:1;
  element.setAttribute('aria-busy','true');element.style.pointerEvents='none';
  const exit=element.animate([{opacity:1,transform:'translateX(0)'},{opacity:0,transform:`translateX(${-direction*24}px)`}],{duration:110,easing:'ease-in',fill:'forwards'});
  animation.current=exit;
  void exit.finished.then(()=>{
   if(!active)return;setDisplayed(location);
   frame=requestAnimationFrame(()=>{
    if(!active)return;exit.cancel();
    animation.current=element.animate([{opacity:0,transform:`translateX(${direction*32}px)`},{opacity:1,transform:'translateX(0)'}],{duration:170,easing:'cubic-bezier(.22,1,.36,1)'});
    element.removeAttribute('aria-busy');element.style.pointerEvents='';
   });
  },()=>undefined);
  return()=>{active=false;cancelAnimationFrame(frame);animation.current?.cancel();element.removeAttribute('aria-busy');element.style.pointerEvents='';};
 },[location]);
 return <div ref={host} className="route-stage"><ScrollReset location={displayed}/><Routes location={displayed}>{children}</Routes></div>;
}

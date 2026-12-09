import { ArrowLeft,Star,Bookmark,Search,Maximize,Share2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useEffect,useState } from 'react';
import { NATIVE_BACK_EVENT } from '@/constants/nativeEvents';
import { toast } from 'sonner';
import type { DocumentRecord,ReadingLocation } from '@/types/document';
import { useLibrary } from '@/hooks/useLibrary';
import { shareFile } from '@/services/share';
import { cn } from '@/lib/utils';
import { locationLabel } from '@/lib/persian';
import ReaderZoomControls from '@/components/features/ReaderZoomControls';
interface Props { document:DocumentRecord; blob?:Blob; persistent:boolean; location:ReadingLocation; zoom:number; setZoom:(zoom:number)=>void; query:string; setQuery:(query:string)=>void; }
export default function ReaderToolbar({document:record,blob,persistent,location,zoom,setZoom,query,setQuery}:Props){
 const navigate=useNavigate(),{update,toggleBookmark,bookmarks}=useLibrary(),[search,setSearch]=useState(!!query),[bookmarkBusy,setBookmarkBusy]=useState(false),[shareBusy,setShareBusy]=useState(false),{register,handleSubmit}=useForm<{query:string}>({values:{query}});
 const searchable=['pdf','docx','text','spreadsheet','epub'].includes(record.kind),zoomable=!['media','unsupported'].includes(record.kind),saved=bookmarks.some(bookmark=>bookmark.documentId===record.id);
 useEffect(()=>{if(!search)return;const closeSearch=(event:Event)=>{event.preventDefault();setSearch(false);setQuery('');};document.addEventListener(NATIVE_BACK_EVENT,closeSearch);return()=>document.removeEventListener(NATIVE_BACK_EVENT,closeSearch);},[search,setQuery]);
 const fullscreen=()=>{if(!document.documentElement.requestFullscreen){toast.info('حالت تمام‌صفحه در این محیط پشتیبانی نمی‌شود.');return;}const task=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();void task.catch(()=>toast.error('حالت تمام‌صفحه در این محیط در دسترس نیست.'));};
 const bookmark=()=>{if(bookmarkBusy)return;setBookmarkBusy(true);void toggleBookmark(record.id,location).finally(()=>setBookmarkBusy(false));};
 const share=()=>{if(!blob||shareBusy)return;setShareBusy(true);void shareFile(blob,record.originalName).then(outcome=>{if(outcome==='downloaded')toast.success('دریافت نسخه آغاز شد');}).catch(error=>toast.error(error instanceof Error?error.message:'اشتراک‌گذاری این نسخه انجام نشد.')).finally(()=>setShareBusy(false));};
 return <header data-reader-chrome className="reader-toolbar bg-card border-b sticky top-0 z-30"><div className="flex items-center gap-1 sm:gap-2 px-3 sm:px-6 min-h-16"><button className="icon-button shrink-0" aria-label="بازگشت به کتابخانه" onClick={()=>navigate('/library')}><ArrowLeft size={21} className="direction-icon"/></button><div className="min-w-0 flex-1"><h1 dir="auto" className="text-base font-semibold truncate">{record.name}</h1><p className="caption text-xs truncate">{persistent?'کتابخانهٔ دستگاه':'باز کردن موقت · ذخیره نشده'}{location.label&&` · ${locationLabel(location.label)}`}</p></div><button className={cn('icon-button',record.favorite&&'is-active')} disabled={!persistent} aria-label={record.favorite?'حذف از علاقه‌مندی‌ها':'افزودن به علاقه‌مندی‌ها'} aria-pressed={record.favorite} onClick={()=>void update(record.id,{favorite:!record.favorite}).catch(()=>toast.error('تغییر علاقه‌مندی انجام نشد.'))}><Star size={19} fill={record.favorite?'currentColor':'none'}/></button>{zoomable&&<button className={cn('icon-button',saved&&'is-active')} disabled={!persistent||bookmarkBusy} aria-busy={bookmarkBusy} aria-label={saved?'حذف نشانک سند':'ذخیرهٔ موقعیت فعلی'} aria-pressed={saved} onClick={bookmark}><Bookmark size={19} fill={saved?'currentColor':'none'}/></button>}{searchable&&<button className={cn('icon-button',search&&'is-active')} aria-label="جست‌وجو در سند" aria-expanded={search} onClick={()=>{setSearch(!search);if(search)setQuery('');}}><Search size={19}/></button>}</div>
  <div className="px-3 sm:px-5 py-2 border-t flex items-center gap-2 flex-wrap">{zoomable&&<ReaderZoomControls zoom={zoom} setZoom={setZoom}/>}<div className="ms-auto flex gap-1"><button className="icon-button" aria-label="تغییر حالت تمام‌صفحه" onClick={fullscreen}><Maximize size={18}/></button><button className="icon-button" aria-label="اشتراک‌گذاری یا ذخیرهٔ نسخه" disabled={!blob||shareBusy} onClick={share}><Share2 size={18}/></button></div></div>
  {search&&<form className="flex flex-wrap items-end px-3 sm:px-5 pb-3 gap-2" onSubmit={handleSubmit(values=>setQuery(values.query.trim()))}><label className="text-sm font-medium flex-1 min-w-[160px]" htmlFor="reader-query">جست‌وجوی متن<input id="reader-query" className="field mt-1" placeholder="عبارت مورد نظر در این سند" {...register('query')}/></label><button className="secondary-button">پیدا کن</button></form>}
 </header>;
}

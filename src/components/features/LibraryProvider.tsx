import { useState,useRef,useEffect,useCallback,type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery,useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { database,reopenDatabase } from '@/services/database';
import { toggleDocumentBookmark } from '@/services/bookmarks';
import { acceptToMimeTypes } from '@/constants/fileMimeTypes';
import { importFile } from '@/services/fileImport';
import { deleteCopy,isNative,pickNative } from '@/services/storage';
import { DEFAULT_SETTINGS,type DocumentRecord,type ReadingLocation,type Settings } from '@/types/document';
import type { TemporaryDocument } from '@/types/library';
import { LibraryContext } from '@/hooks/useLibrary';
interface Props { children:ReactNode; }
export default function LibraryProvider({children}:Props){
 const navigate=useNavigate(),client=useQueryClient(),input=useRef<HTMLInputElement>(null),mode=useRef(true),importLock=useRef(false),bookmarkLocks=useRef(new Set<string>());
 const [busy,setBusy]=useState(false),[temporary,setTemporary]=useState<TemporaryDocument|null>(null);
 const {data,isLoading,error}=useQuery({queryKey:['library'],queryFn:async()=>{const db=await database;const [documents,bookmarks,folders,settings]=await Promise.all([db.getAll('documents'),db.getAll('bookmarks'),db.getAll('folders'),db.get('preferences','settings')]);return {documents,bookmarks,folders,settings:{...DEFAULT_SETTINGS,...settings}};}});
 const settings=data?.settings||DEFAULT_SETTINGS;
 useEffect(()=>{const media=matchMedia('(prefers-color-scheme: dark)');const apply=()=>document.documentElement.classList.toggle('dark',settings.theme==='dark'||settings.theme==='system'&&media.matches);apply();media.addEventListener('change',apply);return()=>media.removeEventListener('change',apply);},[settings.theme]);
 useEffect(()=>{if(error)toast.error('فضای ذخیره‌سازی باز نشد. ذخیره‌سازی مرورگر را فعال کنید و برنامه را دوباره باز کنید.');},[error]);
 const refresh=useCallback(async()=>{await client.invalidateQueries({queryKey:['library']});},[client]);
 const retryLoading=useCallback(async()=>{await reopenDatabase();await client.resetQueries({queryKey:['library']});},[client]);
 const update=useCallback(async(id:string,changes:Partial<DocumentRecord>)=>{const db=await database,tx=db.transaction('documents','readwrite'),record=await tx.store.get(id);if(record)await tx.store.put({...record,...changes});await tx.done;await refresh();},[refresh]);
 const open=useCallback((record:DocumentRecord,location?:ReadingLocation)=>{void update(record.id,{lastOpened:Date.now()});navigate(`/reader/${record.id}`,{state:{location:location||(settings.remember?record.location:{} )||{}}});},[navigate,update,settings.remember]);
 const handleFiles=async(files:File[])=>{setBusy(true);for(const file of files){const record=await importFile(file,mode.current);if(!mode.current){setTemporary({document:record,blob:file});navigate(`/reader/${record.id}`,{state:{location:{}}});}else if(files.length===1)navigate(`/reader/${record.id}`,{state:{location:{}}});}await refresh();if(mode.current&&files.length){toast.success(`${files.length.toLocaleString('fa-IR')} سند به کتابخانهٔ دستگاه افزوده شد`);if(files.length>1)navigate('/library');}};
 const process=(files:File[])=>{if(importLock.current||!files.length)return;importLock.current=true;void handleFiles(files).catch(error=>toast.error(error instanceof Error?error.message:'افزودن فایل انجام نشد. فضای خالی دستگاه را بررسی کنید.')).finally(()=>{importLock.current=false;setBusy(false);void refresh();});};
 const pick=(persistent:boolean,accept='')=>{if(importLock.current||busy)return;mode.current=persistent;if(isNative()){importLock.current=true;setBusy(true);void pickNative(persistent,{types:acceptToMimeTypes(accept)}).then(files=>files.length?handleFiles(files):undefined).catch(error=>{if(!/cancel|dismiss/i.test(String(error)))toast.error(String(error));}).finally(()=>{importLock.current=false;setBusy(false);void refresh();});}else if(input.current){input.current.accept=accept;input.current.multiple=persistent;input.current.value='';input.current.click();}};
 const saveSettings=async(changes:Partial<Settings>)=>{const db=await database,tx=db.transaction('preferences','readwrite');const previous=await tx.store.get('settings');await tx.store.put({...DEFAULT_SETTINGS,...previous,...changes},'settings');await tx.done;await refresh();};
 const toggleBookmark=async(documentId:string,location:ReadingLocation)=>{if(bookmarkLocks.current.has(documentId))return;bookmarkLocks.current.add(documentId);await toggleDocumentBookmark(documentId,location).then(async saved=>{await refresh();toast.success(saved?'نشانک ذخیره شد':'نشانک حذف شد');}).catch(error=>toast.error(error instanceof Error?error.message:'تغییر نشانک انجام نشد.')).finally(()=>bookmarkLocks.current.delete(documentId));};
 const removeBookmark=async(id:string)=>{await(await database).delete('bookmarks',id);await refresh();toast.success('نشانک حذف شد');};
 const createFolder=async(name:string)=>{await(await database).put('folders',{id:crypto.randomUUID(),name});await refresh();toast.success('پوشه ساخته شد');};
 const removeDocument=async(record:DocumentRecord,deleteFile:boolean)=>{if(deleteFile){await deleteCopy(record);const db=await database,tx=db.transaction(['documents','bookmarks'],'readwrite');await tx.objectStore('documents').delete(record.id);for(const b of data?.bookmarks||[])if(b.documentId===record.id)await tx.objectStore('bookmarks').delete(b.id);await tx.done;}else await update(record.id,{removed:true});await refresh();toast.success(deleteFile?'نسخهٔ برنامه حذف شد. فایل اصلی تغییری نکرد.':'از کتابخانه حذف شد. نسخه در تنظیمات باقی می‌ماند.');};
 const clearHistory=async()=>{const db=await database,tx=db.transaction('documents','readwrite');for(const record of await tx.store.getAll())await tx.store.put({...record,lastOpened:undefined});await tx.done;await saveSettings({searches:[]});await refresh();toast.success('سابقهٔ مطالعه و جست‌وجو پاک شد');};
 return <LibraryContext.Provider value={{documents:data?.documents||[],bookmarks:data?.bookmarks||[],folders:data?.folders||[],settings,loading:isLoading,loadingError:error?'فضای ذخیره‌سازی باز نشد. ذخیره‌سازی مرورگر را فعال کنید، تب‌های دیگر اُمنی‌ریدر را ببندید و دوباره تلاش کنید.':'',retryLoading,busy,temporary,pick,refresh,update,open,saveSettings,toggleBookmark,removeBookmark,createFolder,removeDocument,clearHistory}}>{children}<input ref={input} type="file" hidden aria-label="انتخاب سندهای دستگاه" onChange={event=>process(Array.from(event.target.files||[]))}/></LibraryContext.Provider>;
}

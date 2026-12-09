import JSZip from 'jszip';
import { database } from '@/services/database';
import { checkArchive } from '@/services/archive';
import { readFile,saveFile,deleteCopy } from '@/services/storage';
import { backupSchema } from '@/lib/validations';
import { DEFAULT_SETTINGS,type DocumentRecord } from '@/types/document';
export async function exportBackup(complete:boolean){
 const db=await database,tx=db.transaction(['documents','bookmarks','folders','preferences'],'readonly');
 const [documents,bookmarks,folders,settings]=await Promise.all([tx.objectStore('documents').getAll(),tx.objectStore('bookmarks').getAll(),tx.objectStore('folders').getAll(),tx.objectStore('preferences').get('settings')]);await tx.done;
 const data={application:'OmniReader',version:1,complete,documents:documents.map(({text,...document})=>({...document,indexed:false})),bookmarks,folders,settings:{...DEFAULT_SETTINGS,...settings}};
 if(!complete)return new Blob([JSON.stringify(data,null,2)],{type:'application/json'});
 if(documents.reduce((sum,d)=>sum+d.size,0)>100*1024*1024)throw new Error('پشتیبان کامل در این نسخه حداکثر ۱۰۰ مگابایت است. به‌جای آن، فقط از اطلاعات پشتیبان بگیرید.');
 const zip=new JSZip();zip.file('library.json',JSON.stringify(data));
 for(let i=0;i<documents.length;i++)zip.file(`files/${i}`,await readFile(documents[i]));
 return new Blob([await zip.generateAsync({type:'arraybuffer',compression:'STORE'})],{type:'application/zip'});
}
export async function restoreBackup(blob:Blob,restorePreferences:boolean){
 if(blob.size>110*1024*1024)throw new Error('حجم پشتیبان از محدودیت ۱۱۰ مگابایت بیشتر است.');
 const signature=new Uint8Array(await blob.slice(0,2).arrayBuffer()),zip=signature[0]===80&&signature[1]===75?await checkArchive(blob):null;
 const manifest=zip?.file('library.json');if(zip&&!manifest)throw new Error('این آرشیو پشتیبان اُمنی‌ریدر نیست: فایل library.json وجود ندارد.');
 const raw=JSON.parse(manifest?await manifest.async('string'):await blob.text()) as unknown,result=backupSchema.safeParse(raw);
 if(!result.success)throw new Error('پشتیبان نامعتبر است. نسخه یا اطلاعات سندها تأیید نشد.');const data=result.data;
 const ids=new Set(data.documents.map(d=>d.id));if(ids.size!==data.documents.length)throw new Error('پشتیبان دارای شناسهٔ تکراری سند است.');
 const folderIds=new Set(data.folders.map(f=>f.id));if(folderIds.size!==data.folders.length||data.documents.some(d=>d.folder&&!folderIds.has(d.folder)))throw new Error('ارجاع پوشه در پشتیبان تکراری است یا وجود ندارد.');
 if(data.bookmarks.some(b=>!ids.has(b.documentId)))throw new Error('برخی نشانک‌های پشتیبان سند مربوطه را ندارند.');
 if(data.complete&&!zip)throw new Error('پشتیبان کامل باید آرشیو ZIP همراه با فایل‌ها باشد.');
 if(data.complete)for(let i=0;i<data.documents.length;i++){const entry=zip!.file(`files/${i}`);if(!entry)throw new Error(`پشتیبان ناقص است: فایل ${(i+1).toLocaleString('fa-IR')} وجود ندارد.`);if((await entry.async('uint8array')).length!==data.documents[i].size)throw new Error('حجم فایل پشتیبان با اطلاعات ثبت‌شده همخوانی ندارد.');}
 const remap=new Map(data.documents.map(d=>[d.id,crypto.randomUUID()])),folderMap=new Map(data.folders.map(f=>[f.id,crypto.randomUUID()]));
 const copied:DocumentRecord[]=[],documents:DocumentRecord[]=[];
 const restore=async()=>{
  for(let i=0;i<data.documents.length;i++){
   const original=data.documents[i],id=remap.get(original.id)!;
   const record:DocumentRecord={...original,id,storage:'browser',folder:original.folder?folderMap.get(original.folder):undefined,indexed:false,text:undefined};
   if(data.complete){record.storage=await saveFile(id,new Blob([await zip!.file(`files/${i}`)!.async('arraybuffer')],{type:original.mime}));copied.push(record);}documents.push(record);
  }
  const seen=new Set<string>(),uniqueBookmarks=[...data.bookmarks].sort((a,b)=>b.createdAt-a.createdAt).filter(bookmark=>{if(seen.has(bookmark.documentId))return false;seen.add(bookmark.documentId);return true;});
  const db=await database,tx=db.transaction(['documents','bookmarks','folders','preferences'],'readwrite');
  for(const d of documents)await tx.objectStore('documents').put(d);
  for(const b of uniqueBookmarks)await tx.objectStore('bookmarks').put({...b,id:crypto.randomUUID(),documentId:remap.get(b.documentId)!});
  for(const f of data.folders)await tx.objectStore('folders').put({...f,id:folderMap.get(f.id)!});
  if(restorePreferences)await tx.objectStore('preferences').put(data.settings,'settings');await tx.done;
  return {count:documents.length,complete:data.complete};
 };
 return restore().catch(async error=>{await Promise.all(copied.map(record=>deleteCopy(record).catch(cleanupError=>console.warn('[OmniReader] Failed to clean an incomplete restore copy',cleanupError))));throw error;});
}

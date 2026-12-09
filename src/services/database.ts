import { openDB,type DBSchema } from 'idb';
import { withTimeout } from '@/lib/withTimeout';
import type { DocumentRecord,BookmarkRecord,FolderRecord,Settings } from '@/types/document';
interface OmniDB extends DBSchema {
 documents:{key:string;value:DocumentRecord};files:{key:string;value:Blob};
 bookmarks:{key:string;value:BookmarkRecord;indexes:{'by-document':string}};
 folders:{key:string;value:FolderRecord};preferences:{key:string;value:Settings};
}
function connectDatabase() {
 let expired=false;
 const connection=openDB<OmniDB>('omnireader',2,{
  upgrade(db,oldVersion,_newVersion,tx){
   if(oldVersion===0){db.createObjectStore('documents',{keyPath:'id'});db.createObjectStore('files');db.createObjectStore('bookmarks',{keyPath:'id'});db.createObjectStore('folders',{keyPath:'id'});db.createObjectStore('preferences');}
   const store=tx.objectStore('bookmarks');
   if(oldVersion===0)store.createIndex('by-document','documentId',{unique:true});
   else if(oldVersion<2){
    // Upgrade is transactional: keep the latest saved location and enforce one bookmark per document.
    void store.getAll().then(async entries=>{
     const seen=new Set<string>();
     for(const bookmark of entries.sort((a,b)=>b.createdAt-a.createdAt)){if(seen.has(bookmark.documentId))await store.delete(bookmark.id);else seen.add(bookmark.documentId);}
     if(store.indexNames.contains('by-document'))store.deleteIndex('by-document');
     store.createIndex('by-document','documentId',{unique:true});
    }).catch(error=>{console.error('[OmniReader] Bookmark migration failed',error);tx.abort();});
   }
  },
  blocking(){void connection.then(db=>db.close(),()=>undefined);},
  blocked(){console.warn('[OmniReader] Close another OmniReader tab to finish the storage update.');},
 });
 void connection.then(db=>{if(expired)db.close();},()=>undefined);
 return withTimeout(connection,15000,'باز کردن فضای ذخیره‌سازی بیش از حد طول کشید. تب‌های دیگر اُمنی‌ریدر را ببندید، ذخیره‌سازی مرورگر را فعال کنید و دوباره تلاش کنید.').catch(error=>{expired=true;throw error;});
}
export let database=connectDatabase();
export async function reopenDatabase(){await database.then(db=>db.close(),()=>undefined);database=connectDatabase();}

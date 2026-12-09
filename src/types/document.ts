export type ReaderKind = 'pdf' | 'docx' | 'pptx' | 'spreadsheet' | 'epub' | 'text' | 'image' | 'media' | 'unsupported';
export interface ReadingLocation { page?:number; scroll?:number; sheet?:string; cfi?:string; label?:string; }
export interface DocumentRecord { id:string; name:string; originalName:string; extension:string; kind:ReaderKind; mime:string; size:number; addedAt:number; lastOpened?:number; favorite:boolean; removed?:boolean; folder?:string; location?:ReadingLocation; total?:number; text?:string; indexed?:boolean; storage:'browser'|'native'; }
export interface BookmarkRecord { id:string; documentId:string; title:string; location:ReadingLocation; createdAt:number; }
export interface FolderRecord { id:string; name:string; }
export interface Settings { theme:'light'|'dark'|'system'; remember:boolean; view:'grid'|'list'; sort:'recent'|'name'|'size'|'type'|'added'; pdfMode:'single'|'continuous'; pdfZoom:number; epubFont:number; epubTheme:'light'|'dark'|'sepia'; epubLine:number; epubMargin:number; searches:string[]; importBehavior:'library'|'once'; }
export const DEFAULT_SETTINGS:Settings = { theme:'light',remember:true,view:'grid',sort:'recent',pdfMode:'single',pdfZoom:1,epubFont:18,epubTheme:'light',epubLine:1.8,epubMargin:24,searches:[],importBehavior:'library' };
export interface ReaderProps { blob:Blob; document:DocumentRecord; zoom:number; query:string; location:ReadingLocation; onLocation:(location:ReadingLocation,total?:number)=>void; onText:(text:string)=>void; onError:(message:string)=>void; }

import { Star } from 'lucide-react';
import FileIcon from '@/components/features/FileIcon';
import DocumentMenu from '@/components/features/DocumentMenu';
import { useLibrary } from '@/hooks/useLibrary';
import { formatBytes,formatDate,cn } from '@/lib/utils';
import { locationLabel } from '@/lib/persian';
import type { DocumentRecord } from '@/types/document';
interface Props { document:DocumentRecord; list?:boolean; selected?:boolean; onSelect?:()=>void; }
export default function DocumentCard({document:record,list,selected,onSelect}:Props){const {open}=useLibrary();return <article className={cn('surface group p-5 relative hover:border-primary/40',list?'flex items-center gap-4':'min-h-[208px]',selected&&'ring-2 ring-primary')}><div className={cn('flex items-start justify-between',list&&'shrink-0')}><FileIcon kind={record.kind} extension={record.extension}/>{!list&&<DocumentMenu document={record}/>}</div><button aria-pressed={onSelect?!!selected:undefined} onClick={()=>onSelect?onSelect():open(record)} className={cn('text-start min-h-11',list?'flex-1 min-w-0':'block w-full mt-5')}><span dir="auto" className="font-semibold text-base block truncate">{record.name}</span><span className="caption block mt-1">{record.extension.toUpperCase()} · {formatBytes(record.size)}{list&&` · ${formatDate(record.addedAt)}`}</span></button>{record.favorite&&<Star size={14} className="text-primary absolute bottom-5 left-5" fill="currentColor"/ >}{list&&<DocumentMenu document={record}/ >}{!list&&record.location?.label&&<p className="text-xs text-muted-foreground mt-3 truncate ps-5">{locationLabel(record.location.label)}</p>}{onSelect&&<span className="text-xs text-primary block mt-2">{selected?'انتخاب‌شده':'برای انتخاب بزنید'}</span>}</article>;}

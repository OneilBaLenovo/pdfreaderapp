import { Plus,FolderOpen } from 'lucide-react';
import { useLibrary } from '@/hooks/useLibrary';
interface Props { compact?:boolean; }
export default function ImportActions({compact}:Props){const {pick,busy}=useLibrary();return <div className="flex flex-wrap items-center gap-3"><button disabled={busy} onClick={()=>pick(true)} className="primary-button"><Plus size={18}/>افزودن به کتابخانه</button><button disabled={busy} onClick={()=>pick(false)} className="secondary-button"><FolderOpen size={18}/>{compact?'باز کردن موقت':'باز کردن بدون افزودن'}</button></div>;}

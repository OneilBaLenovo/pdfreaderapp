import { Link } from 'react-router-dom';
import { FORMATS } from '@/services/fileDetection';
import { useLibrary } from '@/hooks/useLibrary';
import FileIcon from '@/components/features/FileIcon';
export default function FormatShortcuts(){const {documents}=useLibrary();return <section><div className="flex flex-wrap items-center justify-between gap-2 mb-4"><h2 className="section-heading">مرور بر اساس قالب</h2><span className="caption">همه در یک جا</span></div><div className="grid grid-cols-2 sm:grid-cols-4 2xl:grid-cols-8 gap-3">{FORMATS.map(format=><Link to={`/library?type=${format.kind}`} className="surface format-tile flex flex-col p-4 items-start relative" key={format.kind}><FileIcon kind={format.kind} extension={format.extensions.split(',')[0]}/><span className="font-semibold text-sm mt-3">{format.label}</span><span className="caption text-xs">{documents.filter(d=>!d.removed&&d.kind===format.kind).length.toLocaleString('fa-IR')} فایل</span></Link>)}</div></section>;}

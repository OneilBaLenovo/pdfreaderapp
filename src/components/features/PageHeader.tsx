import { Link } from 'react-router-dom';
import { Settings } from 'lucide-react';
interface Props { title:string; subtitle:string; home?:boolean; }
export default function PageHeader({title,subtitle,home}:Props){return <header className="flex justify-between gap-4 items-center mb-7"><div>{home&&<p className="text-xs font-semibold uppercase tracking-[.16em] text-primary mb-2 lg:hidden">اُمنی‌ریدر</p>}<h1 className="text-[28px] sm:text-[32px] font-bold">{title}</h1><p className="text-muted-foreground mt-1 text-sm sm:text-base">{subtitle}</p></div>{home&&<Link aria-label="باز کردن تنظیمات" to="/settings" className="surface w-12 h-12 flex items-center justify-center rounded-full hover:bg-secondary"><Settings size={21}/></Link>}</header>;}

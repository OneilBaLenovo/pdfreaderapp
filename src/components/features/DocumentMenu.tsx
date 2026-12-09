import { useState } from 'react';
import * as Dropdown from '@radix-ui/react-dropdown-menu';
import { MoreHorizontal,Star,Pencil,Trash2,FolderInput,MinusCircle } from 'lucide-react';
import { useLibrary } from '@/hooks/useLibrary';
import type { DocumentRecord } from '@/types/document';
import NameDialog from '@/components/features/NameDialog';
import ConfirmDialog from '@/components/features/ConfirmDialog';
interface Props { document:DocumentRecord; }
export default function DocumentMenu({document:record}:Props){
 const {update,removeDocument,folders}=useLibrary(),[dialog,setDialog]=useState('');
 return <><Dropdown.Root dir="rtl"><Dropdown.Trigger className="icon-button" aria-label={`گزینه‌های ${record.name}`}><MoreHorizontal size={21}/></Dropdown.Trigger><Dropdown.Portal><Dropdown.Content className="menu-content" align="end" sideOffset={6} collisionPadding={16}>
  <Dropdown.Item className="menu-item" onSelect={()=>void update(record.id,{favorite:!record.favorite})}><Star size={17}/>{record.favorite?'حذف از علاقه‌مندی‌ها':'افزودن به علاقه‌مندی‌ها'}</Dropdown.Item>
  <Dropdown.Item className="menu-item" onSelect={()=>setDialog('rename')}><Pencil size={17}/>تغییر نام</Dropdown.Item>
  <Dropdown.Sub><Dropdown.SubTrigger className="menu-item"><FolderInput size={17}/>انتقال به پوشه</Dropdown.SubTrigger><Dropdown.Portal><Dropdown.SubContent className="menu-content" collisionPadding={16}><Dropdown.Item className="menu-item" onSelect={()=>void update(record.id,{folder:undefined})}>بدون پوشه</Dropdown.Item>{folders.map(folder=><Dropdown.Item className="menu-item" key={folder.id} onSelect={()=>void update(record.id,{folder:folder.id})}>{folder.name}</Dropdown.Item>)}</Dropdown.SubContent></Dropdown.Portal></Dropdown.Sub>
  <Dropdown.Separator className="border-t my-1"/><Dropdown.Item className="menu-item" onSelect={()=>setDialog('remove')}><MinusCircle size={17}/>حذف از کتابخانه</Dropdown.Item><Dropdown.Item className="menu-item text-destructive" onSelect={()=>setDialog('delete')}><Trash2 size={17}/>حذف نسخهٔ برنامه</Dropdown.Item>
 </Dropdown.Content></Dropdown.Portal></Dropdown.Root>
 <NameDialog open={dialog==='rename'} title="تغییر نام در کتابخانه" initial={record.name} onClose={()=>setDialog('')} onSave={name=>update(record.id,{name})}/>
 <ConfirmDialog open={dialog==='delete'||dialog==='remove'} title={dialog==='delete'?'نسخهٔ برنامه حذف شود؟':'از کتابخانه حذف شود؟'} description={dialog==='delete'?`نسخهٔ «${record.name}» در اُمنی‌ریدر و نشانک‌هایش حذف می‌شوند. فایل اصلی دستگاه هرگز حذف نمی‌شود.`:'نسخهٔ برنامه و نشانک‌ها باقی می‌مانند. بازیابی از بخش «تنظیمات ← مدیریت فایل‌های افزوده‌شده» ممکن است.'} action={dialog==='delete'?'حذف نسخه':'حذف از کتابخانه'} onClose={()=>setDialog('')} onConfirm={()=>removeDocument(record,dialog==='delete')}/></>;
}

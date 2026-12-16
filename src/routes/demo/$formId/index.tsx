import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { Editor } from '@/features/forms/editor';
import { pageHead } from '@/features/forms/meta';
export const Route=createFileRoute('/demo/$formId/')({validateSearch:z.object({tab:z.string().optional(),q:z.string().optional()}),head:()=>pageHead('Éditeur de formulaire'),component:Page});
function Page(){const {formId}=Route.useParams();const search=Route.useSearch();const navigate=Route.useNavigate();return <Editor id={formId} tab={['edit','logic','responses','settings'].includes(search.tab??'')?search.tab??'edit':'edit'} q={search.q??''} setSearch={next=>void navigate({search:previous=>({...previous,...next}),replace:true})}/>;}

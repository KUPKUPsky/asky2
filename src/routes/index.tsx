import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { Dashboard } from '@/features/forms/dashboard';
import { pageHead } from '@/features/forms/meta';
export const Route=createFileRoute('/')({validateSearch:z.object({view:z.string().optional(),q:z.string().optional(),status:z.string().optional(),sort:z.string().optional(),layout:z.string().optional()}),head:()=>pageHead('Mes formulaires'),component:Index});
function Index(){const search=Route.useSearch();const navigate=Route.useNavigate();return <Dashboard view={search.view??''} q={search.q??''} status={['all','published','draft'].includes(search.status??'')?search.status??'all':'all'} sort={search.sort==='name'?'name':'recent'} layout={search.layout==='list'?'list':'grid'} setSearch={next=>void navigate({search:previous=>({...previous,...next}),replace:true})}/>;}

import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Shell, Empty, Notice } from '@/features/forms/ui';
import { pageHead } from '@/features/forms/meta';
export const Route=createFileRoute('/_authenticated/dashboard')({head:()=>pageHead('Mon espace personnel'),component:Page});
function Page(){const {user}=Route.useRouteContext();const queryClient=useQueryClient();const navigate=useNavigate();const logout=async()=>{await queryClient.cancelQueries();queryClient.clear();await supabase.auth.signOut();await navigate({to:'/auth',replace:true});};return <Shell demo={false}><main className="dashboard"><div className="page-heading"><div><div className="eyebrow">VOTRE ESPACE PERSONNEL</div><h1>Bienvenue.</h1><p>{user.email}</p></div><button className="button secondary" onClick={()=>void logout()}>Me déconnecter</button></div><Notice>Votre authentification est distincte de la démonstration. Les formulaires privés attendent le raccordement au backend.</Notice><Empty title="Votre espace est prêt à être raccordé" description="Aucune donnée fictive n’est présentée comme une donnée de votre compte."><Link to="/" className="button primary">Explorer les fonctionnalités de démonstration</Link></Empty></main></Shell>;}

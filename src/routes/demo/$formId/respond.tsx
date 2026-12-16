import { createFileRoute, Link } from '@tanstack/react-router';
import { useDemo } from '@/features/forms/store';
import { FormRenderer } from '@/features/forms/renderer';
import { Notice, Empty } from '@/features/forms/ui';
import { pageHead } from '@/features/forms/meta';
export const Route=createFileRoute('/demo/$formId/respond')({head:()=>pageHead('Répondre au formulaire de test'),component:Page});
function Page(){const {formId}=Route.useParams();const store=useDemo();const form=store.forms.find(f=>f.id===formId);return <main className="respond-page"><Notice>Test de démonstration : réponse en mémoire uniquement, aucun envoi au propriétaire.</Notice>{form&&form.status==='published'?<FormRenderer form={form} onSubmit={answers=>store.submit({id:crypto.randomUUID(),formId,date:new Date().toISOString(),answers})}/>:<Empty title="Formulaire non disponible" description="Publiez d’abord ce formulaire dans la démonstration."/>}<Link to="/" className="respond-back">Retour à l’espace de démonstration</Link></main>;}

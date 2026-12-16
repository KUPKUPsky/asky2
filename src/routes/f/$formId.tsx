import { createFileRoute, Link } from '@tanstack/react-router';
import { Empty } from '@/features/forms/ui';
import { pageHead } from '@/features/forms/meta';
export const Route=createFileRoute('/f/$formId')({head:()=>pageHead('Formulaire public'),component:Page});
function Page(){return <main className="missing-page"><Empty title="Ce formulaire n’est pas encore disponible" description="Cette page ne charge pas encore les formulaires publiés. La démonstration reste accessible depuis l’accueil."/><Link to="/" className="button secondary">Découvrir Forma</Link></main>;}

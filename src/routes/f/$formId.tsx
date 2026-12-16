import { createFileRoute, Link } from '@tanstack/react-router';
import { Empty } from '@/features/forms/ui';
import { pageHead } from '@/features/forms/meta';
export const Route=createFileRoute('/f/$formId')({head:()=>pageHead('Formulaire public'),component:Page});
function Page(){return <main className="missing-page"><Empty title="Ce formulaire n’est pas encore disponible" description="Les formulaires publics seront activés après le raccordement au backend."/><Link to="/" className="button secondary">Découvrir Forma</Link></main>;}

import { createFileRoute } from '@tanstack/react-router';
import { AuthPage } from '@/features/auth/auth';
import { pageHead } from '@/features/forms/meta';
export const Route=createFileRoute('/auth')({head:()=>pageHead('Connexion et inscription'),component:AuthPage});

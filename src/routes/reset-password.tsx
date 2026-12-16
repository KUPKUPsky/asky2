import { createFileRoute } from '@tanstack/react-router';
import { ResetPassword } from '@/features/auth/auth';
import { pageHead } from '@/features/forms/meta';
export const Route=createFileRoute('/reset-password')({head:()=>pageHead('Réinitialiser mon mot de passe'),component:ResetPassword});

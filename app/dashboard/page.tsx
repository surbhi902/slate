import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';
import { SignOutButton } from '@/components/sign-out-button';
import { TaskBoard } from '@/components/task-board';

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect('/');
  }

  return (
    <div className="container mx-auto p-4 md:p-6">
      <header className="mb-4 md:mb-6 flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Slate</h1>
          <p className="text-sm md:text-base text-muted-foreground">Welcome, {session.user.name || session.user.email}</p>
        </div>
        <SignOutButton />
      </header>

      <TaskBoard userId={session.user.id} />
    </div>
  );
}

import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';
import { TaskBoard } from '@/components/task-board';
import { DashboardHeader } from '@/components/dashboard-header';

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect('/');
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950/50 flex flex-col">
      <DashboardHeader user={session.user} />

      <div className="flex-1 container mx-auto px-4 sm:px-6 lg:px-8 py-4 md:py-6 max-w-[1400px]">
        {/* Main TaskBoard container */}
        <main className="bg-background/40 backdrop-blur-sm rounded-2xl border border-border/50 p-4 md:p-5 shadow-sm min-h-[calc(100vh-8rem)]">
          <TaskBoard userId={session.user.id} />
        </main>
      </div>
    </div>
  );
}

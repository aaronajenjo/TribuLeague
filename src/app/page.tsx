import { getProjects } from '@/lib/data';
import { Header } from '@/components/dashboard/header';
import { ProjectCard } from '@/components/dashboard/project-card';
import { Leaderboard } from '@/components/dashboard/leaderboard';

export default async function DashboardPage() {
  const projects = await getProjects();
  
  // Sort projects by health score for the main grid
  const sortedByHealth = [...projects].sort((a, b) => b.healthScore - a.healthScore);
  
  // Sort projects by monthly score for the leaderboard
  const sortedByMonth = [...projects]
    .filter(p => p.monthlyScore && p.monthlyScore > 0)
    .sort((a, b) => (b.monthlyScore || 0) - (a.monthlyScore || 0))
    .slice(0, 5);

  return (
    <div className="flex min-h-screen w-full flex-col bg-slate-50">
      <Header />
      <main className="flex-1 p-4 sm:px-6 sm:py-0 md:gap-8">
        <div className="mx-auto grid w-full max-w-7xl gap-8">
          <div className="pt-6">
            <h1 className="text-3xl font-semibold text-slate-900">Projects Overview</h1>
            <p className="text-slate-600 mt-1">Health score and metrics from your GitLab projects.</p>
          </div>
          
          <Leaderboard projects={sortedByMonth} />

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {sortedByHealth.map((project, index) => (
              <ProjectCard key={project.id} project={project} rank={index + 1} />
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}

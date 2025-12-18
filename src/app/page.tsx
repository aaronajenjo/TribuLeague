import { getProjects } from '@/lib/data';
import { Header } from '@/components/dashboard/header';
import { Leaderboard } from '@/components/dashboard/leaderboard';
import { ProjectCard } from '@/components/dashboard/project-card';

export default async function DashboardPage() {
  const projects = await getProjects();
  
  // Sort for leaderboard based on rank
  const sortedProjects = [...projects].sort((a, b) => a.rank - b.rank);

  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <Header />
      <main className="flex-1 p-4 sm:px-6 sm:py-0 md:gap-8">
        <div className="mx-auto grid w-full max-w-7xl gap-6">
          <h1 className="text-3xl font-semibold pt-6">Dashboard</h1>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="lg:col-span-3">
              <Leaderboard projects={sortedProjects} />
            </div>
            
            <div className="lg:col-span-3">
              <h2 className="text-2xl font-semibold mb-4">Projects Overview</h2>
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {projects.map((project) => (
                  <ProjectCard key={project.id} project={project} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

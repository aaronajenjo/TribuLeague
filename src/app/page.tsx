import { getProjects } from '@/lib/data';
import { Header } from '@/components/dashboard/header';
import { ProjectCard } from '@/components/dashboard/project-card';
import { Trophy } from 'lucide-react';

export default async function DashboardPage() {
  const projects = await getProjects();
  
  // Sort projects by health score to find top projects
  const sortedProjects = [...projects].sort((a, b) => b.healthScore - a.healthScore);

  return (
    <div className="flex min-h-screen w-full flex-col bg-slate-50">
      <Header />
      <main className="flex-1 p-4 sm:px-6 sm:py-0 md:gap-8">
        <div className="mx-auto grid w-full max-w-7xl gap-8">
          <div className="pt-6">
            <h1 className="text-3xl font-semibold text-slate-900">Projects Overview</h1>
            <p className="text-slate-600 mt-1">Key metrics and top contributors from your GitLab projects.</p>
          </div>
          
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {sortedProjects.map((project, index) => (
              <ProjectCard key={project.id} project={project} rank={index + 1} />
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}

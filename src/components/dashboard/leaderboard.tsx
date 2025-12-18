import type { Project } from "@/lib/types";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ArrowUp, ArrowDown, Minus } from "lucide-react";
import placeholderImageData from '@/lib/placeholder-images.json';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";


type LeaderboardProps = {
  projects: Project[];
};

const RankChange = ({ rank, previousRank }: { rank: number; previousRank?: number }) => {
  if (previousRank === undefined || rank === previousRank) {
    return <Minus className="h-4 w-4 text-muted-foreground" />;
  }
  if (rank < previousRank) {
    return <ArrowUp className="h-4 w-4 text-accent" />;
  }
  return <ArrowDown className="h-4 w-4 text-destructive" />;
};

export function Leaderboard({ projects }: LeaderboardProps) {
  const { placeholderImages } = placeholderImageData;

  const renderTable = (projectList: Project[]) => (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-[50px]">Rank</TableHead>
          <TableHead className="w-[80px]">Change</TableHead>
          <TableHead>Project</TableHead>
          <TableHead className="text-right">Health Score</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {projectList.map((project) => {
          const avatar = placeholderImages.find(img => img.id === project.avatarId);
          return (
            <TableRow key={project.id}>
              <TableCell className="font-bold text-lg">{project.rank}</TableCell>
              <TableCell>
                <div className="flex justify-center">
                  <RankChange rank={project.rank} previousRank={project.previousRank} />
                </div>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10 border">
                    {avatar && <AvatarImage src={avatar.imageUrl} alt={project.name} data-ai-hint={avatar.imageHint} />}
                    <AvatarFallback>{project.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="font-medium">{project.name}</div>
                    <div className="text-sm text-muted-foreground">{project.team}</div>
                  </div>
                </div>
              </TableCell>
              <TableCell className="text-right">
                <Badge variant={project.healthScore > 90 ? "default" : project.healthScore > 75 ? "secondary" : "destructive"} className="text-lg bg-primary/20 text-primary hover:bg-primary/30">
                  {project.healthScore}
                </Badge>
              </TableCell>
            </TableRow>
          )
        })}
      </TableBody>
    </Table>
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>Leaderboard</CardTitle>
        <CardDescription>Projects ranked by their health score.</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="global">
          <TabsList className="grid w-full grid-cols-2 md:w-[250px] mb-4">
            <TabsTrigger value="global">Global</TabsTrigger>
            <TabsTrigger value="monthly">Monthly</TabsTrigger>
          </TabsList>
          <TabsContent value="global">
            {renderTable(projects)}
          </TabsContent>
          <TabsContent value="monthly">
            <div className="text-center py-16 text-muted-foreground">
              Monthly ranking is still being calculated. Check back soon!
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

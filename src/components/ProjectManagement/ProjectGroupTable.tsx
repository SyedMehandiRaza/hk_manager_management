import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge, StatusType } from "./StatusBadge";
import { Badge } from "@/components/ui/badge";
import { Edit, Trash2, ChevronDown, ChevronRight, User } from "lucide-react";
import { Project } from "@/types/project";
import {
  WeeklyCallSelect,
  WeeklyUpdatesSelect,
  CodeReviewTestingSelect
} from "@/components/ui/enhanced-status-select";

interface ProjectGroupTableProps {
  projects: Project[];
  onUpdateProject: (id: string, field: keyof Project, value: any) => void;
  onEditProject: (project: Project) => void;
  onDeleteProject: (id: string) => void;
  isReadOnly?: boolean;
}

export const ProjectGroupTable = ({ projects, onUpdateProject, onEditProject, onDeleteProject, isReadOnly = false }: ProjectGroupTableProps) => {
  const [expandedManagers, setExpandedManagers] = useState<string[]>([]);

  const statusOptions: { value: StatusType; label: string }[] = [
    { value: "completed", label: "Completed" },
    { value: "in-progress", label: "In Progress" },
    { value: "pending", label: "Pending" },
    { value: "on-hold", label: "On Hold" },
  ];

  // Group projects by manager
  const groupedProjects = projects.reduce((acc, project) => {
    const key = `${project.manager}-${project.role}`;
    if (!acc[key]) {
      acc[key] = {
        manager: project.manager,
        role: project.role,
        projects: []
      };
    }
    acc[key].projects.push(project);
    return acc;
  }, {} as Record<string, { manager: string; role: string; projects: Project[] }>);

  const toggleManager = (managerKey: string) => {
    setExpandedManagers(prev =>
      prev.includes(managerKey)
        ? prev.filter(key => key !== managerKey)
        : [...prev, managerKey]
    );
  };

  const getManagerStats = (projects: Project[]) => {
    const total = projects.length;
    const completed = projects.filter(p =>
      p.weeklyCall.status === "done" &&
      p.weeklyUpdatesNew.status === "done" &&
      p.codeReviewTesting.status === "code-review-done"
    ).length;
    const inProgress = projects.filter(p =>
      p.weeklyCall.status === "pending" ||
      p.weeklyUpdatesNew.status === "not-done" ||
      p.codeReviewTesting.status === "code-review-not-done"
    ).length;

    // Calculate week performance (average rating across all projects)
    const weekPerformance = projects.reduce((sum, project) => {
      return sum + (project.weeklyRating?.averageRating || 0);
    }, 0) / projects.length;

    return { total, completed, inProgress, weekPerformance: Math.round(weekPerformance * 10) / 10 };
  };

  return (
    <div className="space-y-6">
      {Object.entries(groupedProjects).map(([managerKey, group]) => {
        const isExpanded = expandedManagers.includes(managerKey);
        const stats = getManagerStats(group.projects);

        return (
          <Card key={managerKey} className="shadow-md hover:shadow-lg transition-shadow">
            <CardHeader
              className="cursor-pointer hover:bg-muted/30 transition-colors"
              onClick={() => toggleManager(managerKey)}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {isExpanded ? (
                    <ChevronDown className="h-5 w-5 text-muted-foreground" />
                  ) : (
                    <ChevronRight className="h-5 w-5 text-muted-foreground" />
                  )}
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-full bg-primary/10">
                      <User className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">{group.manager}</CardTitle>
                      <Badge variant="outline" className="text-xs mt-1">
                        {group.role}
                      </Badge>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <span className="text-muted-foreground">Week Performance:</span>
                    <Badge
                      className={
                        stats.weekPerformance >= 4.5 ? "bg-success text-success-foreground" :
                          stats.weekPerformance >= 3.5 ? "bg-warning text-warning-foreground" :
                            "bg-destructive text-destructive-foreground"
                      }
                    >
                      {stats.weekPerformance}/5
                    </Badge>
                  </div>
                </div>
              </div>
            </CardHeader>

            {isExpanded && (
              <CardContent className="pt-0">
                <div className="rounded-lg border bg-card">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/30">
                        <TableHead className="font-semibold">Project Name</TableHead>
                        <TableHead className="font-semibold">Developers</TableHead>
                        <TableHead className="font-semibold">Weekly Call</TableHead>
                        <TableHead className="font-semibold">Updates</TableHead>
                        <TableHead className="font-semibold">Code Reviews/Testing</TableHead>
                        <TableHead className="font-semibold">Remarks</TableHead>
                        <TableHead className="font-semibold">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {group.projects.map((project) => (
                        <TableRow key={project.id} className="hover:bg-muted/20 transition-colors">
                          <TableCell className="font-medium">{project.name}</TableCell>
                          <TableCell>
                            <div className="flex flex-wrap gap-1">
                              {project.developers.map((dev, index) => (
                                <Badge key={index} variant="secondary" className="text-xs">
                                  {dev}
                                </Badge>
                              ))}
                            </div>
                          </TableCell>
                          <TableCell>
                            {!isReadOnly ? (
                              <WeeklyCallSelect
                                value={project.weeklyCall}
                                onChange={(value) =>
                                  onUpdateProject(project.id, "weeklyCall", value)
                                }
                              />
                            ) : (
                              <Badge className={project.weeklyCall.status === "done" ? "bg-success" : "bg-destructive"}>
                                {project.weeklyCall.status === "done" ? "Done" : "Not Done"}
                              </Badge>
                            )}
                          </TableCell>
                          <TableCell>
                            {!isReadOnly ? (
                              <WeeklyUpdatesSelect
                                value={project.weeklyUpdatesNew}
                                onChange={(value) =>
                                  onUpdateProject(project.id, "weeklyUpdatesNew", value)
                                }
                              />
                            ) : (
                              <Badge className={project.weeklyUpdatesNew.status === "done" ? "bg-success" : "bg-destructive"}>
                                {project.weeklyUpdatesNew.status === "done" ? "Done" : "Not Done"}
                              </Badge>
                            )}
                          </TableCell>
                          <TableCell>
                            {!isReadOnly ? (
                              <CodeReviewTestingSelect
                                value={project.codeReviewTesting}
                                onChange={(value) =>
                                  onUpdateProject(project.id, "codeReviewTesting", value)
                                }
                              />
                            ) : (
                              <Badge className="bg-primary">
                                {project.codeReviewTesting.status.replace("-", " ").replace(/\b\w/g, l => l.toUpperCase())}
                              </Badge>
                            )}
                          </TableCell>
                          <TableCell className="max-w-[200px]">
                            <div className="truncate" title={project.remarks}>
                              {project.remarks}
                            </div>
                          </TableCell>
                          <TableCell>
                            {!isReadOnly ? (
                              <div className="flex gap-1">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => onEditProject(project)}
                                  className="h-8 w-8 p-0"
                                >
                                  <Edit className="h-3 w-3" />
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => onDeleteProject(project.id)}
                                  className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                                >
                                  <Trash2 className="h-3 w-3" />
                                </Button>
                              </div>
                            ) : (
                              <span className="text-muted-foreground text-sm">Read Only</span>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            )}
          </Card>
        );
      })}
    </div>
  );
};
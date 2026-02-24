import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { 
  BarChart3, 
  TrendingUp, 
  Layers, 
  Tag,
  Plus,
  Edit
} from "lucide-react";
import { Project, ProjectCategory, ProjectStage } from "@/types/project";

interface ProjectCategoryStageTableProps {
  projects: Project[];
}

export const ProjectCategoryStageTable: React.FC<ProjectCategoryStageTableProps> = ({
  projects
}) => {
  const [selectedView, setSelectedView] = useState<'category' | 'stage'>('category');

  // Group projects by category
  const projectsByCategory = projects.reduce((acc, project) => {
    const category = project.category || 'Uncategorized';
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(project);
    return acc;
  }, {} as Record<string, Project[]>);

  // Group projects by stage
  const projectsByStage = projects.reduce((acc, project) => {
    const stage = project.stage || 'Unknown';
    if (!acc[stage]) {
      acc[stage] = [];
    }
    acc[stage].push(project);
    return acc;
  }, {} as Record<string, Project[]>);

  const getCategoryColor = (category: ProjectCategory) => {
    const colors = {
      'TNM': 'bg-purple-500',
      'Fixed Bid': 'bg-blue-500',
      'Maintenance': 'bg-green-500',
      'R&D': 'bg-orange-500',
      'Internal': 'bg-gray-500'
    };
    return colors[category] || 'bg-gray-500';
  };

  const getStageColor = (stage: ProjectStage) => {
    const colors = {
      'Design Phase': 'bg-blue-500',
      'Development': 'bg-yellow-500',
      'Testing': 'bg-orange-500',
      'UAT': 'bg-purple-500',
      'Deployment': 'bg-green-500',
      'Maintenance': 'bg-gray-500',
      'On Hold': 'bg-red-500'
    };
    return colors[stage] || 'bg-gray-500';
  };

  const getProjectHealth = (projects: Project[]) => {
    const total = projects.length;
    const healthy = projects.filter(p => 
      p.weeklyCall.status === "done" &&
      p.weeklyUpdatesNew.status === "done" &&
      p.codeReviewTesting.status === "code-review-done"
    ).length;
    
    return Math.round((healthy / total) * 100);
  };

  return (
    <div className="space-y-6">
      {/* Category/Stage Toggle */}
      <Card className="bg-gradient-card">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Project Overview
            </CardTitle>
            <div className="flex gap-2">
              <Button
                variant={selectedView === 'category' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedView('category')}
              >
                <Tag className="h-4 w-4 mr-1" />
                By Category
              </Button>
              <Button
                variant={selectedView === 'stage' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedView('stage')}
              >
                <Layers className="h-4 w-4 mr-1" />
                By Stage
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{selectedView === 'category' ? 'Category' : 'Stage'}</TableHead>
                <TableHead>Projects</TableHead>
                <TableHead>Health Score</TableHead>
                <TableHead>Managers</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {selectedView === 'category' ? (
                Object.entries(projectsByCategory).map(([category, categoryProjects]) => {
                  const health = getProjectHealth(categoryProjects);
                  const managers = [...new Set(categoryProjects.map(p => p.manager))];
                  
                  return (
                    <TableRow key={category}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className={`w-3 h-3 rounded-full ${getCategoryColor(category as ProjectCategory)}`} />
                          <span className="font-medium">{category}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{categoryProjects.length} projects</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="w-16 bg-muted rounded-full h-2">
                            <div 
                              className={`h-2 rounded-full ${health >= 80 ? 'bg-success' : health >= 60 ? 'bg-warning' : 'bg-destructive'}`}
                              style={{ width: `${health}%` }}
                            />
                          </div>
                          <span className="text-sm font-medium">{health}%</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          {managers.slice(0, 3).map(manager => (
                            <Badge key={manager} variant="secondary" className="text-xs">
                              {manager}
                            </Badge>
                          ))}
                          {managers.length > 3 && (
                            <Badge variant="outline" className="text-xs">
                              +{managers.length - 3}
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Button variant="ghost" size="sm">
                          <TrendingUp className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })
              ) : (
                Object.entries(projectsByStage).map(([stage, stageProjects]) => {
                  const health = getProjectHealth(stageProjects);
                  const managers = [...new Set(stageProjects.map(p => p.manager))];
                  
                  return (
                    <TableRow key={stage}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className={`w-3 h-3 rounded-full ${getStageColor(stage as ProjectStage)}`} />
                          <span className="font-medium">{stage}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{stageProjects.length} projects</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="w-16 bg-muted rounded-full h-2">
                            <div 
                              className={`h-2 rounded-full ${health >= 80 ? 'bg-success' : health >= 60 ? 'bg-warning' : 'bg-destructive'}`}
                              style={{ width: `${health}%` }}
                            />
                          </div>
                          <span className="text-sm font-medium">{health}%</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          {managers.slice(0, 3).map(manager => (
                            <Badge key={manager} variant="secondary" className="text-xs">
                              {manager}
                            </Badge>
                          ))}
                          {managers.length > 3 && (
                            <Badge variant="outline" className="text-xs">
                              +{managers.length - 3}
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Button variant="ghost" size="sm">
                          <TrendingUp className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-primary">{Object.keys(projectsByCategory).length}</div>
            <div className="text-sm text-muted-foreground">Categories</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-success">{Object.keys(projectsByStage).length}</div>
            <div className="text-sm text-muted-foreground">Stages</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-warning">
              {Math.round(getProjectHealth(projects))}%
            </div>
            <div className="text-sm text-muted-foreground">Overall Health</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-info">{projects.length}</div>
            <div className="text-sm text-muted-foreground">Total Projects</div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
import { useState, useMemo } from "react";
import { WeeklyData, Project } from "@/types/project";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ProjectGroupTable } from "../ProjectGroupTable";
import { FolderOpen, Search, Filter, Calendar, TrendingUp, Users, Target } from "lucide-react";

interface ProjectWiseUpdatesTabProps {
  weeklyHistory: WeeklyData[];
  projects: Project[];
}

export const ProjectWiseUpdatesTab = ({ 
  weeklyHistory, 
  projects 
}: ProjectWiseUpdatesTabProps) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedProject, setSelectedProject] = useState<string>("all");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedManager, setSelectedManager] = useState<string>("all");
  const [selectedWeek, setSelectedWeek] = useState<string | null>(null);

  // Combine all projects from history and current projects
  const allProjectsData = useMemo(() => {
    const projectsMap = new Map<string, {
      project: Project;
      weeklyData: Array<{ week: WeeklyData; projectData: Project }>;
    }>();

    // Add projects from weekly history
    weeklyHistory.forEach(week => {
      week.projects.forEach(project => {
        const key = `${project.name}-${project.manager}`;
        if (!projectsMap.has(key)) {
          projectsMap.set(key, {
            project,
            weeklyData: []
          });
        }
        projectsMap.get(key)!.weeklyData.push({
          week,
          projectData: project
        });
      });
    });

    // Add current projects
    projects.forEach(project => {
      const key = `${project.name}-${project.manager}`;
      if (!projectsMap.has(key)) {
        projectsMap.set(key, {
          project,
          weeklyData: []
        });
      }
    });

    // Sort weekly data by date (descending)
    projectsMap.forEach(data => {
      data.weeklyData.sort((a, b) => b.week.startDate.getTime() - a.week.startDate.getTime());
    });

    return Array.from(projectsMap.values());
  }, [weeklyHistory, projects]);

  // Get unique values for filters
  const uniqueProjects = useMemo(() => {
    return [...new Set(allProjectsData.map(p => p.project.name))].sort();
  }, [allProjectsData]);

  const uniqueCategories = useMemo(() => {
    return [...new Set(allProjectsData.map(p => p.project.category))].sort();
  }, [allProjectsData]);

  const uniqueManagers = useMemo(() => {
    return [...new Set(allProjectsData.map(p => p.project.manager))].sort();
  }, [allProjectsData]);

  // Filter projects based on search and filters
  const filteredProjects = useMemo(() => {
    let filtered = [...allProjectsData];

    // Search filter
    if (searchQuery) {
      filtered = filtered.filter(data =>
        data.project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        data.project.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        data.project.manager.toLowerCase().includes(searchQuery.toLowerCase()) ||
        data.project.developers.some(dev => 
          dev.toLowerCase().includes(searchQuery.toLowerCase())
        )
      );
    }

    // Project filter
    if (selectedProject !== "all") {
      filtered = filtered.filter(data => data.project.name === selectedProject);
    }

    // Category filter
    if (selectedCategory !== "all") {
      filtered = filtered.filter(data => data.project.category === selectedCategory);
    }

    // Manager filter
    if (selectedManager !== "all") {
      filtered = filtered.filter(data => data.project.manager === selectedManager);
    }

    return filtered;
  }, [allProjectsData, searchQuery, selectedProject, selectedCategory, selectedManager]);

  const getProjectStats = (projectData: typeof allProjectsData[0]) => {
    const totalWeeks = projectData.weeklyData.length;
    const completedWeeks = projectData.weeklyData.filter(data => 
      data.projectData.weeklyCall.status === "done" &&
      data.projectData.weeklyUpdatesNew.status === "done" &&
      data.projectData.codeReviewTesting.status === "code-review-done"
    ).length;
    
    const averageRating = projectData.weeklyData.length > 0 
      ? projectData.weeklyData.reduce((sum, data) => 
          sum + (data.projectData.weeklyRating?.averageRating || 0), 0) / projectData.weeklyData.length
      : 0;

    return { totalWeeks, completedWeeks, averageRating };
  };

  const selectedProjectData = selectedProject !== "all" 
    ? filteredProjects.find(p => p.project.name === selectedProject)
    : null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            <div className="p-2 bg-green-100 rounded-lg">
              <FolderOpen className="h-5 w-5 text-green-600" />
            </div>
            Project-Wise Weekly Updates
          </CardTitle>
          <p className="text-muted-foreground">
            Track weekly progress and updates for each project across time periods
          </p>
        </CardHeader>
      </Card>

      {/* Search and Filter Controls */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Search & Filter Projects
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Search Projects</label>
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by name, manager, developer..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Project</label>
              <Select value={selectedProject} onValueChange={setSelectedProject}>
                <SelectTrigger>
                  <SelectValue placeholder="Select project" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Projects</SelectItem>
                  {uniqueProjects.map(project => (
                    <SelectItem key={project} value={project}>
                      {project}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Category</label>
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {uniqueCategories.map(category => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Manager</label>
              <Select value={selectedManager} onValueChange={setSelectedManager}>
                <SelectTrigger>
                  <SelectValue placeholder="Select manager" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Managers</SelectItem>
                  {uniqueManagers.map(manager => (
                    <SelectItem key={manager} value={manager}>
                      {manager}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>


      {/* Projects List */}
      <div className="space-y-4">
        {filteredProjects.length === 0 ? (
          <Card>
            <CardContent className="flex items-center justify-center py-16">
              <div className="text-center">
                <FolderOpen className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">No Projects Found</h3>
                <p className="text-muted-foreground">
                  No projects match your current search and filter criteria.
                </p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredProjects.map((projectData, index) => {
              const stats = getProjectStats(projectData);
              return (
                <Card 
                  key={`${projectData.project.name}-${projectData.project.manager}`}
                  className="hover:shadow-lg transition-shadow"
                >
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="space-y-2">
                        <CardTitle className="flex items-center gap-2">
                          <Target className="h-5 w-5 text-primary" />
                          {projectData.project.name}
                        </CardTitle>
                        <CardDescription>
                          {projectData.project.description || "No description available"}
                        </CardDescription>
                        <div className="flex flex-wrap gap-2">
                          <Badge variant="outline">{projectData.project.category}</Badge>
                          <Badge variant="outline">{projectData.project.stage}</Badge>
                          <Badge variant="outline">{projectData.project.manager}</Badge>
                        </div>
                      </div>
                      <div className="text-right space-y-1">
                        <div className="text-2xl font-bold text-primary">
                          {stats.totalWeeks}
                        </div>
                        <div className="text-xs text-muted-foreground">weeks tracked</div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Project Stats */}
                    <div className="grid grid-cols-3 gap-4 text-center">
                      <div>
                        <div className="text-lg font-semibold text-green-600">
                          {stats.completedWeeks}
                        </div>
                        <div className="text-xs text-muted-foreground">Completed Weeks</div>
                      </div>
                      <div>
                        <div className="text-lg font-semibold text-blue-600">
                          {stats.totalWeeks - stats.completedWeeks}
                        </div>
                        <div className="text-xs text-muted-foreground">Pending Weeks</div>
                      </div>
                      <div>
                        <div className="text-lg font-semibold text-purple-600">
                          {stats.averageRating.toFixed(1)}
                        </div>
                        <div className="text-xs text-muted-foreground">Avg Rating</div>
                      </div>
                    </div>

                    {/* Weekly Timeline */}
                    {projectData.weeklyData.length > 0 && (
                      <div className="space-y-2">
                        <h4 className="text-sm font-medium flex items-center gap-2">
                          <Calendar className="h-4 w-4" />
                          Recent Weekly Updates
                        </h4>
                        <div className="space-y-2 max-h-48 overflow-y-auto">
                          {projectData.weeklyData.slice(0, 5).map((weekData, weekIndex) => (
                            <div 
                              key={weekData.week.weekRange}
                              className="flex items-center justify-between p-2 rounded border bg-muted/30 text-sm"
                            >
                              <div>
                                <div className="font-medium">{weekData.week.weekRange}</div>
                                <div className="text-xs text-muted-foreground">
                                  Stage: {weekData.projectData.stage}
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <Badge 
                                  variant={
                                    weekData.projectData.weeklyCall.status === "done" ? "default" :
                                    weekData.projectData.weeklyCall.status === "pending" ? "secondary" : "outline"
                                  }
                                  className="text-xs"
                                >
                                  {weekData.projectData.weeklyCall.status}
                                </Badge>
                                {weekData.projectData.weeklyRating?.averageRating && (
                                  <Badge variant="outline" className="text-xs">
                                    {weekData.projectData.weeklyRating.averageRating}/5
                                  </Badge>
                                )}
                              </div>
                            </div>
                          ))}
                          {projectData.weeklyData.length > 5 && (
                            <div className="text-center text-xs text-muted-foreground">
                              + {projectData.weeklyData.length - 5} more weeks
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* View Full History Button */}
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full"
                      onClick={() => {
                        console.log('Project-wise Updates - View Full History clicked for:', projectData.project.name);
                        setSelectedProject(
                          selectedProject === projectData.project.name ? "all" : projectData.project.name
                        );
                      }}
                    >
                      {selectedProject === projectData.project.name ? "Hide" : "View"} Full History
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {/* Selected Project Detailed View */}
        {selectedProjectData && selectedProject !== "all" && (
          <Card className="border-primary shadow-lg">
            <CardHeader className="bg-gradient-to-r from-primary/10 to-secondary/10">
              <CardTitle className="text-xl flex items-center gap-3">
                <FolderOpen className="h-5 w-5" />
                Detailed History: {selectedProjectData.project.name}
              </CardTitle>
              <CardDescription>
                Complete weekly tracking history for this project
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6">
              {selectedProjectData.weeklyData.length > 0 ? (
                <div className="space-y-4">
                  {selectedProjectData.weeklyData.map((weekData) => (
                    <Card key={weekData.week.weekRange} className="border">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-lg flex items-center justify-between">
                          <span className="flex items-center gap-2">
                            <Calendar className="h-4 w-4" />
                            {weekData.week.weekRange}
                          </span>
                          <Badge variant="secondary">
                            Rating: {weekData.projectData.weeklyRating?.averageRating || 0}/5
                          </Badge>
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <ProjectGroupTable
                          projects={[weekData.projectData]}
                          onUpdateProject={() => {}} // Read-only
                          onEditProject={() => {}} // Read-only
                          onDeleteProject={() => {}} // Read-only
                          isReadOnly={true}
                        />
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Calendar className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-xl font-semibold mb-2">No Weekly Data</h3>
                  <p className="text-muted-foreground">
                    This project has no recorded weekly updates yet.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};
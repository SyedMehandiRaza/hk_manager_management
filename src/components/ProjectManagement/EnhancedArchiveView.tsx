import { useState, useMemo } from "react";
import { WeeklyData, Project } from "@/types/project";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Calendar, Filter, Archive, FolderOpen } from "lucide-react";
import { getAvailableYears, getAvailableMonths, getCurrentWeekRange } from "@/utils/dateUtils";

interface EnhancedArchiveViewProps {
  weeklyHistory: WeeklyData[];
  projects: Project[];
  onRestoreProject?: (id: string) => void;
}

export const EnhancedArchiveView = ({ 
  weeklyHistory, 
  projects, 
  onRestoreProject 
}: EnhancedArchiveViewProps) => {
  const [selectedYear, setSelectedYear] = useState<string>("all");
  const [selectedMonth, setSelectedMonth] = useState<string>("all");
  const [selectedWeek, setSelectedWeek] = useState<string>("all");

  // Get all data including archived projects
  const allProjects = [...projects, ...weeklyHistory.flatMap(w => w.projects)];
  const availableYears = getAvailableYears(allProjects);
  const availableMonths = selectedYear !== "all" ? getAvailableMonths(allProjects, parseInt(selectedYear)) : [];

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  // Filter weekly history based on selections
  const filteredHistory = useMemo(() => {
    let filtered = [...weeklyHistory];

    if (selectedYear !== "all") {
      const year = parseInt(selectedYear);
      filtered = filtered.filter(week => 
        week.startDate.getFullYear() === year || week.endDate.getFullYear() === year
      );
    }

    if (selectedMonth !== "all") {
      const month = parseInt(selectedMonth);
      filtered = filtered.filter(week => 
        week.startDate.getMonth() === month || week.endDate.getMonth() === month
      );
    }

    if (selectedWeek !== "all") {
      filtered = filtered.filter(week => week.weekRange === selectedWeek);
    }

    // Sort in ascending order (oldest first)
    return filtered.sort((a, b) => a.startDate.getTime() - b.startDate.getTime());
  }, [weeklyHistory, selectedYear, selectedMonth, selectedWeek]);

  // Get available weeks for selected year/month
  const availableWeeks = useMemo(() => {
    let weeks = weeklyHistory;
    
    if (selectedYear !== "all") {
      const year = parseInt(selectedYear);
      weeks = weeks.filter(week => 
        week.startDate.getFullYear() === year || week.endDate.getFullYear() === year
      );
    }
    
    if (selectedMonth !== "all") {
      const month = parseInt(selectedMonth);
      weeks = weeks.filter(week => 
        week.startDate.getMonth() === month || week.endDate.getMonth() === month
      );
    }
    
    return weeks.map(w => w.weekRange);
  }, [weeklyHistory, selectedYear, selectedMonth]);

  const getTotalProjects = () => filteredHistory.reduce((sum, week) => sum + week.projects.length, 0);

  return (
    <div className="space-y-6">
      {/* Filter Controls */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Archive Filters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Year</label>
              <Select value={selectedYear} onValueChange={setSelectedYear}>
                <SelectTrigger>
                  <SelectValue placeholder="Select year" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Years</SelectItem>
                  {availableYears.map(year => (
                    <SelectItem key={year} value={year.toString()}>
                      {year}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Month</label>
              <Select 
                value={selectedMonth} 
                onValueChange={setSelectedMonth}
                disabled={selectedYear === "all"}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select month" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Months</SelectItem>
                  {availableMonths.map(month => (
                    <SelectItem key={month} value={month.toString()}>
                      {monthNames[month]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Week</label>
              <Select 
                value={selectedWeek} 
                onValueChange={setSelectedWeek}
                disabled={selectedYear === "all"}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select week" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Weeks</SelectItem>
                  {availableWeeks.map(week => (
                    <SelectItem key={week} value={week}>
                      {week}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>


      {/* Weekly History */}
      <div className="space-y-4">
        {filteredHistory.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <Archive className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">No Archive Data</h3>
              <p className="text-muted-foreground">
                No archived data found for the selected filters.
              </p>
            </CardContent>
          </Card>
        ) : (
          filteredHistory.map((week, index) => (
            <Card key={week.weekRange} className="overflow-hidden">
              <CardHeader className="bg-muted/50">
                <CardTitle className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <Calendar className="h-5 w-5" />
                    {week.weekRange}
                  </span>
                  <Badge variant="secondary">
                    {week.projects.length} project{week.projects.length !== 1 ? 's' : ''}
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                {week.projects.length === 0 ? (
                  <p className="text-muted-foreground text-center py-4">
                    No projects for this week
                  </p>
                ) : (
                  <div className="space-y-4">
                    {week.projects.map((project, projectIndex) => (
                      <div key={project.id}>
                        <div className="flex items-start justify-between">
                          <div className="space-y-2">
                            <h4 className="font-medium">{project.name}</h4>
                            <p className="text-sm text-muted-foreground">{project.description}</p>
                            <div className="flex flex-wrap gap-2">
                              <Badge variant="outline">{project.category}</Badge>
                              <Badge variant="outline">{project.stage}</Badge>
                              <Badge variant="outline">{project.manager}</Badge>
                              {project.weeklyRating?.averageRating && (
                                <Badge variant="outline">
                                  Rating: {project.weeklyRating.averageRating}/5
                                </Badge>
                              )}
                            </div>
                          </div>
                          {project.isArchived && onRestoreProject && (
                            <button
                              onClick={() => onRestoreProject(project.id)}
                              className="text-sm text-primary hover:underline"
                            >
                              Restore
                            </button>
                          )}
                        </div>
                        {projectIndex < week.projects.length - 1 && (
                          <Separator className="mt-4" />
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};
import { useState } from "react";
import { Employee, Project, ProjectHistory, WeeklyData } from "@/types/project";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ProjectGroupTable } from "../ProjectGroupTable";
import { PendingTasksMemo } from "../PendingTasksMemo";
import { Calendar, Clock, FolderOpen, TrendingUp, CheckCircle, AlertCircle } from "lucide-react";
import { normalizeDate } from "@/utils/dateUtils";

interface PreviousWeeksTabProps {
  weeklyHistory: WeeklyData[];
  currentUserRole?: string;
  activeDevelopers: Employee[];
  activeTesters: Employee[];
  employees: Employee[];
  onAddProject: (project: Project, weekId?: string) => void;
  onDeleteProject?: (id: string, weekId?: string) => void;
  onProjectUpdate: (id: string, field: keyof Project, value: any, weekId?: string) => void;
}

export const PreviousWeeksTab = ({
  weeklyHistory,
  activeDevelopers,
  activeTesters,
  onAddProject,
  onDeleteProject,
  onProjectUpdate,
  employees
}: PreviousWeeksTabProps) => {
  const [selectedWeek, setSelectedWeek] = useState<string | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  // Combine real history with dummy data, keep only last 8 weeks in descending order
  const allHistory = weeklyHistory
    .sort((a, b) => normalizeDate(b.startDate).getTime() - normalizeDate(a.startDate).getTime())
    .slice(0, 8);

  const selectedWeekData = allHistory.find(week => week.weekRange === selectedWeek);
  // console.log(selectedWeekData, "seletected week data ")

  const handleViewDetails = (weekRange: string) => {
    setSelectedWeek(weekRange);
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setSelectedWeek(null);
  };

  const getWeekStats = (week: WeeklyData) => {
    if (week.projects.length === 0) return { total: 0, completed: 0, active: 0, pending: 0 };

    const total = week.projects.length;
    const completed = week.projects.filter(p =>
      p.weeklyCall.status === "done" &&
      p.weeklyUpdatesNew.status === "done" &&
      p.codeReviewTesting.status === "code-review-done"
    ).length;
    const active = week.projects.filter(p =>
      p.weeklyCall.status === "pending" ||
      p.weeklyUpdatesNew.status === "not-done" ||
      p.codeReviewTesting.status === "code-review-not-done"
    ).length;
    const pending = total - completed - active;

    return { total, completed, active, pending };
  };

  return (
    <div className="space-y-6">

      {/* Weekly History Grid */}
      {allHistory.length === 0 ? (
        <Card>
          <CardContent className="flex items-center justify-center py-16">
            <div className="text-center">
              <Clock className="h-16 w-16 text-muted-foreground mx-auto mb-4 animate-pulse" />
              <h3 className="text-xl font-semibold mb-2">No Previous Weeks Available</h3>
              <p className="text-muted-foreground">
                Complete your first week to see historical data here
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {allHistory.map((week, index) => {
              const stats = getWeekStats(week);
              const completionRate = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;

              return (
                <Card
                  key={week.weekRange}
                  className={`cursor-pointer transition-all duration-300 hover:shadow-lg hover:scale-105 ${selectedWeek === week.weekRange
                    ? 'border-primary shadow-lg ring-2 ring-primary/20'
                    : 'hover:border-primary/30'
                    }`}
                >
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <div className="p-1 bg-primary/10 rounded">
                        <Calendar className="h-3 w-3 text-primary" />
                      </div>
                      Week {index + 1}
                    </CardTitle>
                    <CardDescription className="text-xs">
                      {week.weekRange}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Projects:</span>
                      <Badge variant="secondary">{stats.total}</Badge>
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span>Completion Rate</span>
                        <span className="font-medium">{completionRate}%</span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div
                          className="bg-gradient-to-r from-primary to-primary/80 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${completionRate}%` }}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-1 text-xs">
                      <div className="text-center">
                        <div className="text-sm font-bold text-green-600">{stats.completed}</div>
                        <div className="text-muted-foreground">Done</div>
                      </div>
                      <div className="text-center">
                        <div className="text-sm font-bold text-blue-600">{stats.active}</div>
                        <div className="text-muted-foreground">Active</div>
                      </div>
                      <div className="text-center">
                        <div className="text-sm font-bold text-amber-600">{stats.pending}</div>
                        <div className="text-muted-foreground">Pending</div>
                      </div>
                    </div>

                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full text-xs"
                      onClick={() => handleViewDetails(week.weekRange)}
                    >
                      View Details
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </>
      )}

      {/* Week Details Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={handleCloseDialog}>
        <DialogContent className="max-w-6xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl flex items-center gap-3">
              <Calendar className="h-5 w-5" />
              Week Details: {selectedWeek}
            </DialogTitle>
          </DialogHeader>
          {selectedWeekData && (
            <div className="space-y-6 p-2">
              <div className="text-sm text-muted-foreground">
                Historical snapshot of {selectedWeekData.projects.length} projects during this week
              </div>

              {selectedWeekData.projects.length > 0 ? (
                <div>
                  {/* Pending Tasks Memo */}
                  <PendingTasksMemo
                    activeTesters={activeTesters}
                    activeDevelopers={activeDevelopers}
                    weekData={selectedWeekData}
                    onAddProject={onAddProject}
                    onDeleteProject={onDeleteProject}
                    onProjectUpdate={onProjectUpdate}
                    employees={employees}
                  />

                  {/* Week Statistics */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    {(() => {
                      const stats = getWeekStats(selectedWeekData);
                      return (
                        <>
                          <div className="flex items-center gap-3 p-4 bg-muted/50 rounded-lg">
                            <FolderOpen className="h-8 w-8 text-primary" />
                            <div>
                              <p className="text-sm text-muted-foreground">Total</p>
                              <p className="text-2xl font-bold">{stats.total}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3 p-4 bg-green-50 rounded-lg">
                            <CheckCircle className="h-8 w-8 text-green-600" />
                            <div>
                              <p className="text-sm text-muted-foreground">Completed</p>
                              <p className="text-2xl font-bold text-green-600">{stats.completed}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3 p-4 bg-blue-50 rounded-lg">
                            <TrendingUp className="h-8 w-8 text-blue-600" />
                            <div>
                              <p className="text-sm text-muted-foreground">Active</p>
                              <p className="text-2xl font-bold text-blue-600">{stats.active}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3 p-4 bg-amber-50 rounded-lg">
                            <AlertCircle className="h-8 w-8 text-amber-600" />
                            <div>
                              <p className="text-sm text-muted-foreground">Pending</p>
                              <p className="text-2xl font-bold text-amber-600">{stats.pending}</p>
                            </div>
                          </div>
                        </>
                      );
                    })()}
                  </div>

                  <ProjectGroupTable
                    projects={selectedWeekData.projects}
                    onUpdateProject={() => { }} // Read-only for history
                    onEditProject={() => { }} // Read-only for history
                    onDeleteProject={() => { }} // Read-only for history
                    isReadOnly={true}
                  />
                </div>
              ) : (
                <div className="text-center py-12">
                  <FolderOpen className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-xl font-semibold mb-2">No Projects This Week</h3>
                  <p className="text-muted-foreground">
                    This week had no project activity recorded
                  </p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

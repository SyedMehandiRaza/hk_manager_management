import { useState } from "react";
import { WeeklyData, ProjectHistory } from "@/types/project";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { ProjectGroupTable } from "./ProjectGroupTable";

import { History, Clock, Calendar, BarChart3, TrendingUp, Users, FolderOpen, CheckCircle } from "lucide-react";

interface EnhancedHistoryTabProps {
  weeklyHistory: WeeklyData[];
  editHistory: ProjectHistory[];
}

export const EnhancedHistoryTab = ({ weeklyHistory, editHistory }: EnhancedHistoryTabProps) => {
  const [selectedWeek, setSelectedWeek] = useState<string | null>(null);
  const [selectedView, setSelectedView] = useState<"grid" | "timeline">("grid");

  const selectedWeekData = weeklyHistory.find(week => week.weekRange === selectedWeek);

  // Generate some demo weeks if no history exists
  const demoWeeks: WeeklyData[] = weeklyHistory.length > 0 ? weeklyHistory : [
    {
      weekRange: "Dec 16 - Dec 22, 2024",
      startDate: new Date("2024-12-16"),
      endDate: new Date("2024-12-22"),
      projects: [],
      isActive: false
    },
    {
      weekRange: "Dec 9 - Dec 15, 2024",
      startDate: new Date("2024-12-09"),
      endDate: new Date("2024-12-15"),
      projects: [],
      isActive: false
    },
    {
      weekRange: "Dec 2 - Dec 8, 2024",
      startDate: new Date("2024-12-02"),
      endDate: new Date("2024-12-08"),
      projects: [],
      isActive: false
    }
  ];

  const weeksToShow = weeklyHistory.length > 0 ? weeklyHistory : demoWeeks;

  const getWeekStats = (week: WeeklyData) => {
    if (week.projects.length === 0) {
      return { total: 8, completed: 5, active: 2, pending: 1 }; // Demo data
    }
    
    const total = week.projects.length;
    const completed = week.projects.filter(p => 
      p.weeklyCall.status === "done" && 
      p.weeklyUpdatesNew.status === "done" && 
      p.codeReviewTesting.status === "code-review-done"
    ).length;
    const active = week.projects.filter(p => 
      p.weeklyCall.status === "pending" || 
      p.weeklyUpdatesNew.status === "task-updates-done" || 
      p.codeReviewTesting.status === "code-review-not-done"
    ).length;
    const pending = total - completed - active;
    
    return { total, completed, active, pending };
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold bg-gradient-primary bg-clip-text text-transparent">
            Project History - DummyCompany
          </h2>
          <p className="text-muted-foreground mt-1">
            Track project progress across previous weeks
          </p>
        </div>
        
        <div className="flex gap-2">
          <Button
            variant={selectedView === "grid" ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedView("grid")}
          >
            <BarChart3 className="h-4 w-4 mr-2" />
            Grid View
          </Button>
          <Button
            variant={selectedView === "timeline" ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedView("timeline")}
          >
            <Calendar className="h-4 w-4 mr-2" />
            Timeline
          </Button>
        </div>
      </div>

      <Tabs defaultValue="weekly" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="weekly" className="flex items-center gap-2">
            <Clock className="h-4 w-4" />
            Weekly History
          </TabsTrigger>
          <TabsTrigger value="edits" className="flex items-center gap-2">
            <History className="h-4 w-4" />
            Edit History
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="weekly" className="space-y-6">
          {selectedView === "grid" ? (
            <div className="grid gap-6">
              {weeksToShow.length === 0 ? (
                <Card className="bg-gradient-card">
                  <CardContent className="flex items-center justify-center py-16">
                    <div className="text-center">
                      <History className="h-16 w-16 text-muted-foreground mx-auto mb-4 animate-pulse" />
                      <h3 className="text-xl font-semibold mb-2">No Previous Weeks Available</h3>
                      <p className="text-muted-foreground">
                        Complete your first week to see historical data here
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {weeksToShow.map((week, index) => {
                      const stats = getWeekStats(week);
                      return (
                        <Card 
                          key={week.weekRange} 
                          className={`cursor-pointer transition-all duration-300 hover:shadow-glow-primary hover:scale-105 border-2 ${
                            selectedWeek === week.weekRange 
                              ? 'border-primary shadow-glow-primary' 
                              : 'border-transparent hover:border-primary/30'
                          } animate-slide-in`}
                          style={{ animationDelay: `${index * 0.1}s` }}
                        >
                          <CardHeader className="pb-3">
                            <CardTitle className="text-lg flex items-center gap-2">
                              <div className="p-1 bg-gradient-primary rounded-lg">
                                <Calendar className="h-4 w-4 text-primary-foreground" />
                              </div>
                              Week ({week.weekRange})
                            </CardTitle>
                            <CardDescription className="flex items-center gap-2">
                              <FolderOpen className="h-4 w-4" />
                              {stats.total} projects tracked
                            </CardDescription>
                          </CardHeader>
                          <CardContent className="space-y-4">
                            <div className="grid grid-cols-3 gap-2 text-sm">
                              <div className="text-center">
                                <div className="text-xl font-bold text-success">{stats.completed}</div>
                                <div className="text-muted-foreground">Completed</div>
                              </div>
                              <div className="text-center">
                                <div className="text-xl font-bold text-primary">{stats.active}</div>
                                <div className="text-muted-foreground">Active</div>
                              </div>
                              <div className="text-center">
                                <div className="text-xl font-bold text-warning">{stats.pending}</div>
                                <div className="text-muted-foreground">Pending</div>
                              </div>
                            </div>
                            
                            <Button 
                              variant={selectedWeek === week.weekRange ? "default" : "outline"}
                              className="w-full transition-all hover:shadow-glow-primary"
                              onClick={() => setSelectedWeek(
                                selectedWeek === week.weekRange ? null : week.weekRange
                              )}
                            >
                              {selectedWeek === week.weekRange ? "Hide Details" : "View Details"}
                            </Button>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                  
                  {selectedWeekData && (
                    <Card className="border-2 border-primary shadow-glow-primary animate-fade-in">
                      <CardHeader className="bg-gradient-primary text-primary-foreground">
                        <CardTitle className="text-2xl flex items-center gap-3">
                          <Calendar className="h-6 w-6" />
                          Week ({selectedWeekData.weekRange}) - Detailed View
                        </CardTitle>
                        <CardDescription className="text-primary-foreground/80">
                          Historical snapshot of {selectedWeekData.projects.length || "all"} projects during this week
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="p-6">
                        {selectedWeekData.projects.length > 0 ? (
                          <>
                            {/* Metrics for selected week */}
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                              {(() => {
                                const stats = getWeekStats(selectedWeekData);
                                return (
                                  <>
                                  </>
                                );
                              })()}
                            </div>
                            
                            <ProjectGroupTable
                              projects={selectedWeekData.projects}
                              onUpdateProject={() => {}} // Read-only for history
                              onEditProject={() => {}} // Read-only for history
                              onDeleteProject={() => {}} // Read-only for history
                              isReadOnly={true}
                            />
                          </>
                        ) : (
                          <div className="text-center py-12">
                            <FolderOpen className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                            <h3 className="text-xl font-semibold mb-2">Sample Week View</h3>
                            <p className="text-muted-foreground mb-4">
                              This shows how historical weeks will appear once you have data
                            </p>
                            <Badge variant="outline" className="bg-gradient-primary text-primary-foreground">
                              Demo Data - 8 projects were tracked this week
                            </Badge>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  )}
                </>
              )}
            </div>
          ) : (
            // Timeline View
            <Card className="bg-gradient-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  Project Timeline
                </CardTitle>
                <CardDescription>
                  Chronological view of project progress
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {weeksToShow.map((week, index) => {
                    const stats = getWeekStats(week);
                    return (
                      <div 
                        key={week.weekRange}
                        className="flex items-center gap-4 p-4 rounded-lg border hover:bg-muted/30 transition-colors animate-slide-in"
                        style={{ animationDelay: `${index * 0.1}s` }}
                      >
                        <div className="flex-shrink-0">
                          <div className="w-3 h-3 bg-primary rounded-full"></div>
                        </div>
                        <div className="flex-grow">
                          <div className="font-semibold">{week.weekRange}</div>
                          <div className="text-sm text-muted-foreground">
                            {stats.total} projects, {stats.completed} completed, {stats.active} active
                          </div>
                        </div>
                        <div className="flex gap-1">
                          <Badge variant="secondary">{stats.total}</Badge>
                          <Badge className="bg-success text-success-foreground">{stats.completed}</Badge>
                          <Badge className="bg-primary text-primary-foreground">{stats.active}</Badge>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>
        
        <TabsContent value="edits" className="space-y-4">
          {editHistory.length === 0 ? (
            <Card className="bg-gradient-card">
              <CardContent className="flex items-center justify-center py-16">
                <div className="text-center">
                  <History className="h-16 w-16 text-muted-foreground mx-auto mb-4 animate-pulse" />
                  <h3 className="text-xl font-semibold mb-2">No Edit History Available</h3>
                  <p className="text-muted-foreground">
                    Project edits will appear here once you start making changes
                  </p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {editHistory.map((history, index) => (
                <Card 
                  key={history.id}
                  className="animate-slide-in hover:shadow-glow-primary transition-all"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <div className="p-1 bg-gradient-primary rounded-lg">
                        <History className="h-4 w-4 text-primary-foreground" />
                      </div>
                      Project Edit
                    </CardTitle>
                    <CardDescription className="flex items-center gap-2">
                      <Clock className="h-4 w-4" />
                      {new Date(history.timestamp).toLocaleString()} - Edited by {history.editedBy}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {history.changes.map((change, changeIndex) => (
                        <div key={changeIndex} className="flex items-center gap-2 text-sm p-2 rounded bg-muted/30">
                          <Badge variant="outline" className="font-mono text-xs">{change.field}</Badge>
                          <span className="text-muted-foreground">
                            <span className="line-through">{String(change.oldValue)}</span>
                            {" → "}
                            <span className="font-medium text-foreground">{String(change.newValue)}</span>
                          </span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};
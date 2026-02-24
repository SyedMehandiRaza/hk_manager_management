import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Archive, Calendar, ChevronDown, ChevronRight, Folder, FolderOpen, Clock } from "lucide-react";
import { ArchiveYear, ArchiveMonth, generateArchiveData } from "@/utils/dummyHistoryData";
import { ProjectGroupTable } from "./ProjectGroupTable";
import { WeeklyData } from "@/types/project";

export const ArchiveView = () => {
  const [archiveData, setArchiveData] = useState<ArchiveYear[]>([]);
  const [expandedYears, setExpandedYears] = useState<Set<number>>(new Set());
  const [expandedMonths, setExpandedMonths] = useState<Set<string>>(new Set());
  const [selectedWeek, setSelectedWeek] = useState<string | null>(null);
  const [selectedArchiveData, setSelectedArchiveData] = useState<any>(null);

  useEffect(() => {
    setArchiveData(generateArchiveData());
  }, []);

  const toggleYear = (year: number) => {
    const newExpanded = new Set(expandedYears);
    if (newExpanded.has(year)) {
      newExpanded.delete(year);
      // Close all months in this year
      const monthsToClose = archiveData
        .find(y => y.year === year)
        ?.months.map(m => `${year}-${m.monthNumber}`) || [];
      monthsToClose.forEach(monthKey => {
        const newExpandedMonths = new Set(expandedMonths);
        newExpandedMonths.delete(monthKey);
        setExpandedMonths(newExpandedMonths);
      });
    } else {
      newExpanded.add(year);
    }
    setExpandedYears(newExpanded);
  };

  const toggleMonth = (year: number, monthNumber: number) => {
    const monthKey = `${year}-${monthNumber}`;
    const newExpanded = new Set(expandedMonths);
    if (newExpanded.has(monthKey)) {
      newExpanded.delete(monthKey);
    } else {
      newExpanded.add(monthKey);
    }
    setExpandedMonths(newExpanded);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <Archive className="h-6 w-6" />
        <h2 className="text-2xl font-bold">Project Archive</h2>
        <Badge variant="secondary">
          {archiveData.reduce((total, year) => total + year.totalProjects, 0)} Total Projects
        </Badge>
      </div>

      {archiveData.length === 0 ? (
        <Card>
          <CardContent className="flex items-center justify-center py-12">
            <div className="text-center">
              <Archive className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-lg text-muted-foreground">Loading archive data...</p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {/* Archive Hierarchy */}
          <div className="grid gap-4">
            {archiveData.map((yearData) => (
              <Card key={yearData.year} className="overflow-hidden">
                <Collapsible
                  open={expandedYears.has(yearData.year)}
                  onOpenChange={() => toggleYear(yearData.year)}
                >
                  <CollapsibleTrigger asChild>
                    <CardHeader className="cursor-pointer hover:bg-muted/50 transition-colors">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          {expandedYears.has(yearData.year) ? (
                            <FolderOpen className="h-5 w-5 text-warning" />
                          ) : (
                            <Folder className="h-5 w-5 text-muted-foreground" />
                          )}
                          <div>
                            <CardTitle className="text-xl">Year {yearData.year}</CardTitle>
                            <CardDescription>
                              {yearData.months.length} months • {yearData.totalProjects} projects
                            </CardDescription>
                          </div>
                        </div>
                        {expandedYears.has(yearData.year) ? (
                          <ChevronDown className="h-5 w-5" />
                        ) : (
                          <ChevronRight className="h-5 w-5" />
                        )}
                      </div>
                    </CardHeader>
                  </CollapsibleTrigger>
                  
                  <CollapsibleContent>
                    <CardContent className="pt-0">
                      <div className="grid gap-3 ml-6">
                        {yearData.months.map((monthData) => (
                          <Card key={`${yearData.year}-${monthData.monthNumber}`} className="border-l-4 border-l-primary">
                            <Collapsible
                              open={expandedMonths.has(`${yearData.year}-${monthData.monthNumber}`)}
                              onOpenChange={() => toggleMonth(yearData.year, monthData.monthNumber)}
                            >
                              <CollapsibleTrigger asChild>
                                <CardHeader className="cursor-pointer hover:bg-muted/30 transition-colors py-3">
                                  <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                      <Calendar className="h-4 w-4 text-primary" />
                                      <div>
                                        <CardTitle className="text-lg">{monthData.month} {yearData.year}</CardTitle>
                                        <CardDescription>
                                          {monthData.weeks.length} weeks • {monthData.weeks.reduce((total, week) => total + week.projects.length, 0)} projects
                                        </CardDescription>
                                      </div>
                                    </div>
                                    {expandedMonths.has(`${yearData.year}-${monthData.monthNumber}`) ? (
                                      <ChevronDown className="h-4 w-4" />
                                    ) : (
                                      <ChevronRight className="h-4 w-4" />
                                    )}
                                  </div>
                                </CardHeader>
                              </CollapsibleTrigger>
                              
                              <CollapsibleContent>
                                <CardContent className="pt-0">
                                  <div className="grid gap-2 ml-6">
                                    {monthData.weeks.map((weekData, index) => (
                                      <Card 
                                        key={index} 
                                        className="cursor-pointer hover:shadow-md transition-shadow border-l-2 border-l-secondary"
                                      >
                                         <CardHeader 
                                           className="py-3 cursor-pointer hover:bg-muted/50"
                                           onClick={() => {
                                             setSelectedWeek(weekData.weekRange);
                                             setSelectedArchiveData(weekData);
                                           }}
                                         >
                                          <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                              <Clock className="h-4 w-4 text-secondary" />
                                              <div>
                                                <CardTitle className="text-base">Week ({weekData.weekRange})</CardTitle>
                                                <CardDescription>
                                                  {weekData.projects.length} projects
                                                </CardDescription>
                                              </div>
                                            </div>
                                             <Button 
                                               variant="outline" 
                                               size="sm"
                                                onClick={(e) => {
                                                  e.stopPropagation();
                                                  console.log('View Details clicked for week:', weekData.weekRange);
                                                  if (selectedWeek === weekData.weekRange) {
                                                    setSelectedWeek(null);
                                                    setSelectedArchiveData(null);
                                                  } else {
                                                    setSelectedWeek(weekData.weekRange);
                                                    setSelectedArchiveData(weekData);
                                                  }
                                                }}
                                             >
                                               {selectedWeek === weekData.weekRange ? "Hide Details" : "View Details"}
                                             </Button>
                                          </div>
                                        </CardHeader>
                                      </Card>
                                    ))}
                                  </div>
                                </CardContent>
                              </CollapsibleContent>
                            </Collapsible>
                          </Card>
                        ))}
                      </div>
                    </CardContent>
                  </CollapsibleContent>
                </Collapsible>
              </Card>
            ))}
          </div>

          {/* Selected Week Details */}
          {selectedArchiveData && (
            <Card className="border-2 border-primary">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  Week ({selectedWeek}) - Archive Details
                </CardTitle>
                <CardDescription>
                  Archived data for {selectedArchiveData.projects?.length || 0} projects
                </CardDescription>
              </CardHeader>
              <CardContent>
                {selectedArchiveData.projects && selectedArchiveData.projects.length > 0 && (
                  <ProjectGroupTable
                    projects={selectedArchiveData.projects}
                    onUpdateProject={() => {}} // Read-only for archive
                    onEditProject={() => {}} // Read-only for archive
                    onDeleteProject={() => {}} // Read-only for archive
                    isReadOnly={true}
                  />
                )}
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
};
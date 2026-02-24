import { useState } from "react";
import { WeeklyData, ProjectHistory } from "@/types/project";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ProjectGroupTable } from "./ProjectGroupTable";
import { ArchiveView } from "./ArchiveView";
import { History, Clock } from "lucide-react";

interface HistoryTabProps {
  weeklyHistory: WeeklyData[];
  editHistory: ProjectHistory[];
}

export const HistoryTab = ({ weeklyHistory, editHistory }: HistoryTabProps) => {
  const [selectedWeek, setSelectedWeek] = useState<string | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  // Combine real history with dummy data
  const selectedWeekData = weeklyHistory.find(week => week.weekRange === selectedWeek);

  const handleViewDetails = (weekRange: string) => {
    setSelectedWeek(weekRange);
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setSelectedWeek(null);
  };

  return (
    <div className="space-y-6">
      <Tabs defaultValue="weekly" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="weekly">Weekly History</TabsTrigger>
          <TabsTrigger value="archive">Archive</TabsTrigger>
          <TabsTrigger value="edits">Edit History</TabsTrigger>
        </TabsList>
        
        <TabsContent value="weekly" className="space-y-4">
          <div className="grid gap-4">
            {weeklyHistory.length === 0 ? (
              <Card>
                <CardContent className="flex items-center justify-center py-12">
                  <div className="text-center">
                    <History className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-lg text-muted-foreground">No previous weeks available</p>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <>
                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                   {weeklyHistory.map((week) => (
                     <Card key={week.weekRange} className="cursor-pointer hover:shadow-red transition-shadow">
                       <CardHeader className="pb-3">
                         <CardTitle className="text-lg flex items-center gap-2">
                           <Clock className="h-5 w-5" />
                           Week ({week.weekRange})
                         </CardTitle>
                         <CardDescription>
                           {week.projects.length} projects tracked
                         </CardDescription>
                       </CardHeader>
                       <CardContent>
                          <Button 
                            variant="outline" 
                            className="w-full"
                            onClick={() => handleViewDetails(week.weekRange)}
                          >
                            View Details
                          </Button>
                       </CardContent>
                     </Card>
                   ))}
                 </div>
              </>
            )}
          </div>
        </TabsContent>

        <TabsContent value="archive" className="space-y-4">
          <ArchiveView />
        </TabsContent>
        
        <TabsContent value="edits" className="space-y-4">
          {editHistory.length === 0 ? (
            <Card>
              <CardContent className="flex items-center justify-center py-12">
                <div className="text-center">
                  <History className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-lg text-muted-foreground">No edit history available</p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {editHistory.map((history) => (
                <Card key={history.id}>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <History className="h-5 w-5" />
                      Project Edit
                    </CardTitle>
                    <CardDescription>
                      {new Date(history.timestamp).toLocaleString()} - Edited by {history.editedBy}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {history.changes.map((change, index) => (
                        <div key={index} className="flex items-center gap-2 text-sm">
                          <Badge variant="outline">{change.field}</Badge>
                          <span className="text-muted-foreground">
                            {String(change.oldValue)} → {String(change.newValue)}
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

      {/* Week Details Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={handleCloseDialog}>
        <DialogContent className="max-w-6xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Week ({selectedWeek}) - Details
            </DialogTitle>
          </DialogHeader>
          {selectedWeekData && (
            <div className="space-y-4">
              <div className="text-sm text-muted-foreground">
                Historical data for {selectedWeekData.projects.length} projects
              </div>
              <ProjectGroupTable
                projects={selectedWeekData.projects}
                onUpdateProject={() => {}} // Read-only for history
                onEditProject={() => {}} // Read-only for history
                onDeleteProject={() => {}} // Read-only for history
                isReadOnly={true}
              />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};
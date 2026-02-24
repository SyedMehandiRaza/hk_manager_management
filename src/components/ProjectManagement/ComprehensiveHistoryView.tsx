import { useState } from "react";
import { WeeklyData, ProjectHistory, Project, Employee } from "@/types/project";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { PreviousWeeksTab } from "./HistoryTabs/PreviousWeeksTab";
import { ArchiveTab } from "./HistoryTabs/ArchiveTab";
import { EditHistoryTab } from "./HistoryTabs/EditHistoryTab";
import { ProjectWiseUpdatesTab } from "./HistoryTabs/ProjectWiseUpdatesTab";
import { History, Clock, Archive, FolderOpen, Edit3 } from "lucide-react";

interface ComprehensiveHistoryViewProps {
  weeklyHistory: WeeklyData[];
  projects: Project[];
  activeDevelopers: Employee[];
  activeTesters: Employee[];
  employees: Employee[];
  onAddProject: (project: Project, weekId?: string) => void;
  onDeleteProject?: (id: string, weekId?: string) => void;
  onProjectUpdate: (id: string, field: keyof Project, value: any, weekId?: string) => void;
  onRestoreProject?: (project: Project, weekId?: string) => void;
  currentUserRole?: string;
}

export const ComprehensiveHistoryView = ({
  weeklyHistory,
  projects,
  activeDevelopers,
  activeTesters,
  onDeleteProject,
  onRestoreProject,
  onAddProject,
  onProjectUpdate,
  employees,
  currentUserRole = "user"
}: ComprehensiveHistoryViewProps) => {
  const [activeTab, setActiveTab] = useState("previous-weeks");

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="bg-gradient-to-r from-primary/10 to-secondary/10 border-primary/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-3 text-2xl">
            <div className="p-2 bg-gradient-to-r from-primary to-primary/80 rounded-lg">
              <History className="h-6 w-6 text-primary-foreground" />
            </div>
            Project History & Archives
          </CardTitle>
          <p className="text-muted-foreground">
            Comprehensive management of project data across four organized sections: Previous 8 Weeks, Complete Archive (Aug 2025+), Edit History, and Project-wise Updates
          </p>
        </CardHeader>
      </Card>

      {/* Main Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2 h-12">
          <TabsTrigger value="previous-weeks" className="flex items-center gap-2">
            <Clock className="h-4 w-4" />
            <span className="hidden sm:inline">Previous 8 Weeks</span>
            <span className="sm:hidden">8 Weeks</span>
          </TabsTrigger>
          <TabsTrigger value="archive" className="flex items-center gap-2">
            <Archive className="h-4 w-4" />
            <span className="hidden sm:inline">Archive</span>
            <span className="sm:hidden">Archive</span>
          </TabsTrigger>
          {/* <TabsTrigger value="project-wise" className="flex items-center gap-2">
            <FolderOpen className="h-4 w-4" />
            <span className="hidden sm:inline">Project-Wise Updates</span>
            <span className="sm:hidden">Projects</span>
          </TabsTrigger> */}
        </TabsList>

        <TabsContent value="previous-weeks" className="mt-6">
          <PreviousWeeksTab
            weeklyHistory={weeklyHistory}
            currentUserRole={currentUserRole}
            activeTesters={activeTesters}
            activeDevelopers={activeDevelopers}
            onAddProject={onAddProject}
            onDeleteProject={onDeleteProject}
            onProjectUpdate={onProjectUpdate}
            employees={employees}
          />
        </TabsContent>

        <TabsContent value="archive" className="mt-6">
          <ArchiveTab
            onRestoreProject={onRestoreProject}
            onDeleteProject={onDeleteProject}
          />
        </TabsContent>

        {/* <TabsContent value="project-wise" className="mt-6">
          <ProjectWiseUpdatesTab
            weeklyHistory={weeklyHistory}
            projects={projects}
          />
        </TabsContent> */}
      </Tabs>
    </div>
  );
};
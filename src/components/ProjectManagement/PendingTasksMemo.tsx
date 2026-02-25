import { Employee, Project, WeeklyData } from "@/types/project";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  AlertTriangle,
  Clock,
  Phone,
  FileText,
  Code,
  TestTube,
  CheckCircle,
  Trash2,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { useToast } from "@/hooks/use-toast";
import { AddProjectDialog } from "./AddProjectDialog";
import { Button } from "../ui/button";
import { admins } from "@/constants/constants";
import { UserState } from "@/features/slices/userSlice";
import { useSelector } from "react-redux";
import { useEffect, useMemo, useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { Calendar } from "../ui/calendar";
import { normalizeDate } from "@/utils/dateUtils";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";

interface PendingTasksMemoProps {
  weekData: WeeklyData;
  activeDevelopers: Employee[];
  activeTesters: Employee[];
  employees: Employee[];
  onAddProject: (project: Project, weekId?: string) => void;
  onDeleteProject?: (id: string, weekId?: string) => void;
  onProjectUpdate: (
    id: string,
    field: keyof Project,
    value: any,
    weekId?: string,
  ) => void;
}

export const PendingTasksMemo = ({
  weekData,
  onAddProject,
  onDeleteProject,
  onProjectUpdate,
  activeDevelopers,
  activeTesters,
  employees,
}: PendingTasksMemoProps) => {
  // Analyze all projects in the week for pending tasks
  const { toast } = useToast();
  const { user } = useSelector((user: { user: UserState }) => user.user);

  const projects = weekData.projects;
  // -----------------changes
  const [draftProjects, setDraftProjects] = useState<Record<string, Project>>(
    {},
  ); //for update all together form data
  const handleLocalChange = (
    projectId: string,
    updater: (project: Project) => Project,
  ) => {
    const originalProject = projects.find((p) => p.id === projectId);
    if (!originalProject) return;

    setDraftProjects((prev) => {
      const current = prev[projectId] || originalProject;
      return {
        ...prev,
        [projectId]: updater(current),
      };
    });
  };
  const [openCalendarId, setOpenCalendarId] = useState<string | null>(null); //for calender close on select date
  // ------------------------------
  const { totalPendingProjects, totalTasks, tasksByManager } = useMemo(() => {
    const pendingTasks: Array<{
      projectName: string;
      projectId: string;
      manager: string;
      tasks: Array<{
        type: string;
        status: string;
        icon: any;
        remarks?: string;
      }>;
    }> = [];

    let totalTasks = 0;
    let projectsByManager: Record<
      string,
      { manager: string; role: string; projects: Project[] }
    > = {};

    projects.forEach((project) => {
      const projectTasks = [];
      const manager = project.manager;

      // Check Weekly Call Status
      if (
        project.weeklyCall?.status === "not-done" ||
        project.weeklyCall?.status === "pending" ||
        project.weeklyCall?.status === "client-not-available"
      ) {
        projectTasks.push({
          type: "Weekly Call",
          status: project.weeklyCall.status,
          icon: Phone,
          remarks: project.weeklyCall.remarks,
        });
      }

      // Check Weekly Updates Status
      if (project.weeklyUpdatesNew?.status === "not-done") {
        projectTasks.push({
          type: "Weekly Updates",
          status: project.weeklyUpdatesNew.status,
          icon: FileText,
          remarks: project.weeklyUpdatesNew.remarks,
        });
      }

      // Check Code Review Status
      if (
        project.codeReviewTesting?.status === "code-review-not-done" ||
        project.codeReviewTesting?.status === "code-review-not-needed" ||
        !project.codeReviewTesting?.codeReviewRemarks
      ) {
        projectTasks.push({
          type: "Code Review",
          status: project.codeReviewTesting?.status || "not-done",
          icon: Code,
          remarks: project.codeReviewTesting?.codeReviewRemarks,
        });
      }

      // Check Testing Status
      if (project.testing?.status === "testing-not-done") {
        projectTasks.push({
          type: "Testing",
          status: project.testing.status,
          icon: TestTube,
          remarks: project.testing.remarks,
        });
      }

      // If project has pending tasks, add to list
      if (projectTasks.length > 0) {
        pendingTasks.push({
          projectName: project.name,
          projectId: project.id,
          manager: manager,
          tasks: projectTasks,
        });
        totalTasks += projectTasks.length;
      }

      // Group by manager for better organization
      if (!projectsByManager[manager]) {
        projectsByManager[manager] = {
          manager,
          role: project.role,
          projects: [],
        };
      }
      projectsByManager[manager].projects.push(project);
    });

    const totalPendingProjects = pendingTasks.length;

    const tasksByManager = Object.values(projectsByManager);

    return {
      totalPendingProjects,
      totalTasks,
      tasksByManager,
    };
  }, [projects]);

  // const handleStatusChange = (projectId: string, statusType: string, newStatus: string | Date) => {
  //   const project = projects.find(p => p.id === projectId);
  //   if (!project) {
  //     console.log('Project not found:', projectId);
  //     return;
  //   }

  //   console.log('Status change:', { projectId, statusType, newStatus });

  //   // Update the specific status field directly
  //   switch (statusType) {
  //     case 'weeklyCall':
  //       onProjectUpdate(projectId, "weeklyCall", {
  //         ...project.weeklyCall,
  //         status: newStatus as any
  //       }, weekData.id);
  //       break;

  //     case 'weeklyCallDate':
  //       onProjectUpdate(projectId, "weeklyCall", {
  //         ...project.weeklyCall,
  //         date: newStatus as any
  //       }, weekData.id);
  //       break;

  //     case 'weeklyUpdates':
  //       onProjectUpdate(projectId, "weeklyUpdatesNew", {
  //         ...project.weeklyUpdatesNew,
  //         status: newStatus as any
  //       }, weekData.id);
  //       break;

  //     case 'codeReview':
  //       onProjectUpdate(projectId, "codeReviewTesting", {
  //         ...project.codeReviewTesting,
  //         status: newStatus as any
  //       }, weekData.id);
  //       break;

  //     case 'testing':
  //       onProjectUpdate(projectId, "testing", {
  //         ...project.testing,
  //         status: newStatus as any
  //       }, weekData.id);
  //       break;
  //   }

  //   console.log('Status update completed');
  // };

  if (totalPendingProjects === 0) {
    return (
      <Alert className="mb-6 border-success bg-success/10">
        <CheckCircle className="h-4 w-4 text-success" />
        <AlertDescription className="text-success-foreground">
          <strong>Excellent Work!</strong> All projects in this week have
          completed their required tasks.
        </AlertDescription>
      </Alert>
    );
  }

  // disabled date
  const weekStart = normalizeDate(weekData.startDate);
  const weekEnd = normalizeDate(weekData.endDate);

  // for opening calender exact same montg
  // const [calendarMonth, setCalendarMonth] = useState<Date | undefined>();

  // restricting user to update other pm work
  const isAdmin = user?.isAdmin === true;

  const canEditProject = (project: Project) => {
    console.log(`${project.manager} === ${user?.name} : ${project.manager === user?.name}`)
    return isAdmin || project.manager === user?.name;
  };

  return (
    <div className="space-y-4 mb-6">
      {/* Summary Alert */}
      <Alert className="border-warning bg-warning/10">
        <AlertTriangle className="h-4 w-4 text-warning" />
        <AlertDescription>
          <strong>Pending Tasks Memo:</strong> {totalPendingProjects} project(s)
          have {totalTasks} incomplete task(s) during this week.
        </AlertDescription>
      </Alert>

      {/* Detailed Breakdown */}
      <Card className="border-warning/50">
        <CardHeader className="pb-3 flex-row justify-between items-center">
          <CardTitle className="text-lg flex items-center gap-2">
            <Clock className="h-5 w-5 text-warning" />
            Incomplete Tasks Summary - {weekData.weekRange}
          </CardTitle>

          <AddProjectDialog
            onAddProject={(d) => onAddProject(d, weekData.id)}
            employees={employees}
            activeDevelopers={activeDevelopers}
            activeTesters={activeTesters}
            isAdmin={admins.some((a) => a === user.name)}
          />
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {tasksByManager.map((manager) => (
              <div key={manager.manager} className="space-y-2">
                <h4 className="font-medium text-sm flex items-center gap-2">
                  <Badge variant="secondary">{manager.manager}</Badge>
                  <span className="text-muted-foreground">
                    ({manager.projects.length} project
                    {manager.projects.length !== 1 ? "s" : ""})
                  </span>
                </h4>

                <div className="space-y-2 ml-4">
                  {manager.projects.map((project: Project, index) => {
                    const currentProject = draftProjects[project.id] ?? project;

                    const selectedDate =
                      draftProjects[project.id]?.weeklyCall?.date ??
                      project.weeklyCall?.date;

                    const calendarMonth = selectedDate
                      ? new Date(selectedDate)
                      : weekStart;
                    return (
                      <div
                        key={project.id + index}
                        className="border rounded-lg p-3 bg-muted/20"
                      >
                        <div className="flex items-start justify-between mb-2">
                          <h5 className="font-medium text-sm">
                            {project.name}
                          </h5>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              onDeleteProject(project.id, weekData.id)
                            }
                            className="hover:bg-destructive/10 hover:text-destructive transition-colors"
                            title="Delete project permanently"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                          {/* Weekly Call */}
                          <div className="flex items-center gap-2 text-xs">
                            <div className="flex items-center gap-1">
                              <span className="font-medium">Weekly Call:</span>
                            </div>
                            {/* <Select
                              // value={project.weeklyCall.status}
                              // onValueChange={(value) => handleStatusChange(project.id, 'weeklyCall', value)}
                              value={
                                draftProjects[project.id]?.weeklyCall?.status ??
                                project.weeklyCall.status
                              }
                              onValueChange={(value) =>
                                handleLocalChange(project.id, (p) => ({
                                  ...p,
                                  weeklyCall: {
                                    ...p.weeklyCall,
                                    status: value,
                                  },
                                }))
                              }
                            >
                              <SelectTrigger className="w-[140px]">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="done">Done</SelectItem>
                                <SelectItem value="not-done">
                                  Not Done
                                </SelectItem>
                                <SelectItem value="pending">Pending</SelectItem>
                                <SelectItem value="call-not-needed">
                                  Not Needed
                                </SelectItem>
                                <SelectItem value="client-not-available">
                                  Client Unavailable
                                </SelectItem>
                                <SelectItem value="daily-call">
                                  Daily Call
                                </SelectItem>
                                <SelectItem value="usually-call-not-happen">
                                  Usually Call Not Happen
                                </SelectItem>
                              </SelectContent>
                            </Select> */}
                            <Select
                              value={
                                draftProjects[project.id]?.weeklyCall?.status ??
                                project.weeklyCall.status
                              }
                              disabled={!canEditProject(project)}
                              onValueChange={(value) => {
                                if (!canEditProject(project)) return;

                                handleLocalChange(project.id, (p) => ({
                                  ...p,
                                  weeklyCall: {
                                    ...p.weeklyCall,
                                    status: value,
                                  },
                                }));
                              }}
                            >
                              <SelectTrigger
                                className={`w-[140px] ${
                                  !canEditProject(project)
                                    ? "opacity-50 cursor-not-allowed"
                                    : ""
                                }`}
                              >
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="done">Done</SelectItem>
                                <SelectItem value="not-done">
                                  Not Done
                                </SelectItem>
                                <SelectItem value="pending">Pending</SelectItem>
                                <SelectItem value="call-not-needed">
                                  Not Needed
                                </SelectItem>
                                <SelectItem value="client-not-available">
                                  Client Unavailable
                                </SelectItem>
                                <SelectItem value="daily-call">
                                  Daily Call
                                </SelectItem>
                                <SelectItem value="usually-call-not-happen">
                                  Usually Call Not Happen
                                </SelectItem>
                              </SelectContent>
                            </Select>
                          </div>

                          {/* Weekly call date */}
                          <div className="flex items-center gap-2 text-xs">
                            <div className="flex items-center gap-1">
                              <span className="font-medium">
                                Weekly Call Date:
                              </span>
                            </div>

                            <div className="space-y-2">
                              <DropdownMenu
                                key={project.id}
                                open={openCalendarId === project.id}
                                onOpenChange={(isOpen) =>
                                  setOpenCalendarId(isOpen ? project.id : null)
                                }
                              >
                                {/* <DropdownMenuTrigger asChild>
                                  <Button
                                    variant="outline"
                                    className={`transition-all ${
                                      isDateChanged
                                        ? "border-blue-500 bg-blue-50 text-blue-700 font-semibold"
                                        : ""
                                    }`}
                                  >
                                    {currentProject.weeklyCall.date
                                      ? normalizeDate(
                                          currentProject.weeklyCall.date,
                                        ).toDateString()
                                      : "Select Date"}
                                  </Button>
                                </DropdownMenuTrigger> */}
                                <DropdownMenuTrigger asChild>
                                  <Button
                                    variant="outline"
                                    disabled={!canEditProject(project)}
                                    className={`transition-all ${
                                      !canEditProject(project)
                                        ? "opacity-50 cursor-not-allowed"
                                        : ""
                                    }`}
                                  >
                                    {currentProject.weeklyCall.date
                                      ? normalizeDate(
                                          currentProject.weeklyCall.date,
                                        ).toDateString()
                                      : "Select Date"}
                                  </Button>
                                </DropdownMenuTrigger>

                                <DropdownMenuContent
                                  align="center"
                                  style={{
                                    backgroundColor: "white",
                                    boxShadow: "0 0 2px",
                                  }}
                                >
                                  <Calendar
                                    disabled={(date: Date) => {
                                      const checkDate = new Date(date);
                                      checkDate.setHours(0, 0, 0, 0);

                                      const start = new Date(weekStart);
                                      start.setHours(0, 0, 0, 0);

                                      const end = new Date(weekEnd);
                                      end.setHours(0, 0, 0, 0);

                                      return (
                                        checkDate.getTime() < start.getTime() ||
                                        checkDate.getTime() > end.getTime()
                                      );
                                    }}
                                    onDayClick={(value) => {
                                      handleLocalChange(project.id, (p) => ({
                                        ...p,
                                        weeklyCall: {
                                          ...p.weeklyCall,
                                          date: value,
                                        },
                                      }));

                                      setOpenCalendarId(null);
                                    }}
                                  />
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </div>
                          </div>

                          {/* Weekly Update */}
                          <div className="flex items-center gap-2 text-xs">
                            <div className="flex items-center gap-1">
                              <span className="font-medium">
                                Weekly Update:
                              </span>
                            </div>
                            <Select
                              // value={project.weeklyUpdatesNew.status}
                              // onValueChange={(value) => handleStatusChange(project.id, 'weeklyUpdates', value)}
                              value={
                                draftProjects[project.id]?.weeklyUpdatesNew
                                  ?.status ?? project.weeklyUpdatesNew.status
                              }
                              disabled={!canEditProject(project)}
                              onValueChange={(value) => {
                                if (!canEditProject(project)) return;
                                // onValueChange={(value) =>
                                handleLocalChange(project.id, (p) => ({
                                  ...p,
                                  weeklyUpdatesNew: {
                                    ...p.weeklyUpdatesNew,
                                    status: value,
                                  },
                                }));
                              }}
                            >
                              <SelectTrigger className="w-[140px]">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="done">Done</SelectItem>
                                <SelectItem value="not-done">
                                  Not Done
                                </SelectItem>
                                <SelectItem value="task-updates-done">
                                  Task Updates Done
                                </SelectItem>
                                <SelectItem value="no-work">No Work</SelectItem>
                                <SelectItem value="work-pending">
                                  Work Pending
                                </SelectItem>
                              </SelectContent>
                            </Select>
                          </div>

                          {/* Code Review */}
                          <div className="flex items-center gap-2 text-xs">
                            <div className="flex items-center gap-1">
                              <span className="font-medium">Code Review:</span>
                            </div>
                            <Select
                              // value={project.codeReviewTesting.status}
                              // onValueChange={(value) => handleStatusChange(project.id, 'codeReview', value)}
                              value={
                                draftProjects[project.id]?.codeReviewTesting
                                  ?.status ?? project.codeReviewTesting.status
                              }
                              disabled={!canEditProject(project)}
                              onValueChange={(value) => {
                                if (!canEditProject(project)) return;
                                handleLocalChange(project.id, (p) => ({
                                  ...p,
                                  codeReviewTesting: {
                                    ...p.codeReviewTesting,
                                    status: value,
                                  },
                                }));
                              }}
                            >
                              <SelectTrigger className="w-[140px]">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="code-review-done">
                                  Review Done
                                </SelectItem>
                                <SelectItem value="code-review-not-done">
                                  Review Not Done
                                </SelectItem>
                                <SelectItem value="code-review-not-needed">
                                  Review Not Needed
                                </SelectItem>
                              </SelectContent>
                            </Select>

                            <Select
                              value={
                                draftProjects[project.id]?.codeReviewTesting
                                  ?.reviewedBy ??
                                project.codeReviewTesting?.reviewedBy ??
                                ""
                              }
                              disabled={!canEditProject(project)}
                              onValueChange={(value) => {
                                if (!canEditProject(project)) return;
                                handleLocalChange(project.id, (p) => ({
                                  ...p,
                                  codeReviewTesting: {
                                    ...p.codeReviewTesting,
                                    reviewedBy: value,
                                  },
                                }));
                              }}
                            >
                              <SelectTrigger className="w-[140px]">
                                <SelectValue placeholder="Reviewer" />
                              </SelectTrigger>
                              <SelectContent>
                                {activeDevelopers.map((dev) => (
                                  <SelectItem
                                    key={dev.employee_name}
                                    value={dev.employee_name}
                                  >
                                    {dev.employee_name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>

                          {/* testing */}
                          <div className="flex items-center gap-2 text-xs">
                            <div className="flex items-center gap-1">
                              <span className="font-medium">Testing:</span>
                            </div>
                            <Select
                              // value={project.testing?.status || "testing-not-done"}
                              // onValueChange={(value) => handleStatusChange(project.id, 'testing', value)}
                              value={
                                draftProjects[project.id]?.testing?.status ??
                                project.testing?.status
                              }
                              disabled={!canEditProject(project)}
                              onValueChange={(value) => {
                                if (!canEditProject(project)) return;
                                handleLocalChange(project.id, (p) => ({
                                  ...p,
                                  testing: {
                                    ...p.testing,
                                    status: value,
                                  },
                                }));
                              }}
                            >
                              <SelectTrigger className="w-[140px]">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="testing-done">
                                  Testing Done
                                </SelectItem>
                                <SelectItem value="testing-not-done">
                                  Testing Not Done
                                </SelectItem>
                                <SelectItem value="testing-not-needed">
                                  Testing Not Needed
                                </SelectItem>
                              </SelectContent>
                            </Select>

                            <Select
                              value={
                                draftProjects[project.id]?.testing?.testedBy ??
                                project.testing?.testedBy ??
                                ""
                              }
                              disabled={!canEditProject(project)}
                              onValueChange={(value) => {
                                if (!canEditProject(project)) return;
                                handleLocalChange(project.id, (p) => ({
                                  ...p,
                                  testing: {
                                    ...p.testing,
                                    testedBy: value,
                                  },
                                }));
                              }}
                            >
                              <SelectTrigger className="w-[140px]">
                                <SelectValue placeholder="Tester" />
                              </SelectTrigger>
                              <SelectContent>
                                {activeTesters.map((tester) => (
                                  <SelectItem
                                    key={tester.employee_name}
                                    value={tester.employee_name}
                                  >
                                    {tester.employee_name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>

                          <Button
                            disabled={!canEditProject(project)}
                            className={
                              !canEditProject(project)
                                ? "opacity-50 cursor-not-allowed"
                                : ""
                            }
                            onClick={() => {
                              if (!canEditProject(project)) return;

                              const updatedProject =
                                draftProjects[project.id] || project;

                              onProjectUpdate(
                                project.id,
                                "fullProject",
                                updatedProject,
                                weekData.id,
                              );

                              setDraftProjects((prev) => {
                                const copy = { ...prev };
                                delete copy[project.id];
                                return copy;
                              });
                            }}
                          >
                            Submit
                          </Button>
                          {/* <Button
                            onClick={() => {
                              const updatedProject =
                                draftProjects[project.id] || project;

                              onProjectUpdate(
                                project.id,
                                "fullProject",
                                updatedProject,
                                weekData.id,
                              );

                              setDraftProjects((prev) => {
                                const copy = { ...prev };
                                delete copy[project.id];
                                return copy;
                              });
                            }}
                          >
                            Submit
                          </Button> */}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

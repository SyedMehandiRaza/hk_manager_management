import { useState, useEffect, useMemo } from "react";
import { Project, WeeklyData, Employee } from "@/types/project";
import { ProjectTag } from "@/types/tag";
import { EmployeeCRUD } from "@/components/ProjectManagement/EmployeeCRUD";
import { EnhancedProjectTable } from "@/components/ProjectManagement/EnhancedProjectTable";
import { TagManagement } from "@/components/ProjectManagement/TagManagement";
import { ComprehensiveHistoryView } from "@/components/ProjectManagement/ComprehensiveHistoryView";
import { EnhancedSearchFilter } from "@/components/ProjectManagement/EnhancedSearchFilter";
import { AddProjectDialog } from "@/components/ProjectManagement/AddProjectDialog";
import { EditProjectDialog } from "@/components/ProjectManagement/EditProjectDialog";
import { EmailReminderSystem } from "@/components/ProjectManagement/EmailReminderSystem";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Building, Users, History, Tags, FileText } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { WeeklyHeader } from "@/components/ProjectManagement/WeeklyHeader";
import { getCurrentWeekRange, toISO, normalizeDate } from "@/utils/dateUtils";
import {
  addHistory,
  getAllEmployees,
  getAllProjects,
  getAllTags,
  getWeeklyHistoryFromFirebase,
  signOutOfFirebase,
  updateHistoricProject,
} from "@/utils/firebaseUtils";
import { Button } from "@/components/ui/button";
import { useDispatch, useSelector } from "react-redux";
import { setUser, UserState } from "@/features/slices/userSlice";
import { admins } from "@/constants/constants";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";

const Index = () => {
  const { toast } = useToast();

  const [filteredProjects, setFilteredProjects] = useState<Project[]>([]);
  const [filterOptions, setFilterOptions] = useState<any>({
    searchTerm: "",
    categories: [],
    stages: [],
    managers: [],
    ratings: [],
    dateRange: { start: null, end: null },
  });
  const [weeklyHistory, setWeeklyHistory] = useState<WeeklyData[]>([]);
  const [allWeeklyHistory, setAllWeeklyHistory] = useState<WeeklyData[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [projectTags, setProjectTags] = useState<ProjectTag[]>([]);
  // console.log('project tags: ', projectTags);
  const [currentUserRole] = useState("admin");
  const [editProject, setEditProject] = useState<Project | null>(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [projects, setProjects] = useState<Project[]>([]);
  const [activeTab, setActiveTab] = useState("current"); // for hiding the search bar in Employee tab and history tab

  const user = useSelector((state: { user: UserState }) => state.user.user);
  const dispatch = useDispatch();
  const isAdmin = user?.isAdmin === true;
  // console.log('admin: ',isAdmin)

  // Tags
  useEffect(() => {
    fetchTags();
  }, []);

  const fetchTags = async () => {
    const tags = await getAllTags();
    setProjectTags(tags);
  };

  const { activeDevelopers, activeTesters } = useMemo(() => {
    return employees.reduce(
      (acc, val) => {
        if (val.status === "active") {
          if (val.type === "Developer") {
            acc.activeDevelopers.push(val);
          } else if (val.type === "Tester") {
            acc.activeTesters.push(val);
          }
        }
        return acc;
      },
      { activeDevelopers: [], activeTesters: [] },
    );
  }, [employees]);

  useEffect(() => {
    getEmployeesFromFirebase();
  }, []);

  useEffect(() => {
    if (allWeeklyHistory.length && allWeeklyHistory[0].projects.length) {
      runWeeklyTask(allWeeklyHistory[0].projects);
    }
  }, [allWeeklyHistory.length, allWeeklyHistory[0]?.projects?.length]);

  // Enhanced filtering logic
  useEffect(() => {
    // console.log(projects, 'projects before filter')
    let filtered = structuredClone(projects).filter(
      (project) => !project.isArchived,
    );

    // let filtered1 = structuredClone(projects).filter(
    //   (project) => project.isArchived,
    // );
    // console.log(filtered1, 'project.isArchived')

    if (filterOptions.searchTerm) {
      filtered = filtered.filter(
        (project) =>
          project.name
            .toLowerCase()
            .includes(filterOptions.searchTerm.toLowerCase()) ||
          project.manager
            .toLowerCase()
            .includes(filterOptions.searchTerm.toLowerCase()) ||
          project.developers.some((dev) =>
            dev.toLowerCase().includes(filterOptions.searchTerm.toLowerCase()),
          ) ||
          project.techStack.some((tech) =>
            tech.toLowerCase().includes(filterOptions.searchTerm.toLowerCase()),
          ),
      );
    }

    if (filterOptions.categories.length > 0) {
      filtered = filtered.filter((project) =>
        filterOptions.categories.includes(project.category),
      );
    }

    if (filterOptions.stages.length > 0) {
      filtered = filtered.filter((project) =>
        filterOptions.stages.includes(project.stage),
      );
    }

    if (filterOptions.managers.length > 0) {
      filtered = filtered.filter((project) =>
        filterOptions.managers.includes(project.manager),
      );
    }

    if (filterOptions.ratings.length > 0) {
      filtered = filtered.filter((project) =>
        filterOptions.ratings.includes(
          Math.round(project.weeklyRating.averageRating),
        ),
      );
    }
    // console.log("Filter options:", filterOptions);
    setFilteredProjects(filtered);
  }, [projects, filterOptions]);

  async function runWeeklyTask(projects: Project[]) {
    const weekRange = getCurrentWeekRange();
    const lastRun =
      weeklyHistory.length > 0
        ? normalizeDate(weeklyHistory[0].startDate).toISOString().split("T")[0]
        : null;

    const startKey = weekRange.startDate.toISOString().split("T")[0]; // YYYY-MM-DD

    if (
      lastRun !== startKey &&
      !weeklyHistory.some(
        (week) => toISO(week.startDate).split("T")[0] === startKey,
      )
    ) {
      const data = {
        weekRange: weekRange.weekRange,
        startDate: weekRange.startDate,
        endDate: weekRange.endDate,
        projects: projects,
        isActive: true,
      };
      await addHistory(data);
      await getWeeklyHistory(user.name);
    }
  }

  const getEmployeesFromFirebase = async () => {
    const employees = await getAllEmployees();
    const loggedInEmployee = employees.find(
      (emp) => emp?.email === user?.email,
    );
    // console.log(loggedInEmployee, 'from index')

    if (loggedInEmployee) {
      dispatch(
        setUser({
          uid: user?.uid || "",
          email: user?.email || "",
          name: loggedInEmployee.employee_name,
          isAdmin: loggedInEmployee.isAdmin || false,
        }),
      );
    }
    setEmployees(employees);
    getWeeklyHistory(loggedInEmployee.employee_name);
  };

  const getWeeklyHistory = async (loggedInEmployeeName: string) => {
    const [history, allHistory] = await getWeeklyHistoryFromFirebase({
      loggedInEmployeeName,
    });

    setWeeklyHistory(history);
    setAllWeeklyHistory(allHistory);
    setProjects(history[0].projects);
  };

  const onLogout = async () => {
    await signOutOfFirebase();
    localStorage.clear();
    dispatch(setUser(null));
  };

  const getWeekWiseProjects = (weekId: string) => {
    const history = allWeeklyHistory.find((h) => h.id === weekId);
    return history.projects;
  };

  // const handleUpdateProject = async (id: string, field: keyof Project, value: any, weekId: string = weeklyHistory[0].id) => {
  //   try {
  //     const projectsToUpdate = getWeekWiseProjects(weekId)
  //     const project = projectsToUpdate.find(p => p.id === id);

  //     if (!project) return;

  //     const updatedProject = { ...project, [field]: value, updatedAt: new Date() };

  //     // Calculate new rating if a status field was updated
  //     if (['weeklyCall', 'weeklyUpdatesNew', 'codeReviewTesting', 'testing'].includes(field as string)) {
  //       const newRating = calculateWeeklyRating(updatedProject);
  //       updatedProject.weeklyRating = newRating;
  //     }

  //     await updateHistoricProject(weekId, projectsToUpdate.map(p => p.id === id ? updatedProject : p))

  //     await getWeeklyHistory(user.name)

  //     // Show specific success toast
  //     const fieldLabels: Record<string, string> = {
  //       weeklyCall: 'Weekly Call',
  //       weeklyCallDate: 'Weekly Call Date',
  //       weeklyUpdatesNew: 'Weekly Updates',
  //       codeReviewTesting: 'Code Review & Testing',
  //       testing: 'Testing',
  //       remarks: 'Remarks',
  //       adminRemarks: 'Admin Remarks'
  //     };

  //     const fieldLabel = fieldLabels[field as string] || field as string;
  //     const statusValue = typeof value === 'object' && value?.status ? value.status : value;

  //     toast({
  //       title: `${fieldLabel} Updated`,
  //       description: `Status changed to "${statusValue}" for ${project.name}`,
  //     });
  //   } catch (error) {
  //     console.log(error);

  //   }
  // };

  // Helper function to calculate weekly rating

  const handleUpdateProject = async (
    id: string,
    field: keyof Project | "fullProject",
    value: any,
    weekId: string = weeklyHistory[0].id,
  ) => {
    try {
      const projectsToUpdate = getWeekWiseProjects(weekId);
      const project = projectsToUpdate.find((p) => p.id === id);

      if (!project) return;

      let updatedProject;

      if (field === "fullProject") {
        updatedProject = {
          ...value,
          updatedAt: new Date(),
        };

        // recalculate rating safely
        const newRating = calculateWeeklyRating(updatedProject);
        updatedProject.weeklyRating = newRating;
      } else {
        // ✅ CASE 2: SINGLE FIELD UPDATE (old behavior)
        updatedProject = {
          ...project,
          [field]: value,
          updatedAt: new Date(),
        };

        if (
          [
            "weeklyCall",
            "weeklyUpdatesNew",
            "codeReviewTesting",
            "testing",
          ].includes(field as string)
        ) {
          const newRating = calculateWeeklyRating(updatedProject);
          updatedProject.weeklyRating = newRating;
        }
      }

      await updateHistoricProject(
        weekId,
        projectsToUpdate.map((p) => (p.id === id ? updatedProject : p)),
      );

      await getWeeklyHistory(user.name);

      // toast({
      //   title: "Project Updated",
      //   description: "Changes saved successfully",
      // });
    } catch (error) {
      console.log(error);
    }
  };
  const calculateWeeklyRating = (project: Project) => {
    let weeklyCallRating = 1;
    let weeklyUpdateRating = 1;
    let codeReviewRating = 1;
    let testingRating = 1;

    // Weekly Call Rating
    if (project.weeklyCall.status === "done") weeklyCallRating = 5;
    else if (project.weeklyCall.status === "call-not-needed")
      weeklyCallRating = 3;
    else if (project.weeklyCall.status === "client-not-available")
      weeklyCallRating = 3;
    else if (project.weeklyCall.status === "daily-call") weeklyCallRating = 5;
    else if (project.weeklyCall.status === "usually-call-not-happen")
      weeklyCallRating = 5;

    // Weekly Update Rating
    if (project.weeklyUpdatesNew.status === "done") weeklyUpdateRating = 5;
    else if (project.weeklyUpdatesNew.status === "task-updates-done")
      weeklyUpdateRating = 4;

    // Code Review Rating
    if (
      project.codeReviewTesting.status === "code-review-done" ||
      project.codeReviewTesting.status === "code-review-not-needed"
    ) {
      codeReviewRating = 5;
    }

    // Testing Rating
    if (
      project.testing?.status === "testing-done" ||
      project.testing?.status === "testing-not-needed"
    )
      testingRating = 5;

    const averageRating =
      (weeklyCallRating +
        weeklyUpdateRating +
        codeReviewRating +
        testingRating) /
      4;

    return {
      weeklyCall: weeklyCallRating,
      weeklyUpdate: weeklyUpdateRating,
      codeReview: codeReviewRating,
      testing: testingRating,
      averageRating: Math.round(averageRating * 10) / 10,
    };
  };

  const handleDeleteProject = async (
    id: string,
    weekId: string = weeklyHistory[0].id,
  ) => {
    const projectsToUpdate = getWeekWiseProjects(weekId);
    const projectName = projectsToUpdate.find((p) => p.id === id)?.name;
    await updateHistoricProject(
      weekId,
      projectsToUpdate.filter((p) => p.id !== id),
    );
    await getWeeklyHistory(user.name);
    toast({
      title: "Project Deleted",
      description: `Successfully deleted ${projectName}`,
      variant: "destructive",
    });
  };

  // const handleArchiveProject = async (
  //   id: string,
  //   weekId: string = weeklyHistory[0].id,
  // ) => {
  //   const projectsToUpdate = getWeekWiseProjects(weekId);
  //   const project = projectsToUpdate.find((p) => p.id === id);
  //   if (!project) return;

  //   const updatedProject = { ...project, isArchived: true };
  //   console.log(updatedProject)

  //   await updateHistoricProject(
  //     weekId,
  //     projectsToUpdate.map((p) => (p.id === id ? updatedProject : p)),
  //   );

  //   await getWeeklyHistory(user.name);

  //   // toast({
  //   //   title: "Project Archived",
  //   //   description: `${project.name} has been archived to history`,
  //   // });
  // };

  const handleArchiveProject = async (id: string) => {
    const weekId = weeklyHistory[0]?.id;
    if (!weekId) return;

    const projectsToUpdate = getWeekWiseProjects(weekId);
    const project = projectsToUpdate.find((p) => p.id === id);
    if (!project) return;

    const updatedProject = { ...project, isArchived: true };
    console.log(updatedProject);

    await updateHistoricProject(
      weekId,
      projectsToUpdate.map((p) => (p.id === id ? updatedProject : p)),
    );
    console.log("updateHistoricProject"); // This will update in projects collection directly because in archive logic it s fetching through projects only where isArchived is true
    // const update = await updateDoc(doc(db, "projects", id), {
    //   isArchived: true,
    // });
    // console.log('Archived log:', update)

    await getWeeklyHistory(user.name);
  };

  // const handleRestoreProject = async (
  //   project: Project,
  //   weekId: string = weeklyHistory[0].id,
  // ) => {
  //   const updatedProject = { ...project, isArchived: false };
  //   const projectsToUpdate = getWeekWiseProjects(weekId);
  //   await updateHistoricProject(
  //     weekId,
  //     projectsToUpdate.map((p) => (p.id === project.id ? updatedProject : p)),
  //   );

  //   // This will update in projects collection directly because in archive logic it s fetching through projects only where isArchived is true now t will make it false in projects collectop
  //   await updateDoc(doc(db, "projects", project.id), {
  //     isArchived: false,
  //   });

  //   await getWeeklyHistory(user.name);

  //   // toast({
  //   //   title: "Project Restored",
  //   //   description: `${project.name} has been restored from history`,
  //   // });
  // };

  const handleRestoreProject = async (project: Project) => {
    try {
      const updatePromises = weeklyHistory
        .filter((week) => week.projects.some((p) => p.id === project.id))
        .map((week) => {
          const updatedProjects = week.projects.map((p) =>
            p.id === project.id ? { ...p, isArchived: false } : p,
          );

          return updateHistoricProject(week.id, updatedProjects);
        });

      await Promise.all(updatePromises);

      await getWeeklyHistory(user.name);
    } catch (error) {
      console.error("Error restoring project:", error);
    }
  };

  const handleAddProject = async (
    projectData: Project,
    weekId: string = weeklyHistory[0].id,
  ) => {
    const projectsToUpdate = getWeekWiseProjects(weekId);
    await updateHistoricProject(weekId, [...projectsToUpdate, projectData]);

    await getWeeklyHistory(user.name);
    // toast({
    //   title: "Project Created",
    //   description: `${projectData.name} has been created successfully`,
    // });
  };

  const handleEditProject = (project: Project) => {
    setEditProject(project);
    setEditDialogOpen(true);
  };

  const handleUpdateProjectFromDialog = async (
    updatedProject: Project,
    weekId: string = weeklyHistory[0].id,
  ) => {
    const projectsToUpdate = getWeekWiseProjects(weekId);
    await updateHistoricProject(
      weekId,
      projectsToUpdate.map((p) =>
        p.id === updatedProject.id ? updatedProject : p,
      ),
    );
    await getWeeklyHistory(user.name);

    setEditDialogOpen(false);
    setEditProject(null);

    toast({
      title: "Project Updated",
      description: `${updatedProject.name} has been updated successfully`,
    });
  };

  // console.log(filteredProjects);

  return (
    <div className="min-h-screen bg-gradient-subtle">
      {/* Current Week Display */}
      <div className="container mx-auto px-6 pt-6">
        <WeeklyHeader />
      </div>

      {/* Enhanced Header with Gradient Background */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-hero opacity-95"></div>
        <div className="absolute inset-0 bg-gradient-dark opacity-20"></div>
        <div className="relative z-10 backdrop-blur-sm">
          <div className="container mx-auto px-6 py-12">
            <div className="text-center space-y-6 animate-fade-in">
              <div className="flex justify-center">
                <div className="p-4 bg-white/10 backdrop-blur-md rounded-2xl shadow-glow-primary animate-float border border-white/20">
                  <Building className="h-12 w-12 text-white" />
                </div>
              </div>

              <div className="space-y-3">
                <h1 className="text-5xl md:text-6xl font-bold text-white tracking-tight">
                  Project Hub
                </h1>
                <div className="h-1 w-24 bg-gradient-secondary rounded-full mx-auto"></div>
                <p className="text-xl text-white/80 max-w-2xl mx-auto leading-relaxed">
                  Advanced project management with intelligent performance
                  tracking, real-time collaboration, and comprehensive analytics
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8 -mt-4 relative z-20">
        {/* Enhanced Search and Filter */}
        {activeTab === "current" && (
          <div className="mb-8">
            <EnhancedSearchFilter
              onFiltersChange={setFilterOptions}
              projectCount={filteredProjects.length}
            />
          </div>
        )}

        {/* Enhanced Tabs */}
        {/* <Tabs defaultValue="current" className="w-full"> */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList
            className={`grid w-full ${isAdmin ? "grid-cols-5" : "grid-cols-3"} bg-card/80 backdrop-blur-sm border border-border/50 rounded-xl p-1 shadow-lg`}
          >
            <TabsTrigger
              value="current"
              className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-lg transition-all"
            >
              <FileText className="h-4 w-4 mr-2" />
              Current Week
            </TabsTrigger>
            <TabsTrigger
              value="employees"
              className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-lg transition-all"
            >
              <Users className="h-4 w-4 mr-2" />
              Employees
            </TabsTrigger>

            {isAdmin && (
              <TabsTrigger
                value="tags"
                className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-lg transition-all"
              >
                <Tags className="h-4 w-4 mr-2" />
                Tags
              </TabsTrigger>
            )}
            {isAdmin && (
              <TabsTrigger
                value="reminders"
                className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-lg transition-all"
              >
                <Building className="h-4 w-4 mr-2" />
                Email Reminders
              </TabsTrigger>
            )}

            <TabsTrigger
              value="history"
              className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-lg transition-all"
            >
              <History className="h-4 w-4 mr-2" />
              History & Archives
            </TabsTrigger>
          </TabsList>

          <TabsContent value="current" className="space-y-6 mt-5">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-2xl font-bold">Current Projects</h2>
                <p className="text-muted-foreground">
                  Manage and track your active projects
                </p>
              </div>
              <AddProjectDialog
                onAddProject={handleAddProject}
                isAdmin={admins.some((a) => a === user.name)}
                employees={employees}
                activeDevelopers={activeDevelopers}
                activeTesters={activeTesters}
                tags={projectTags}
              />
            </div>

            <EnhancedProjectTable
              projects={filteredProjects}
              employees={employees}
              activeDevelopers={activeDevelopers}
              activeTesters={activeTesters}
              tags={projectTags}
              currentUserRole={currentUserRole}
              onProjectUpdate={handleUpdateProject}
              onDeleteProject={handleDeleteProject}
              onArchiveProject={handleArchiveProject}
              onEditProject={handleEditProject}
              showArchived={false}
            />
          </TabsContent>

          <TabsContent value="employees" className="space-y-6">
            <EmployeeCRUD
              employees={employees}
              onEmployeesUpdate={setEmployees}
              currentUserRole={currentUserRole}
            />
          </TabsContent>

          <TabsContent value="tags" className="space-y-6">
            <TagManagement
              tags={projectTags}
              onTagsUpdate={setProjectTags}
              currentUserRole={currentUserRole}
            />
          </TabsContent>

          <TabsContent value="reminders" className="space-y-6">
            <EmailReminderSystem
              projects={projects}
              isAdmin={currentUserRole === "admin"}
            />
          </TabsContent>

          <TabsContent value="history" className="space-y-6">
            <ComprehensiveHistoryView
              weeklyHistory={weeklyHistory}
              onAddProject={handleAddProject}
              projects={projects}
              onRestoreProject={handleRestoreProject}
              onDeleteProject={handleDeleteProject}
              onProjectUpdate={handleUpdateProject}
              currentUserRole={currentUserRole}
              activeDevelopers={activeDevelopers}
              activeTesters={activeTesters}
              employees={employees}
            />
          </TabsContent>
        </Tabs>

        {/* Edit Project Dialog */}
        <EditProjectDialog
          employees={employees}
          activeDevelopers={activeDevelopers}
          activeTesters={activeTesters}
          project={editProject}
          open={editDialogOpen}
          onOpenChange={setEditDialogOpen}
          onUpdateProject={handleUpdateProjectFromDialog}
          isAdmin={currentUserRole === "admin"}
        />
      </div>
      <div className="flex justify-center mb-5">
        <Button
          className="bg-gradient-primary shadow-glow-primary hover:shadow-lg transition-all animate-pulse-glow"
          onClick={onLogout}
        >
          Logout
        </Button>
      </div>
    </div>
  );
};

export default Index;

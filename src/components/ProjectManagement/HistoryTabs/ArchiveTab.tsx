import { useState, useMemo, useEffect } from "react";
import { WeeklyData, Project } from "@/types/project";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ProjectGroupTable } from "../ProjectGroupTable";
import { generateArchiveData } from "@/utils/dummyHistoryData";
import {
  Archive,
  Calendar,
  Search,
  Filter,
  FolderOpen,
  Lock,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  TrendingUp,
  CheckCircle,
  AlertCircle,
  Info,
  MoreHorizontal,
  Trash2,
} from "lucide-react";
import {
  getAllProjects,
  getCurrentWeekHistory,
  getWeeklyHistoryFromFirebase,
} from "@/utils/firebaseUtils";
import { useSelector } from "react-redux";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { UserState } from "@/features/slices/userSlice";
import { toast, useToast } from "@/hooks/use-toast";

interface ArchiveTabProps {
  onDeleteProject?: (id: string) => void;
  onRestoreProject?: (project: Project) => void;
}

export const ArchiveTab = ({
  onRestoreProject,
  onDeleteProject,
}: ArchiveTabProps) => {
  const { user } = useSelector((user: { user: UserState }) => user.user);
  const [archivedProjects, setArchivedProjects] = useState<Project[]>([]);
  const [selectedYear, setSelectedYear] = useState<string>("all");
  const [selectedMonth, setSelectedMonth] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedYears, setExpandedYears] = useState<Set<number>>(new Set());
  const [expandedMonths, setExpandedMonths] = useState<Set<string>>(new Set());
  const [selectedWeek, setSelectedWeek] = useState<WeeklyData | null>(null);

  // Generate archive data starting from August 2025
  const archiveData = useMemo(() => generateArchiveData(), []);

  useEffect(() => {
    getProjectsFromFirebase(user.name);
  }, []);

  // const getProjectsFromFirebase = async (employee_name: string) => {
  //   // const projects = await getAllProjects({ employee_name, showArchived: true });
  //   const projects = await getWeeklyHistoryFromFirebase()
  //   console.log('render archieve', projects)
  //   setArchivedProjects(projects);
  //   console.log('archeive data', archivedProjects);
  // }

  const getProjectsFromFirebase = async (employee_name: string) => {
    const currentWeek = await getCurrentWeekHistory({
      loggedInEmployeeName: employee_name,
    });

    if (!currentWeek) {
      setArchivedProjects([]);
      return;
    }

    const filtered = currentWeek.projects.filter(
      (project) =>
        project.isArchived &&
        (user.isAdmin || project.manager === employee_name),
    );

    const unique = Array.from(new Map(filtered.map((p) => [p.id, p])).values());

    setArchivedProjects(unique);
  };

  const unarchiveProject = async (project: Project) => {
    onRestoreProject(project);
    setArchivedProjects((p) => p.filter((o) => o.id !== project.id));
  };

  const deleteProject = async (id: string) => {
    onDeleteProject(id);
    setArchivedProjects((p) => p.filter((o) => o.id !== id));
  };

  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  // Filter archive data based on selections and search
  const filteredArchiveData = useMemo(() => {
    let filtered = [...archiveData];

    if (selectedYear !== "all") {
      filtered = filtered.filter(
        (year) => year.year.toString() === selectedYear,
      );
    }

    if (selectedMonth !== "all") {
      filtered = filtered
        .map((year) => ({
          ...year,
          months: year.months.filter(
            (month) => month.monthNumber.toString() === selectedMonth,
          ),
        }))
        .filter((year) => year.months.length > 0);
    }

    if (searchQuery) {
      filtered = filtered
        .map((year) => ({
          ...year,
          months: year.months
            .map((month) => ({
              ...month,
              weeks: month.weeks
                .map((week) => ({
                  ...week,
                  projects: week.projects.filter(
                    (project) =>
                      project.name
                        .toLowerCase()
                        .includes(searchQuery.toLowerCase()) ||
                      project.description
                        ?.toLowerCase()
                        .includes(searchQuery.toLowerCase()) ||
                      project.category
                        .toLowerCase()
                        .includes(searchQuery.toLowerCase()) ||
                      project.manager
                        .toLowerCase()
                        .includes(searchQuery.toLowerCase()),
                  ),
                }))
                .filter((week) => week.projects.length > 0),
            }))
            .filter((month) => month.weeks.length > 0),
        }))
        .filter((year) => year.months.length > 0);
    }

    return filtered;
  }, [archiveData, selectedYear, selectedMonth, searchQuery]);

  const toggleYearExpansion = (year: number) => {
    const newExpanded = new Set(expandedYears);
    if (newExpanded.has(year)) {
      newExpanded.delete(year);
    } else {
      newExpanded.add(year);
    }
    setExpandedYears(newExpanded);
  };

  const toggleMonthExpansion = (yearMonth: string) => {
    const newExpanded = new Set(expandedMonths);
    if (newExpanded.has(yearMonth)) {
      newExpanded.delete(yearMonth);
    } else {
      newExpanded.add(yearMonth);
    }
    setExpandedMonths(newExpanded);
  };

  const getWeekStats = (week: WeeklyData) => {
    if (week.projects.length === 0)
      return { total: 0, completed: 0, active: 0, pending: 0 };

    const total = week.projects.length;
    const completed = week.projects.filter(
      (p) =>
        p.weeklyCall.status === "done" &&
        p.weeklyUpdatesNew.status === "done" &&
        p.codeReviewTesting.status === "code-review-done",
    ).length;
    const active = week.projects.filter(
      (p) =>
        p.weeklyCall.status === "pending" ||
        p.weeklyUpdatesNew.status === "not-done" ||
        p.codeReviewTesting.status === "code-review-not-done",
    ).length;
    const pending = total - completed - active;

    return { total, completed, active, pending };
  };

  const { toast } = useToast();
  return (
    <div className="space-y-8 animate-fade-in">
      <Card
        className="overflow-hidden relative shadow-xl"
        style={{ animationDelay: `${2 * 100}ms` }}
      >
        <div className="absolute inset-0 bg-gradient-card opacity-30"></div>
        <div className="absolute top-0 left-0 w-40 h-40 bg-gradient-primary opacity-5 rounded-full -translate-y-20 -translate-x-20"></div>
        <CardContent className="relative z-10 p-0">
          <div className="overflow-x-auto">
            <Table className="relative">
              <TableHeader>
                <TableRow className="border-b-2 border-primary/20 bg-gradient-card/50">
                  <TableHead className="w-[280px] font-semibold text-foreground py-4 px-6">
                    <div className="flex items-center justify-center gap-2">
                      Project Info
                      <Info className="h-4 w-4 text-primary" />
                    </div>
                  </TableHead>
                  <TableHead className="font-semibold text-foreground-4 px-4">
                    <div className="flex items-center justify-center gap-2">
                      <MoreHorizontal className="h-4 w-4 text-primary" />
                      Actions
                    </div>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {archivedProjects.map((project, index) => (
                  <TableRow
                    key={project.id}
                    className="hover:bg-gradient-card/30 transition-all duration-200 border-b border-border/30"
                    style={{ animationDelay: `${index * 50}ms` }}
                  >
                    {/* Enhanced Project Info */}
                    <TableCell className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className="space-y-1">
                          <div className="font-semibold text-lg text-foreground hover:text-primary transition-colors cursor-pointer">
                            {project.name}
                          </div>
                        </div>
                      </div>
                    </TableCell>

                    {/* Actions */}
                    <TableCell className="flex justify-center py-4 px-4">
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            unarchiveProject(project);

                            toast({
                              title: "Unarchived",
                              description: `Moved "${project.name}" from archived`,
                            });
                          }}
                          className="hover:bg-warning/10 hover:text-warning transition-colors"
                          title="Un-Archive project"
                        >
                          <Archive className="h-4 w-4" />
                        </Button>

                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteProject(project.id)}
                          className="hover:bg-destructive/10 hover:text-destructive transition-colors"
                          title="Delete project permanently"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Archive Header */}
      <Card className="bg-gradient-to-r from-amber-50 to-orange-50 border-amber-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            <div className="p-2 bg-amber-100 rounded-lg">
              <Archive className="h-5 w-5 text-amber-600" />
            </div>
            Project Archive
            <Badge variant="secondary" className="bg-amber-100 text-amber-800">
              <Lock className="h-3 w-3 mr-1" />
              Read Only
            </Badge>
          </CardTitle>
          <p className="text-muted-foreground">
            Historical project data from August 2025 onwards, organized
            hierarchically by years → months → weeks. All archive data is
            read-only and cannot be modified or deleted.
          </p>
        </CardHeader>
      </Card>

      {/* Search and Filter Controls */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Search & Filter
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Search Projects</label>
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by name, category, manager..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Year</label>
              <Select value={selectedYear} onValueChange={setSelectedYear}>
                <SelectTrigger>
                  <SelectValue placeholder="Select year" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Years</SelectItem>
                  {archiveData.map((year) => (
                    <SelectItem key={year.year} value={year.year.toString()}>
                      {year.year}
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
                  {Array.from({ length: 12 }, (_, i) => (
                    <SelectItem key={i + 1} value={(i + 1).toString()}>
                      {monthNames[i]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Hierarchical Archive Data */}
      {selectedWeek ? (
        // Detailed Week View (like history tab)
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <Button
              variant="outline"
              onClick={() => setSelectedWeek(null)}
              className="flex items-center gap-2"
            >
              <ChevronLeft className="h-4 w-4" />
              Back to Archive
            </Button>
          </div>

          <Card className="border-primary shadow-lg">
            <CardHeader className="bg-gradient-to-r from-amber-50 to-orange-50">
              <CardTitle className="text-xl flex items-center gap-3">
                <Archive className="h-5 w-5" />
                Archive Week Details: {selectedWeek.weekRange}
              </CardTitle>
              <CardDescription>
                Historical snapshot of {selectedWeek.projects.length} archived
                projects during this week
                <Badge
                  variant="secondary"
                  className="bg-amber-100 text-amber-800 ml-2"
                >
                  <Lock className="h-3 w-3 mr-1" />
                  Read Only
                </Badge>
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6">
              {selectedWeek.projects.length > 0 ? (
                <>
                  {/* Week Statistics */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                    {(() => {
                      const stats = getWeekStats(selectedWeek);
                      return (
                        <>
                          <div className="flex items-center gap-3 p-4 bg-muted/50 rounded-lg">
                            <FolderOpen className="h-8 w-8 text-primary" />
                            <div>
                              <p className="text-sm text-muted-foreground">
                                Total
                              </p>
                              <p className="text-2xl font-bold">
                                {stats.total}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3 p-4 bg-green-50 rounded-lg">
                            <CheckCircle className="h-8 w-8 text-green-600" />
                            <div>
                              <p className="text-sm text-muted-foreground">
                                Completed
                              </p>
                              <p className="text-2xl font-bold text-green-600">
                                {stats.completed}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3 p-4 bg-blue-50 rounded-lg">
                            <TrendingUp className="h-8 w-8 text-blue-600" />
                            <div>
                              <p className="text-sm text-muted-foreground">
                                Active
                              </p>
                              <p className="text-2xl font-bold text-blue-600">
                                {stats.active}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3 p-4 bg-amber-50 rounded-lg">
                            <AlertCircle className="h-8 w-8 text-amber-600" />
                            <div>
                              <p className="text-sm text-muted-foreground">
                                Pending
                              </p>
                              <p className="text-2xl font-bold text-amber-600">
                                {stats.pending}
                              </p>
                            </div>
                          </div>
                        </>
                      );
                    })()}
                  </div>

                  <ProjectGroupTable
                    projects={selectedWeek.projects}
                    onUpdateProject={() => {}} // Read-only for archive
                    onEditProject={() => {}} // Read-only for archive
                    onDeleteProject={() => {}} // Read-only for archive
                    isReadOnly={true}
                  />
                </>
              ) : (
                <div className="text-center py-12">
                  <Archive className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-xl font-semibold mb-2">
                    No Projects This Week
                  </h3>
                  <p className="text-muted-foreground">
                    This archived week had no project activity recorded
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      ) : (
        // Hierarchical View
        <div className="space-y-4">
          {filteredArchiveData.length === 0 ? (
            <Card>
              <CardContent className="flex items-center justify-center py-16">
                <div className="text-center">
                  <Archive className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-xl font-semibold mb-2">
                    No Archive Data Found
                  </h3>
                  <p className="text-muted-foreground">
                    No archived data matches your current filters.
                  </p>
                </div>
              </CardContent>
            </Card>
          ) : (
            filteredArchiveData.map((year) => (
              <Card key={year.year} className="overflow-hidden">
                <CardHeader
                  className="bg-muted/50 cursor-pointer hover:bg-muted/70 transition-colors"
                  onClick={() => toggleYearExpansion(year.year)}
                >
                  <CardTitle className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {expandedYears.has(year.year) ? (
                        <ChevronDown className="h-5 w-5" />
                      ) : (
                        <ChevronRight className="h-5 w-5" />
                      )}
                      <Calendar className="h-5 w-5" />
                      Year {year.year}
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary">
                        {year.months.length} month
                        {year.months.length !== 1 ? "s" : ""}
                      </Badge>
                      <Badge variant="outline">
                        {year.totalProjects} project
                        {year.totalProjects !== 1 ? "s" : ""}
                      </Badge>
                    </div>
                  </CardTitle>
                </CardHeader>

                {expandedYears.has(year.year) && (
                  <CardContent className="p-6">
                    <div className="space-y-4">
                      {year.months.map((month) => {
                        const monthKey = `${year.year}-${month.monthNumber}`;
                        return (
                          <div key={monthKey} className="border rounded-lg">
                            <div
                              className="p-4 bg-muted/30 cursor-pointer hover:bg-muted/50 transition-colors"
                              onClick={() => toggleMonthExpansion(monthKey)}
                            >
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                  {expandedMonths.has(monthKey) ? (
                                    <ChevronDown className="h-4 w-4" />
                                  ) : (
                                    <ChevronRight className="h-4 w-4" />
                                  )}
                                  <h4 className="font-semibold">
                                    {month.month} {year.year}
                                  </h4>
                                </div>
                                <Badge variant="outline">
                                  {month.weeks.length} week
                                  {month.weeks.length !== 1 ? "s" : ""}
                                </Badge>
                              </div>
                            </div>

                            {expandedMonths.has(monthKey) && (
                              <div className="p-4 space-y-3">
                                {month.weeks.map((week) => (
                                  <div
                                    key={week.weekRange}
                                    className="border rounded-lg p-4 bg-muted/10 hover:bg-muted/20 transition-colors"
                                  >
                                    <div className="flex items-center justify-between mb-3">
                                      <h5 className="font-medium flex items-center gap-2">
                                        <Calendar className="h-4 w-4" />
                                        {week.weekRange}
                                      </h5>
                                      <div className="flex items-center gap-2">
                                        <Badge variant="secondary">
                                          {week.projects.length} project
                                          {week.projects.length !== 1
                                            ? "s"
                                            : ""}
                                        </Badge>
                                        <Badge
                                          variant="secondary"
                                          className="bg-amber-100 text-amber-800"
                                        >
                                          <Lock className="h-3 w-3 mr-1" />
                                          Archived
                                        </Badge>
                                      </div>
                                    </div>

                                    {week.projects.length > 0 && (
                                      <div className="space-y-2">
                                        <div className="flex flex-wrap gap-2 mb-3">
                                          {week.projects
                                            .slice(0, 3)
                                            .map((project) => (
                                              <Badge
                                                key={project.id}
                                                variant="outline"
                                                className="text-xs"
                                              >
                                                {project.name}
                                              </Badge>
                                            ))}
                                          {week.projects.length > 3 && (
                                            <Badge
                                              variant="outline"
                                              className="text-xs"
                                            >
                                              +{week.projects.length - 3} more
                                            </Badge>
                                          )}
                                        </div>
                                        <Button
                                          variant="outline"
                                          size="sm"
                                          onClick={() => {
                                            console.log(
                                              "Archive tab - Viewing week details:",
                                              week.weekRange,
                                            );
                                            setSelectedWeek(week);
                                          }}
                                          className="w-full"
                                        >
                                          View Week Details
                                        </Button>
                                      </div>
                                    )}
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                )}
              </Card>
            ))
          )}
        </div>
      )}
    </div>
  );
};

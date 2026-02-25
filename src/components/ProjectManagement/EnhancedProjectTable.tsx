import React, { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Info,
  Star,
  Tags as TagsIcon,
  MessageSquare,
  TestTube,
  Code,
  Phone,
  FileText,
  User,
  Users,
  ChevronDown,
  ChevronRight,
  Trash2,
  Edit,
  Archive,
  MoreHorizontal,
  Clock,
} from "lucide-react";
import { Project, Employee } from "@/types/project";
import { ProjectTag } from "@/types/tag";
import { ProjectInfoDialog } from "./ProjectInfoDialog";
import { useToast } from "@/hooks/use-toast";
import { Calendar } from "../ui/calendar";
import { DropdownMenu } from "../ui/dropdown-menu";
import {
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@radix-ui/react-dropdown-menu";
import { normalizeDate } from "@/utils/dateUtils";

interface EnhancedProjectTableProps {
  projects: Project[];
  employees: Employee[];
  activeDevelopers: Employee[];
  activeTesters: Employee[];
  tags: ProjectTag[];
  // currentUserRole?: string;
  onProjectUpdate: (id: string, field: keyof Project, value: any) => void;
  onDeleteProject: (id: string) => void;
  onArchiveProject?: (id: string) => void;
  onEditProject?: (project: Project) => void;
  showArchived?: boolean;
}
import { useSelector } from "react-redux";
import { UserState } from "@/features/slices/userSlice";
import { ConfirmDeleteModal } from "../modal/ConfirmDeleteModal";

export const EnhancedProjectTable: React.FC<EnhancedProjectTableProps> = ({
  projects,
  activeTesters,
  activeDevelopers,
  tags,
  // currentUserRole,
  onProjectUpdate,
  onDeleteProject,
  onArchiveProject,
  onEditProject,
  showArchived = false,
}) => {
  const { toast } = useToast();
  // console.log('tags',tags)
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [showProjectInfo, setShowProjectInfo] = useState(false);
  const [collapsedManagers, setCollapsedManagers] = useState<Set<string>>(
    new Set(),
  );

  const user = useSelector((state: { user: UserState }) => state.user.user);
  // console.log(user)
  const isAdmin = user?.isAdmin === true;
  const canEditProject = (project: Project) => {
    return isAdmin || project.manager === user?.name;
  };
  // console.log(isAdmin, "isAdmin from Enhanced")

  const toggleManagerCollapse = (manager: string) => {
    setCollapsedManagers((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(manager)) {
        newSet.delete(manager);
      } else {
        newSet.add(manager);
      }
      return newSet;
    });
  };

  const handleStatusChange = (
    projectId: string,
    statusType: string,
    newStatus: string | Date,
  ) => {
    const project = projects.find((p) => p.id === projectId);
    if (!project) {
      console.log("Project not found:", projectId);
      return;
    }

    console.log("Status change:", { projectId, statusType, newStatus });

    // Update the specific status field directly
    switch (statusType) {
      case "weeklyCall":
        onProjectUpdate(projectId, "weeklyCall", {
          ...project.weeklyCall,
          status: newStatus as any,
        });
        break;

      case "weeklyCallDate":
        onProjectUpdate(projectId, "weeklyCall", {
          ...project.weeklyCall,
          date: newStatus as any,
        });
        break;

      case "weeklyUpdates":
        onProjectUpdate(projectId, "weeklyUpdatesNew", {
          ...project.weeklyUpdatesNew,
          status: newStatus as any,
        });
        break;

      case "codeReview":
        onProjectUpdate(projectId, "codeReviewTesting", {
          ...project.codeReviewTesting,
          status: newStatus as any,
        });
        break;

      case "testing":
        onProjectUpdate(projectId, "testing", {
          ...project.testing,
          status: newStatus as any,
        });
        break;
    }

    console.log("Status update completed");
  };

  const handleRemarksUpdate = (
    projectId: string,
    field: string,
    remarks: string,
  ) => {
    const project = projects.find((p) => p.id === projectId);
    if (!project) {
      console.log("Project not found for remarks update:", projectId);
      return;
    }

    console.log("Updating remarks:", { projectId, field, remarks });

    // Update specific field only
    switch (field) {
      case "weeklyCall":
        onProjectUpdate(projectId, "weeklyCall", {
          ...project.weeklyCall,
          remarks,
        });
        break;
      case "weeklyUpdates":
        onProjectUpdate(projectId, "weeklyUpdatesNew", {
          ...project.weeklyUpdatesNew,
          remarks,
        });
        break;
      case "codeReview":
        onProjectUpdate(projectId, "codeReviewTesting", {
          ...project.codeReviewTesting,
          codeReviewRemarks: remarks,
        });
        break;
      case "testing":
        onProjectUpdate(projectId, "testing", { ...project.testing, remarks });
        break;
      case "general":
        onProjectUpdate(projectId, "remarks", remarks);
        break;
      case "adminRemarks":
        onProjectUpdate(projectId, "adminRemarks", remarks);
        break;
    }

    console.log("Remarks update completed");
  };

  // const handleAddTag = (projectId: string, tagId: string) => {
  //   const project = projects.find((p) => p.id === projectId);
  //   // console.log("tags: ", tags);
  //   const tag = tags.find((t) => t.id === tagId);
  //   // console.log("tag: ", tag);
  //   if (!project || !tag) return;

  //   // toast({
  //   //   title: "Tag Added",
  //   //   description: `Added "${tag.name}" tag to ${project.name}`,
  //   // });
  // };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "done":
      case "testing-done":
      case "both-done":
      case "code-review-done":
        return "bg-success text-success-foreground";
      case "not-done":
      case "testing-not-done":
      case "code-review-not-done":
        return "bg-destructive text-destructive-foreground";
      case "pending":
      case "work-pending":
      case "call-not-needed":
      case "testing-not-needed":
      case "code-review-not-needed":
        return "bg-warning text-warning-foreground";
      case "client-not-available":
      case "no-work":
        return "bg-warning text-warning-foreground";
      case "task-updates-done":
        return "bg-info text-info-foreground";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  const RemarksButton = ({
    projectId,
    field,
    currentValue,
    label,
  }: {
    projectId: string;
    field: string;
    currentValue?: string;
    label?: string;
  }) => {
    const [tempRemarks, setTempRemarks] = useState(currentValue || "");
    const [isOpen, setIsOpen] = useState(false);

    return (
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogTrigger asChild>
          <Button variant="ghost" size="sm" className="hover:bg-primary/10">
            <MessageSquare className="h-3 w-3" />
          </Button>
        </DialogTrigger>
        <DialogContent aria-describedby="remarks-dialog-description">
          <DialogHeader>
            <DialogTitle>Add Remarks {label && `- ${label}`}</DialogTitle>
          </DialogHeader>
          <div
            id="remarks-dialog-description"
            className="text-sm text-muted-foreground mb-4"
          >
            Add detailed remarks for this project section to provide additional
            context and notes.
          </div>
          <div className="space-y-4">
            <Textarea
              placeholder="Enter remarks..."
              value={tempRemarks}
              onChange={(e) => setTempRemarks(e.target.value)}
              disabled={!isAdmin}
              rows={4}
            />
            {!isAdmin && (
              <p className="text-sm text-muted-foreground">
                Only admins can add remarks
              </p>
            )}
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={
                  isAdmin
                    ? () => handleAdminRating(project.id, star)
                    : undefined
                }
                disabled={!isAdmin}
              >
                Save Remarks
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  };

  // Group projects by manager
  const projectsByManager = projects.reduce(
    (acc, project) => {
      const manager = project.manager;
      if (!acc[manager]) {
        acc[manager] = {
          manager,
          role: project.role,
          projects: [],
        };
      }
      acc[manager].projects.push(project);
      return acc;
    },
    {} as Record<
      string,
      { manager: string; role: string; projects: Project[] }
    >,
  );

  const managerGroups = Object.values(projectsByManager);

  const handleAdminRating = (projectId: string, rating: number) => {
    if (!isAdmin) {
      console.log("Not admin, cannot rate");
      return;
    }
    console.log("isAdmin from handle adin rating", isAdmin);

    console.log("Updating rating:", rating);

    const project = projects.find((p) => p.id === projectId);

    if (!project) return;

    const updatedWeeklyRating = {
      ...project.weeklyRating,
      averageRating: rating,
    };

    onProjectUpdate(projectId, "weeklyRating", updatedWeeklyRating);
  };

  // now allowing to select past and future week dates
  const getCurrentWeekRange = () => {
    const now = new Date();
    const day = now.getDay(); // 0 = Sunday, 1 = Monday

    // If your week starts Monday:
    const diffToMonday = day === 0 ? -6 : 1 - day;

    const start = new Date(now);
    start.setDate(now.getDate() + diffToMonday);
    start.setHours(0, 0, 0, 0);

    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    end.setHours(23, 59, 59, 999);

    return { start, end };
  };

  const { start: weekStart, end: weekEnd } = getCurrentWeekRange();

  const [projectToDelete, setProjectToDelete] = useState<string | null>(null);

  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [currentProjectId, setCurrentProjectId] = useState<string | null>(null);
  useEffect(() => {
    if (!currentProjectId) return;

    const project = projects.find((p) => p.id === currentProjectId);
    setSelectedTags(project?.tags || []);
  }, [currentProjectId, projects]);
  const handleSaveTags = async () => {
    if (!currentProjectId) return;

    const project = projects.find((p) => p.id === currentProjectId);
    if (!project) return;

    const updatedProject = {
      ...project,
      tags: selectedTags,
    };

    onProjectUpdate(currentProjectId, "tags", selectedTags);

    setCurrentProjectId(null);
  };

  // claneder collapse
  const [openCalendarId, setOpenCalendarId] = useState<string | null>(null);
  const [isTagDialogOpen, setIsTagDialogOpen] = useState(false);

  return (
    <div className="space-y-8 animate-fade-in">
      {managerGroups.map((group, groupIndex) => (
        <Card
          key={group.manager}
          className="overflow-hidden relative shadow-xl"
          style={{ animationDelay: `${groupIndex * 100}ms` }}
        >
          <div className="absolute inset-0 bg-gradient-card opacity-30"></div>
          <div className="absolute top-0 left-0 w-40 h-40 bg-gradient-primary opacity-5 rounded-full -translate-y-20 -translate-x-20"></div>

          {/* Manager Header */}
          <CardHeader className="relative z-10 pb-6 border-b border-border/50">
            <CardTitle className="flex items-center justify-between text-2xl">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-gradient-primary rounded-xl shadow-glow-primary">
                    <User className="h-6 w-6 text-primary-foreground" />
                  </div>
                  <div>
                    <div className="flex items-center gap-3">
                      <span>{group.manager}</span>
                      <Badge
                        variant="outline"
                        className="text-sm bg-secondary/10 border-secondary/30"
                      >
                        {group.role}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground font-normal mt-1">
                      Managing {group.projects.length} project
                      {group.projects.length !== 1 ? "s" : ""} • Average Rating:{" "}
                      {(
                        group.projects.reduce(
                          (sum, p) =>
                            sum + (p.weeklyRating?.averageRating || 0),
                          0,
                        ) / group.projects.length
                      ).toFixed(1)}
                      /5
                    </p>
                  </div>
                </div>
              </div>

              <Button
                variant="ghost"
                size="sm"
                onClick={() => toggleManagerCollapse(group.manager)}
                className="hover:bg-primary/10"
              >
                {collapsedManagers.has(group.manager) ? (
                  <ChevronRight className="h-5 w-5" />
                ) : (
                  <ChevronDown className="h-5 w-5" />
                )}
              </Button>
            </CardTitle>
          </CardHeader>

          {!collapsedManagers.has(group.manager) && (
            <CardContent className="relative z-10 p-0">
              <div className="overflow-x-auto">
                <Table className="relative">
                  <TableHeader>
                    <TableRow className="border-b-2 border-primary/20 bg-gradient-card/50">
                      <TableHead className="w-[280px] font-semibold text-foreground py-4 px-6">
                        <div className="flex items-center justify-center gap-2">
                          <Info className="h-4 w-4 text-primary" />
                          Project Info
                        </div>
                      </TableHead>
                      <TableHead className="font-semibold text-foreground py-4 px-4">
                        <div className="flex items-center justify-center gap-2">
                          <Users className="h-4 w-4 text-primary" />
                          Team
                        </div>
                      </TableHead>
                      <TableHead className="font-semibold text-foreground py-4 px-4">
                        <div className="flex items-center justify-center gap-2">
                          <TagsIcon className="h-4 w-4 text-primary" />
                          Tags
                        </div>
                      </TableHead>
                      <TableHead className="font-semibold text-foreground py-4 px-4">
                        <div className="flex items-center justify-center gap-2">
                          <TagsIcon className="h-4 w-4 text-primary" />
                          Category
                        </div>
                      </TableHead>
                      <TableHead className="font-semibold text-foreground py-4 px-4">
                        <div className="flex items-center justify-center gap-2">
                          <TagsIcon className="h-4 w-4 text-primary" />
                          Stage
                        </div>
                      </TableHead>
                      <TableHead className="font-semibold text-foreground py-4 px-4">
                        <div className="flex items-center justify-center gap-2">
                          <Phone className="h-4 w-4 text-primary" />
                          Weekly Call
                        </div>
                      </TableHead>
                      <TableHead className="font-semibold text-foreground py-4 px-4">
                        <div className="flex items-center justify-center gap-2">
                          <Phone className="h-4 w-4 text-primary" />
                          Weekly Call Date
                        </div>
                      </TableHead>
                      <TableHead className="font-semibold text-foreground py-4 px-4">
                        <div className="flex items-center justify-center gap-2">
                          <FileText className="h-4 w-4 text-primary" />
                          Updates
                        </div>
                      </TableHead>
                      <TableHead className="font-semibold text-foreground py-4 px-4">
                        <div className="flex items-center justify-center gap-2">
                          <Code className="h-4 w-4 text-primary" />
                          Code Review
                        </div>
                      </TableHead>
                      <TableHead className="font-semibold text-foreground py-4 px-4">
                        <div className="flex items-center justify-center gap-2">
                          <TestTube className="h-4 w-4 text-primary" />
                          Testing
                        </div>
                      </TableHead>
                      <TableHead className="font-semibold text-foreground py-4 px-4">
                        <div className="flex items-center justify-center gap-2">
                          <Star className="h-4 w-4 text-primary" />
                          Rating
                        </div>
                      </TableHead>
                      <TableHead className="font-semibold text-foreground py-4 px-4">
                        <div className="flex items-center justify-center gap-2">
                          <MessageSquare className="h-4 w-4 text-primary" />
                          Admin Remarks
                        </div>
                      </TableHead>
                      <TableHead className="font-semibold text-foreground py-4 px-4">
                        <div className="flex items-center justify-center gap-2">
                          <MoreHorizontal className="h-4 w-4 text-primary" />
                          Actions
                        </div>
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {group.projects.map((project, index) => (
                      <TableRow
                        key={project.id}
                        className="hover:bg-gradient-card/30 transition-all duration-200 border-b border-border/30"
                        style={{ animationDelay: `${index * 50}ms` }}
                      >
                        {/* Enhanced Project Info */}
                        <TableCell className="py-4 px-6">
                          <div className="flex items-center gap-3">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setSelectedProject(project);
                                setShowProjectInfo(true);
                              }}
                              className="p-2 hover:bg-primary/10 hover:text-primary transition-colors rounded-lg"
                            >
                              <Info className="h-4 w-4" />
                            </Button>
                            <div className="space-y-1">
                              <div className="font-semibold text-lg text-foreground hover:text-primary transition-colors cursor-pointer">
                                {project.name}
                              </div>
                            </div>
                          </div>
                        </TableCell>

                        {/* Team Info */}
                        <TableCell className="py-4 px-4">
                          <div className="space-y-2">
                            <div className="flex justify-center flex-wrap gap-1">
                              {project.developers
                                .slice(0, 2)
                                .map((dev, idx) => (
                                  <Badge
                                    key={idx}
                                    variant="outline"
                                    className="text-xs text-center bg-info/5 border-info/20"
                                  >
                                    {dev}
                                  </Badge>
                                ))}
                              {project.developers.length > 2 && (
                                <Badge
                                  variant="outline"
                                  className="text-xs text-center bg-muted"
                                >
                                  +{project.developers.length - 2}
                                </Badge>
                              )}
                            </div>
                            {project.testers.length > 0 && (
                              <div className="flex justify-center flex-wrap gap-1">
                                {project.testers.map((tester, idx) => (
                                  <Badge
                                    key={idx}
                                    variant="outline"
                                    className="text-xs text-center bg-warning/5 border-warning/20"
                                  >
                                    {tester}
                                  </Badge>
                                ))}
                              </div>
                            )}
                          </div>
                        </TableCell>

                        {/* Tags */}
                        {/* <TableCell>
                          <div className="flex justify-center flex-wrap gap-1">
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button variant="ghost" size="sm">
                                  <TagsIcon className="h-3 w-3" />
                                </Button>
                              </DialogTrigger>
                              <DialogContent aria-describedby="tags-dialog-description">
                                <DialogHeader>
                                  <DialogTitle>Manage Tags</DialogTitle>
                                </DialogHeader>
                                <div
                                  id="tags-dialog-description"
                                  className="text-sm text-muted-foreground mb-4"
                                >
                                  Add tags to categorize and organize your
                                  projects effectively.
                                </div>
                                <div className="space-y-4">
                                  <Select
                                    onValueChange={(tagId) =>
                                      handleAddTag(project.id, tagId)
                                    }
                                  >
                                    <SelectTrigger>
                                      <SelectValue placeholder="Select a tag" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      {tags
                                        .filter((tag) => tag.isActive)
                                        .map((tag) => (
                                          <SelectItem
                                            key={tag.id}
                                            value={tag.id}
                                          >
                                            <div className="flex items-center gap-2">
                                              <div
                                                className="w-3 h-3 rounded-full"
                                                style={{
                                                  backgroundColor: tag.color,
                                                }}
                                              />
                                              {tag.name}
                                            </div>
                                          </SelectItem>
                                        ))}
                                    </SelectContent>
                                  </Select>
                                </div>
                              </DialogContent>
                            </Dialog>
                          </div> 
                        </TableCell> */}

                        <TableCell>
                          {/* 🏷 Show Selected Tags */}
                          <div className="flex flex-wrap gap-1 mb-2">
                            {project.tags?.length ? (
                              project.tags.map((tagId) => {
                                const tag = tags.find((t) => t.id === tagId);
                                return tag ? (
                                  <Badge
                                    key={tag.id}
                                    style={{
                                      backgroundColor: tag.color,
                                      color: "white",
                                    }}
                                    className="text-xs"
                                  >
                                    {tag.name}
                                  </Badge>
                                ) : null;
                              })
                            ) : (
                              <span className="text-xs text-muted-foreground">
                                No tags
                              </span>
                            )}
                          </div>

                          {/* 🛠 Edit Tags Button */}
                          {canEditProject(project) && (
                            <Dialog
                              open={
                                isTagDialogOpen &&
                                currentProjectId === project.id
                              }
                              onOpenChange={(open) => {
                                setIsTagDialogOpen(open);
                                if (!open) setCurrentProjectId(null);
                              }}
                            >
                              <DialogTrigger asChild>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => {
                                    setCurrentProjectId(project.id);
                                    setIsTagDialogOpen(true);
                                  }}
                                  className="text-xs"
                                >
                                  Manage Tags
                                </Button>
                              </DialogTrigger>

                              <DialogContent>
                                <DialogHeader>
                                  <DialogTitle>Manage Tags</DialogTitle>
                                </DialogHeader>

                                {/* Selected Preview */}
                                {selectedTags.length > 0 && (
                                  <div className="flex flex-wrap gap-1 mb-4">
                                    {selectedTags.map((tagId) => {
                                      const tag = tags.find(
                                        (t) => t.id === tagId,
                                      );
                                      return tag ? (
                                        <Badge
                                          key={tag.id}
                                          style={{
                                            backgroundColor: tag.color,
                                            color: "white",
                                          }}
                                          className="text-xs"
                                        >
                                          {tag.name}
                                        </Badge>
                                      ) : null;
                                    })}
                                  </div>
                                )}

                                {/* Tag Selection Grid */}
                                <div className="grid grid-cols-2 gap-2 max-h-60 overflow-y-auto">
                                  {tags
                                    .filter((tag) => tag.isActive)
                                    .map((tag) => {
                                      const isSelected = selectedTags.includes(
                                        tag.id,
                                      );

                                      return (
                                        <Badge
                                          key={tag.id}
                                          onClick={() =>
                                            setSelectedTags((prev) =>
                                              prev.includes(tag.id)
                                                ? prev.filter(
                                                    (id) => id !== tag.id,
                                                  )
                                                : [...prev, tag.id],
                                            )
                                          }
                                          className={`cursor-pointer transition-all text-xs flex justify-center py-2
                    ${
                      isSelected
                        ? "ring-2 ring-offset-1 ring-primary scale-105"
                        : "opacity-80 hover:opacity-100"
                    }
                  `}
                                          style={{
                                            backgroundColor: tag.color,
                                            color: "white",
                                          }}
                                        >
                                          {tag.name}
                                        </Badge>
                                      );
                                    })}
                                </div>

                                {/* Save */}
                                <div className="flex justify-end mt-4">
                                  <Button
                                    onClick={() => {
                                      handleSaveTags();
                                      setIsTagDialogOpen(false);
                                      setCurrentProjectId(null);
                                    }}
                                  >
                                    Save
                                  </Button>
                                </div>
                              </DialogContent>
                            </Dialog>
                          )}
                        </TableCell>

                        {/* <TableCell>
                          <div className="flex flex-wrap gap-1">
                            {project.tags?.map((tagId) => {
                              const tag = tags.find((t) => t.id === tagId);
                              return tag ? (
                                <Badge
                                  key={tag.id}
                                  style={{
                                    backgroundColor: tag.color,
                                    color: "white",
                                  }}
                                  className="text-xs"
                                >
                                  {tag.name}
                                </Badge>
                              ) : null;
                            })}
                          </div>

                          {canEditProject(project) && (
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() =>
                                    setCurrentProjectId(project.id)
                                  }
                                >
                                  Tags
                                </Button>
                              </DialogTrigger>

                              <DialogContent>
                                <DialogHeader>
                                  <DialogTitle>Manage Tags</DialogTitle>
                                </DialogHeader>

                                <div className="space-y-2">
                                  {tags
                                    .filter((tag) => tag.isActive)
                                    .map((tag) => (
                                      <div
                                        key={tag.id}
                                        className="flex items-center gap-2"
                                      >
                                        <input
                                          type="checkbox"
                                          checked={selectedTags.includes(
                                            tag.id,
                                          )}
                                          onChange={() =>
                                            setSelectedTags((prev) =>
                                              prev.includes(tag.id)
                                                ? prev.filter(
                                                    (id) => id !== tag.id,
                                                  )
                                                : [...prev, tag.id],
                                            )
                                          }
                                        />
                                        <div
                                          className="w-3 h-3 rounded-full"
                                          style={{ backgroundColor: tag.color }}
                                        />
                                        <span>{tag.name}</span>
                                      </div>
                                    ))}
                                </div>

                                <div className="flex justify-end mt-4">
                                  <Button onClick={handleSaveTags}>Save</Button>
                                </div>
                              </DialogContent>
                            </Dialog>
                          )}
                        </TableCell> */}

                        {/* Category */}
                        <TableCell>
                          <div className="flex justify-center flex-wrap gap-1">
                            <Badge
                              style={{
                                backgroundColor: "#3B82F6",
                                color: "white",
                              }}
                              className="text-xs"
                            >
                              {project.category}
                            </Badge>
                          </div>
                        </TableCell>

                        {/* Stage */}
                        <TableCell>
                          <div className="flex justify-center flex-wrap gap-1">
                            <Badge
                              style={{
                                backgroundColor: "#10B981",
                                color: "white",
                              }}
                              className="text-xs"
                            >
                              {project.stage}
                            </Badge>
                          </div>
                        </TableCell>

                        {/* Weekly Call */}
                        <TableCell>
                          <div className="space-y-2">
                            <Select
                              value={project.weeklyCall.status}
                              disabled={!canEditProject(project)}
                              onValueChange={(value) => {
                                if (!canEditProject(project)) return;
                                handleStatusChange(
                                  project.id,
                                  "weeklyCall",
                                  value,
                                );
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
                            <div className="flex items-center justify-center gap-1">
                              <Badge
                                className={`${getStatusColor(project.weeklyCall.status)} text-center`}
                              >
                                {project.weeklyCall.status}
                              </Badge>
                              <RemarksButton
                                projectId={project.id}
                                field="weeklyCall"
                                currentValue={project.weeklyCall.remarks}
                                label="Weekly Call"
                              />
                            </div>
                          </div>
                        </TableCell>

                        {/* Weekly Call Date */}
                        <TableCell>
                          <div className="space-y-2">
                            <DropdownMenu
                              open={openCalendarId === project.id}
                              onOpenChange={(isOpen) =>
                                setOpenCalendarId(isOpen ? project.id : null)
                              }
                            >
                              <DropdownMenuTrigger asChild>
                                <Button
                                  variant="outline"
                                  disabled={!canEditProject(project)}
                                  className={
                                    !canEditProject(project)
                                      ? "opacity-50 cursor-not-allowed"
                                      : ""
                                  }
                                >
                                  {project.weeklyCall.date
                                    ? normalizeDate(
                                        project.weeklyCall.date,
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
                                  disabled={(date: Date) =>
                                    date < weekStart || date > weekEnd
                                  }
                                  onDayClick={(value) => {
                                    if (!canEditProject(project)) return;

                                    handleStatusChange(
                                      project.id,
                                      "weeklyCallDate",
                                      value,
                                    );

                                    setOpenCalendarId(null);
                                  }}
                                  onReset={() => {
                                    if (!canEditProject(project)) return;

                                    handleStatusChange(
                                      project.id,
                                      "weeklyCallDate",
                                      null,
                                    );

                                    setOpenCalendarId(null);
                                  }}
                                />
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </TableCell>

                        {/* Weekly Updates */}
                        <TableCell className="py-4 px-4">
                          <div className="space-y-2">
                            <Select
                              value={project.weeklyUpdatesNew.status}
                              disabled={!canEditProject(project)}
                              onValueChange={(value) => {
                                if (!canEditProject(project)) return;
                                handleStatusChange(
                                  project.id,
                                  "weeklyUpdates",
                                  value,
                                );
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
                            <div className="flex items-center justify-center gap-1">
                              <Badge
                                className={`${getStatusColor(project.weeklyUpdatesNew.status)} text-center`}
                              >
                                {project.weeklyUpdatesNew.status}
                              </Badge>
                              <RemarksButton
                                projectId={project.id}
                                field="weeklyUpdates"
                                currentValue={project.weeklyUpdatesNew.remarks}
                                label="Weekly Updates"
                              />
                            </div>
                          </div>
                        </TableCell>

                        {/* Code Review */}
                        <TableCell className="py-4 px-4">
                          <div className="space-y-2">
                            <Select
                              value={project.codeReviewTesting.status}
                              disabled={!canEditProject(project)}
                              onValueChange={(value) => {
                                if (!canEditProject(project)) return;
                                handleStatusChange(
                                  project.id,
                                  "codeReview",
                                  value,
                                );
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
                              value={project.codeReviewTesting.reviewedBy}
                              disabled={!canEditProject(project)}
                              onValueChange={(developer) => {
                                {
                                  if (!canEditProject(project)) return;
                                  onProjectUpdate(
                                    project.id,
                                    "codeReviewTesting",
                                    {
                                      ...project.codeReviewTesting,
                                      reviewedBy: developer,
                                    },
                                  );
                                }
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

                            <div className="flex items-center justify-center gap-1">
                              <Badge
                                className={`${getStatusColor(project.codeReviewTesting.status)} text-center`}
                              >
                                {project.codeReviewTesting.status}
                              </Badge>
                              <RemarksButton
                                projectId={project.id}
                                field="codeReview"
                                currentValue={
                                  project.codeReviewTesting.codeReviewRemarks
                                }
                                label="Code Review"
                              />
                            </div>
                          </div>
                        </TableCell>

                        {/* Testing */}
                        <TableCell className="py-4 px-4">
                          <div className="space-y-2">
                            <Select
                              value={
                                project.testing?.status || "testing-not-done"
                              }
                              disabled={!canEditProject(project)}
                              onValueChange={(value) => {
                                if (!canEditProject(project))
                                  handleStatusChange(
                                    project.id,
                                    "testing",
                                    value,
                                  );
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
                              value={project.testing.testedBy}
                              disabled={!canEditProject(project)}
                              onValueChange={(tester) => {
                                if (!canEditProject) return;
                                onProjectUpdate(project.id, "testing", {
                                  ...project.testing,
                                  testedBy: tester,
                                });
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

                            <div className="flex items-center justify-center gap-1">
                              <Badge
                                className={`${getStatusColor(project.testing?.status || "testing-not-done")} text-center`}
                              >
                                {project.testing?.status || "testing-not-done"}
                              </Badge>
                              <RemarksButton
                                projectId={project.id}
                                field="testing"
                                currentValue={project.testing?.remarks}
                                label="Testing"
                              />
                            </div>
                          </div>
                        </TableCell>

                        {/* Rating */}
                        {/* <TableCell className="py-4 px-4">
                          <div className="text-center space-y-2">
                            <div className="flex items-center justify-center gap-1">
                              <Star className="h-4 w-4 text-warning" fill="currentColor" />
                              <span className="font-bold text-lg">
                                {project.weeklyRating?.averageRating || 0}/5
                              </span>
                            </div>
                            <div className="flex justify-center">
                              {[...Array(5)].map((_, i) => (
                                <Star
                                  key={i}
                                  className={`h-3 w-3 ${i < Math.floor(project.weeklyRating?.averageRating || 0) ? 'text-warning' : 'text-muted-foreground/30'}`}
                                  fill="currentColor"
                                />
                              ))}
                            </div>
                            <Badge
                              className={project.weeklyRating?.averageRating >= 4.5 ? "bg-success" : project.weeklyRating?.averageRating >= 3.5 ? "bg-warning" : "bg-destructive"}
                            >
                              {project.weeklyRating?.averageRating >= 4.5 ? "Excellent" : project.weeklyRating?.averageRating >= 3.5 ? "Good" : "Needs Improvement"}
                            </Badge>
                          </div>
                        </TableCell> */}

                        <TableCell className="py-4 px-4">
                          <div className="text-center space-y-2">
                            <div className="flex items-center justify-center gap-1">
                              <Star
                                className="h-4 w-4 text-warning"
                                fill="currentColor"
                              />
                              <span className="font-bold text-lg">
                                {project.weeklyRating?.averageRating || 0}/5
                              </span>
                            </div>

                            <div
                              className={`flex justify-center gap-1 ${!isAdmin ? "pointer-events-none" : ""}`}
                            >
                              {[1, 2, 3, 4, 5].map((star) => (
                                <Star
                                  key={star}
                                  onClick={
                                    isAdmin
                                      ? () =>
                                          handleAdminRating(project.id, star)
                                      : undefined
                                  }
                                  className={`h-4 w-4 transition-all ${
                                    star <=
                                    (project.weeklyRating?.averageRating || 0)
                                      ? "text-warning"
                                      : "text-muted-foreground/30"
                                  } ${isAdmin ? "cursor-pointer hover:scale-110" : "cursor-not-allowed"}`}
                                  fill="currentColor"
                                />
                              ))}
                            </div>

                            <Badge
                              className={
                                project.weeklyRating?.averageRating >= 4.5
                                  ? "bg-success"
                                  : project.weeklyRating?.averageRating >= 3.5
                                    ? "bg-warning"
                                    : "bg-destructive"
                              }
                            >
                              {project.weeklyRating?.averageRating >= 4.5
                                ? "Excellent"
                                : project.weeklyRating?.averageRating >= 3.5
                                  ? "Good"
                                  : "Needs Improvement"}
                            </Badge>
                          </div>
                        </TableCell>

                        {/* Admin Remarks */}
                        <TableCell className="py-4 px-4">
                          <div className="flex items-center gap-2">
                            <RemarksButton
                              projectId={project.id}
                              field="adminRemarks"
                              currentValue={project.adminRemarks}
                              label="Admin"
                            />
                            <div className="max-w-[200px] truncate text-sm text-muted-foreground">
                              {project.adminRemarks || "No admin remarks"}
                            </div>
                          </div>
                        </TableCell>

                        {/* Actions */}
                        <TableCell className="py-4 px-4">
                          <div className="flex items-center gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              disabled={!canEditProject(project)}
                              onClick={() =>
                                canEditProject(project) &&
                                onEditProject?.(project)
                              }
                              className={
                                !canEditProject(project)
                                  ? "opacity-40 cursor-not-allowed"
                                  : "hover:bg-info/10 hover:text-info transition-colors"
                              }
                              // onClick={() => onEditProject?.(project)}
                              // className="hover:bg-info/10 hover:text-info transition-colors"
                              title="Edit project details"
                            >
                              <Edit className="h-4 w-4" />
                            </Button>

                            {!showArchived && (
                              <Button
                                variant="ghost"
                                size="sm"
                                disabled={!canEditProject(project)}
                                onClick={() => {
                                  canEditProject(project) &&
                                  onArchiveProject?.(project.id)
                                  toast({
                                    title: "Archived",
                                    description: `Removed "${project.name}" from archived`,
                                  })
                                }
                                }
                                className={
                                  !canEditProject(project)
                                    ? "opacity-40 cursor-not-allowed"
                                    : "hover:bg-warning/10 hover:text-warning transition-colors"
                                }
                                // onClick={() => onArchiveProject?.(project.id)}
                                // className="hover:bg-warning/10 hover:text-warning transition-colors"
                                title="Archive project"
                              >
                                <Archive className="h-4 w-4" />
                              </Button>
                            )}

                            <Button
                              variant="ghost"
                              size="sm"
                              disabled={!canEditProject(project)}
                              onClick={() =>
                                canEditProject(project) &&
                                setProjectToDelete(project.id)
                              }
                              className={
                                !canEditProject(project)
                                  ? "opacity-40 cursor-not-allowed"
                                  : "hover:bg-destructive/10 hover:text-destructive transition-colors"
                              }
                              // onClick={() => setProjectToDelete(project.id)}
                              // className="hover:bg-destructive/10 hover:text-destructive transition-colors"
                              title="Delete project permanently"
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          )}
        </Card>
      ))}
      {/* Project Info Dialog */}
      <ProjectInfoDialog
        project={selectedProject}
        isOpen={showProjectInfo}
        onClose={() => {
          setShowProjectInfo(false);
          setSelectedProject(null);
        }}
      />
      {/* Delete Modal */}
      <ConfirmDeleteModal
        open={!!projectToDelete}
        title="Delete Project"
        description="Are you sure you want to permanently delete this project? This action cannot be undone."
        onCancel={() => setProjectToDelete(null)}
        onConfirm={() => {
          if (projectToDelete) {
            onDeleteProject(projectToDelete);
          }
          setProjectToDelete(null);
        }}
      />
    </div>
  );
};

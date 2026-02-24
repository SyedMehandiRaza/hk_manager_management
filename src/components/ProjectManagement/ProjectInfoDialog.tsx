import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Info,
  Users,
  Code,
  Calendar,
  Target,
  Clock,
  Star,
  User
} from "lucide-react";
import { Project } from "@/types/project";
import { Timestamp } from "firebase/firestore";

interface ProjectInfoDialogProps {
  project: Project | null;
  isOpen: boolean;
  onClose: () => void;
}

export const ProjectInfoDialog: React.FC<ProjectInfoDialogProps> = ({
  project,
  isOpen,
  onClose
}) => {
  if (!project) return null;

  const getStatusColor = (status: string) => {
    switch (status) {
      case "done":
      case "testing-done":
      case "both-done":
      case "code-review-done":
        return "bg-success";
      case "not-done":
      case "testing-not-done":
      case "both-not-done":
        return "bg-destructive";
      case "pending":
      case "call-not-needed":
      case "testing-not-needed":
      case "code-review-not-needed":
        return "bg-warning";
      case "client-not-available":
        return "bg-info";
      default:
        return "bg-muted";
    }
  };

  const completionPercentage = () => {
    let completed = 0;
    let total = 4;

    if (project.weeklyCall.status === "done") completed++;
    if (project.weeklyUpdatesNew.status === "done") completed++;
    if (project.codeReviewTesting.status === "code-review-done") completed++;
    if (project.testing?.status === "testing-done") completed++;

    return Math.round((completed / total) * 100);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Info className="h-5 w-5" />
            Project Summary: {project.name}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Basic Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Target className="h-5 w-5" />
                Project Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Category</p>
                  <Badge variant="outline">{project.category}</Badge>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Stage</p>
                  <Badge variant="secondary">{project.stage}</Badge>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Manager</p>
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4" />
                    <span>{project.manager}</span>
                    <Badge variant="outline" className="text-xs">{project.role}</Badge>
                  </div>
                </div>
              </div>

              {project.description && (
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-2">Description</p>
                  <p className="text-sm bg-muted p-3 rounded">{project.description}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Team & Tech Stack */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Users className="h-5 w-5" />
                Team & Technology
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-2">Developers</p>
                <div className="flex flex-wrap gap-2">
                  {project.developers.map((dev) => (
                    <Badge key={dev} variant="outline">{dev}</Badge>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-sm font-medium text-muted-foreground mb-2">Testers</p>
                <div className="flex flex-wrap gap-2">
                  {project.testers.length > 0 ? (
                    project.testers.map((tester) => (
                      <Badge key={tester} variant="outline" className="bg-success/10">{tester}</Badge>
                    ))
                  ) : (
                    <span className="text-sm text-muted-foreground">No testers assigned</span>
                  )}
                </div>
              </div>

              <div>
                <p className="text-sm font-medium text-muted-foreground mb-2">Tech Stack</p>
                <div className="flex flex-wrap gap-2">
                  {project.techStack.map((tech) => (
                    <Badge key={tech} variant="secondary">
                      <Code className="h-3 w-3 mr-1" />
                      {tech}
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Progress Overview */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Weekly Progress
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Overall Completion</span>
                  <span className="text-sm text-muted-foreground">{completionPercentage()}%</span>
                </div>
                <Progress value={completionPercentage()} className="h-2" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Weekly Call</span>
                    <Badge className={getStatusColor(project.weeklyCall.status)}>
                      {project.weeklyCall.status}
                    </Badge>
                  </div>
                  {project.weeklyCall.remarks && (
                    <p className="text-xs text-muted-foreground bg-muted p-2 rounded">
                      {project.weeklyCall.remarks}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Weekly Updates</span>
                    <Badge className={getStatusColor(project.weeklyUpdatesNew.status)}>
                      {project.weeklyUpdatesNew.status}
                    </Badge>
                  </div>
                  {project.weeklyUpdatesNew.remarks && (
                    <p className="text-xs text-muted-foreground bg-muted p-2 rounded">
                      {project.weeklyUpdatesNew.remarks}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Code Review</span>
                    <Badge className={getStatusColor(project.codeReviewTesting.status)}>
                      {project.codeReviewTesting.status}
                    </Badge>
                  </div>
                  {project.codeReviewTesting.codeReviewRemarks && (
                    <p className="text-xs text-muted-foreground bg-muted p-2 rounded">
                      {project.codeReviewTesting.codeReviewRemarks}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Testing</span>
                    <Badge className={getStatusColor(project.testing?.status || "not-done")}>
                      {project.testing?.status || "Not Started"}
                    </Badge>
                  </div>
                  {project.testing?.remarks && (
                    <p className="text-xs text-muted-foreground bg-muted p-2 rounded">
                      {project.testing.remarks}
                    </p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Rating & Remarks */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Star className="h-5 w-5" />
                Rating & Remarks
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary">{project.weeklyRating.weeklyCall}/5</div>
                  <div className="text-xs text-muted-foreground">Weekly Call</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-success">{project.weeklyRating.weeklyUpdate}/5</div>
                  <div className="text-xs text-muted-foreground">Updates</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-info">{project.weeklyRating.codeReview}/5</div>
                  <div className="text-xs text-muted-foreground">Code Review</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-warning">{project.weeklyRating.testing}/5</div>
                  <div className="text-xs text-muted-foreground">Testing</div>
                </div>
              </div>

              <div className="text-center p-4 bg-gradient-primary/10 rounded-lg">
                <div className="text-3xl font-bold text-primary">{project.weeklyRating.averageRating}/5</div>
                <div className="text-sm text-muted-foreground">Average Rating</div>
              </div>

              <div className="space-y-2">
                <p className="text-sm font-medium text-muted-foreground">Project Remarks</p>
                <p className="text-sm bg-muted p-3 rounded">{project.remarks}</p>
              </div>

              {project.adminRemarks && (
                <div className="space-y-2">
                  <p className="text-sm font-medium text-muted-foreground">Admin Remarks</p>
                  <p className="text-sm bg-warning/10 p-3 rounded border border-warning/20">
                    {project.adminRemarks}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
};
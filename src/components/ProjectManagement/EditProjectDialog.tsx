import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Project, Employee } from "@/types/project";
import { MultiSelect } from "../ui/multi-select";
import { admins } from "@/constants/constants";
import { useSelector } from "react-redux";
import { UserState } from "@/features/slices/userSlice";

interface EditProjectDialogProps {
  project: Project | null;
  employees: Employee[];
  activeDevelopers: Employee[];
  activeTesters: Employee[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpdateProject: (project: Project, weekId?: string) => void;
  isAdmin?: boolean;
}

export const EditProjectDialog = ({
  project,
  employees,
  activeDevelopers,
  activeTesters,
  open,
  onOpenChange,
  onUpdateProject,
  // isAdmin = false,
}: EditProjectDialogProps) => {
  const { user } = useSelector((user: { user: UserState }) => user.user);
  // console.log(user, "from Edit Project");
  const isAdmin = user.isAdmin
  // console.log(user.isAdmin)
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    category: "Fixed Bid" as Project["category"],
    stage: "Design Phase" as Project["stage"],
    manager: user.name,
    role: "Project Manager" as "Project Manager" | "Project Coordinator",
    developers: [] as string[],
    testers: [] as string[],
    adminRemarks: "",
  });

  useEffect(() => {
    if (project) {
      setFormData({
        name: project.name,
        description: project.description,
        category: project.category,
        stage: project.stage,
        manager: project.manager,
        role: project.role,
        developers: project.developers,
        testers: project.testers,
        adminRemarks: project.adminRemarks || "",
      });
    }
  }, [project]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!project) return;

    const updatedProject: Project = {
      ...project,
      name: formData.name,
      description: formData.description,
      category: formData.category,
      stage: formData.stage,
      manager: formData.manager,
      role: formData.role,
      developers: formData.developers.map((dev) => dev.trim()).filter(Boolean),
      testers: formData.testers.map((dev) => dev.trim()).filter(Boolean),
      adminRemarks: isAdmin ? formData.adminRemarks : project.adminRemarks,
    };

    onUpdateProject(updatedProject);
  };

  const activeManagers = employees.filter(
    (emp) => emp.status === "active" && emp.type === "Project_manager",
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Project</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="grid gap-4 py-4 px-1">
          <div className="grid gap-2">
            <Label htmlFor="edit-name">Project Name</Label>
            <Input
              id="edit-name"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              required
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="description">Project Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              rows={2}
              placeholder="Brief project description..."
              className="transition-all focus:shadow-glow-primary"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="category">Category</Label>
              <Select
                value={formData.category}
                onValueChange={(value: Project["category"]) =>
                  setFormData({ ...formData, category: value })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="TNM">TNM</SelectItem>
                  <SelectItem value="Fixed Bid">Fixed Bid</SelectItem>
                  <SelectItem value="Maintenance">Maintenance</SelectItem>
                  <SelectItem value="R&D">R&D</SelectItem>
                  <SelectItem value="Internal">Internal</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="stage">Stage</Label>
              <Select
                value={formData.stage}
                onValueChange={(value: Project["stage"]) =>
                  setFormData({ ...formData, stage: value })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Design Phase">Design Phase</SelectItem>
                  <SelectItem value="Development">Development</SelectItem>
                  <SelectItem value="Testing">Testing</SelectItem>
                  <SelectItem value="UAT">UAT</SelectItem>
                  <SelectItem value="Deployment">Deployment</SelectItem>
                  <SelectItem value="Maintenance">Maintenance</SelectItem>
                  <SelectItem value="On Hold">On Hold</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {admins.some((a) => a === user.name) && (
            <div className="grid gap-2">
              <Label htmlFor="manager">Manager Name</Label>
              <Select
                value={formData.manager}
                onValueChange={(value) =>
                  setFormData({ ...formData, manager: value })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select PM/PC" />
                </SelectTrigger>
                <SelectContent>
                  {activeManagers.map((manager) => {
                    return (
                      <SelectItem
                        key={manager.employee_name}
                        value={manager.employee_name}
                      >
                        {manager.employee_name}
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="grid gap-2">
            <Label htmlFor="role">Role</Label>
            <Select
              value={formData.role}
              onValueChange={(value: any) =>
                setFormData({ ...formData, role: value })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Project Manager">Project Manager</SelectItem>
                <SelectItem value="Project Coordinator">
                  Project Coordinator
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="developers">Developers</Label>
            <MultiSelect
              options={activeDevelopers.map(
                (developer) => developer.employee_name,
              )}
              value={formData.developers}
              onChange={(value) =>
                setFormData({ ...formData, developers: value })
              }
              placeholder="Search and select developers..."
              maxSelected={8}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="testers">Testers</Label>
            <MultiSelect
              options={activeTesters.map((tester) => tester.employee_name)}
              value={formData.testers}
              onChange={(value) => setFormData({ ...formData, testers: value })}
              placeholder="Search and select testers..."
              maxSelected={5}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="edit-adminRemarks">
              Admin Remarks {!isAdmin && "(Read Only)"}
            </Label>
            <Textarea
              id="edit-adminRemarks"
              value={formData.adminRemarks}
              onChange={(e) =>
                setFormData({ ...formData, adminRemarks: e.target.value })
              }
              disabled={!isAdmin}
              rows={3}
              className={!isAdmin ? "opacity-50 cursor-not-allowed" : ""}
            />
          </div>

          <div className="flex gap-3 pt-2">
            <Button type="submit" className="bg-gradient-primary flex-1">
              Update Project
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

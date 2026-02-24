import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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
import { Plus } from "lucide-react";
import { Project, Employee } from "@/types/project";
import { MultiSelect } from "@/components/ui/multi-select";
import { UserState } from "@/features/slices/userSlice";
import { useSelector } from "react-redux";

interface AddProjectDialogProps {
  employees: Employee[];
  activeTesters: Employee[];
  activeDevelopers: Employee[];
  onAddProject: (project: Project) => void;
  tags: ProjectTag[];
  // isAdmin?: boolean;
}

export const AddProjectDialog = ({
  employees,
  onAddProject,
  activeDevelopers,
  activeTesters,
}: AddProjectDialogProps) => {
  const [open, setOpen] = useState(false);
  const { user } = useSelector((user: { user: UserState }) => user.user);
  // console.log("log from add project", user);
  const isAdmin = user?.isAdmin === true;
  // console.log(isAdmin, "from Addp Project");

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    category: "Fixed Bid" as Project["category"],
    stage: "Design Phase" as Project["stage"],
    manager: user.name,
    role: "Project Manager" as "Project Manager" | "Project Coordinator",
    developers: [] as string[],
    testers: [] as string[],
    techStack: [] as string[],
    adminRemarks: "",
  });

  // const user = useSelector((state: { user: UserState }) => state.user.user);
  // console.log(user)
  // const isAdmin = user?.isAdmin === true;

  useEffect(() => {
    setFormData((p) => ({ ...p, manager: user.name }));
  }, [user.name]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const newProject = {
      ...formData,
      // Add new enhanced status fields with defaults
      id: new Date().getTime() + "",
      weeklyCall: { status: "not-done" as const },
      weeklyUpdatesNew: { status: "not-done" as const },
      codeReviewTesting: { status: "code-review-not-done" as const },
      testing: { status: "testing-not-done" as const },
      weeklyRating: {
        weeklyUpdate: 0,
        weeklyCall: 0,
        testing: 0,
        codeReview: 0,
        averageRating: 0,
      },
      remarks: "", // Keep legacy field
      isArchived: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    onAddProject(newProject);
    setOpen(false);
    setFormData({
      name: "",
      description: "",
      category: "Fixed Bid",
      stage: "Design Phase",
      manager: "",
      role: "Project Manager",
      developers: [],
      testers: [],
      techStack: [],
      adminRemarks: "",
    });
  };

  const activeManagers = employees.filter(
    (emp) => emp.status === "active" && emp.type === "Project_manager",
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-gradient-primary shadow-glow-primary hover:shadow-lg transition-all animate-pulse-glow">
          <Plus className="h-4 w-4 mr-2" />
          Add Project
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto bg-gradient-card">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold bg-gradient-primary bg-clip-text text-transparent">
            Add New Project
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="grid gap-4 py-4 px-1">
          <div className="grid gap-2">
            <Label htmlFor="name">Project Name</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              required
              className="transition-all focus:shadow-glow-primary"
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

          {isAdmin && (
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
            <Label htmlFor="adminRemarks">
              Admin Remarks {!isAdmin && "(Read Only)"}
            </Label>
            <Textarea
              id="adminRemarks"
              value={formData.adminRemarks}
              onChange={(e) =>
                setFormData({ ...formData, adminRemarks: e.target.value })
              }
              disabled={!isAdmin}
              rows={3}
              className={`transition-all focus:shadow-glow-primary ${!isAdmin ? "opacity-50 cursor-not-allowed" : ""}`}
            />
          </div>
   

          <Button
            type="submit"
            className="bg-gradient-primary shadow-glow-primary hover:scale-105 transition-all mt-2"
          >
            Add Project
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};

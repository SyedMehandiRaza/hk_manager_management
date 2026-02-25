import React, { useState, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Users,
  Upload,
  Download,
  Plus,
  Edit,
  Trash2,
  UserCheck,
  UserX,
} from "lucide-react";
import { Employee } from "@/types/project";
import { useToast } from "@/hooks/use-toast";
import {
  addEmployee,
  addMultipleEmployees,
  deleteEmployee,
  updateEmployee,
} from "@/utils/firebaseUtils";
import { UserState } from "@/features/slices/userSlice";
import { useSelector } from "react-redux";
import { ConfirmDeleteModal } from "@/components/modal/ConfirmDeleteModal";

interface EmployeeCRUDProps {
  employees: Employee[];
  onEmployeesUpdate: (employees: Employee[]) => void;
  currentUserRole?: string;
}

export const EmployeeCRUD: React.FC<EmployeeCRUDProps> = ({
  employees,
  onEmployeesUpdate,
  // currentUserRole = "admin"
}) => {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [newEmployee, setNewEmployee] = useState<Employee>({
    id: "",
    employee_name: "",
    type: "Developer",
    techstack: "",
    status: "active",
  });

  // const isAdmin = currentUserRole === "admin";
  const { user } = useSelector((user: { user: UserState }) => user.user);
  // console.log("from Employee crud",user);
  const isAdmin = user.isAdmin === true;
  // console.log("from Employee crud", isAdmin)

  const handleAddEmployee = async () => {
    if (!newEmployee.employee_name || !newEmployee.techstack) {
      toast({
        title: "Validation Error",
        description: "Employee name and tech stack are required",
        variant: "destructive",
      });
      return;
    }

    const employee: Omit<Employee, "id"> = {
      employee_name: newEmployee.employee_name!,
      type: newEmployee.type as Employee["type"],
      techstack: newEmployee.techstack!,
      status: newEmployee.status as Employee["status"],
    };

    const newEmployeeId = await addEmployee(employee);

    onEmployeesUpdate([...employees, { id: newEmployeeId, ...employee }]);
    setNewEmployee({
      id: "",
      employee_name: "",
      type: "Developer",
      techstack: "",
      status: "active",
    });
    setShowAddDialog(false);

    toast({
      title: "Employee Added",
      description: `Successfully added ${employee.employee_name}`,
    });
  };

  const handleEditEmployee = (employee: Employee) => {
    setEditingEmployee(employee);
    setNewEmployee(employee);
  };

  const handleUpdateEmployee = async () => {
    if (
      !editingEmployee ||
      !newEmployee.employee_name ||
      !newEmployee.techstack
    ) {
      toast({
        title: "Validation Error",
        description: "Employee name and tech stack are required",
        variant: "destructive",
      });
      return;
    }

    const updatedEmployee: Employee = {
      id: newEmployee.id!,
      employee_name: newEmployee.employee_name!,
      type: newEmployee.type as Employee["type"],
      techstack: newEmployee.techstack!,
      status: newEmployee.status as Employee["status"],
    };

    await updateEmployee(updatedEmployee);

    const updatedEmployees = employees.map((emp) =>
      emp.employee_name === editingEmployee.employee_name
        ? updatedEmployee
        : emp,
    );

    onEmployeesUpdate(updatedEmployees);
    setEditingEmployee(null);
    setNewEmployee({
      id: "",
      employee_name: "",
      type: "Developer",
      techstack: "",
      status: "active",
    });

    toast({
      title: "Employee Updated",
      description: `Successfully updated ${updatedEmployee.employee_name}`,
    });
  };

  const handleDeleteEmployee = async (id: string) => {
    const updatedEmployees = employees.filter((emp) => emp.id !== id);
    await deleteEmployee(id);
    onEmployeesUpdate(updatedEmployees);

    toast({
      title: "Employee Deleted",
      description: `Successfully deleted employee`,
      variant: "destructive",
    });
  };

  // TODO : Handle employee creation to firebase using csv
  const handleCSVUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (e) => {
      const csv = e.target?.result as string;
      const lines = csv.split("\n");
      const headers = lines[0].split(",").map((h) => h.trim());

      const newEmployees: Employee[] = [];

      for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(",").map((v) => v.trim());
        if (values.length === headers.length && values[0]) {
          const employee: Employee = {
            id: null,
            employee_name: values[0].replace(/"/g, ""),
            type: (values[1] || "Developer").replace(
              /"/g,
              "",
            ) as Employee["type"],
            techstack: values[2].replace(/"/g, "") || "",
            status: (values[3] || "active").replace(
              /"/g,
              "",
            ) as Employee["status"],
          };
          newEmployees.push(employee);
        }
      }

      await addMultipleEmployees(newEmployees);

      onEmployeesUpdate([...employees, ...newEmployees]);
      toast({
        title: "CSV Imported",
        description: `Successfully imported ${newEmployees.length} employees`,
      });
    };

    reader.readAsText(file);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleCSVExport = () => {
    const headers = ["employee_name", "type", "techstack", "status"];
    const csvContent = [
      headers.join(","),
      ...employees.map((emp) =>
        [emp.employee_name, emp.type, emp.techstack, emp.status].join(","),
      ),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "employees.csv";
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const activeEmployees = employees.filter((emp) => emp.status === "active");
  const inactiveEmployees = employees.filter(
    (emp) => emp.status === "not active",
  );
  const developers = activeEmployees.filter((emp) => emp.type === "Developer");
  const testers = activeEmployees.filter((emp) => emp.type === "Tester");

  const [deleteEmployeeId, setDeleteEmployeeId] = useState<string | null>(null);

  // search functioanliyt fir emplooyee
  const [searchTerm, setSearchTerm] = useState("");
  const filteredEmployees = employees.filter((emp) => {
    const search = searchTerm.toLowerCase();

    return (
      emp.employee_name?.toLowerCase().includes(search) ||
      emp.type?.toLowerCase().includes(search) ||
      emp.techstack?.toLowerCase().includes(search) ||
      emp.status?.toLowerCase().includes(search)
    );
  });

  return (
    <div className="space-y-6">
      {/* Header with Actions */}
      <Card className="bg-gradient-card">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Employee Management
            </CardTitle>
            <div className="flex gap-2">
              {isAdmin && (
                <>
                  <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
                    <DialogTrigger asChild>
                      <Button variant="outline">
                        <Plus className="h-4 w-4 mr-2" />
                        Add Employee
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Add New Employee</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="name">Employee Name</Label>
                          <Input
                            id="name"
                            value={newEmployee.employee_name || ""}
                            onChange={(e) =>
                              setNewEmployee((prev) => ({
                                ...prev,
                                employee_name: e.target.value,
                              }))
                            }
                          />
                        </div>
                        <div>
                          <Label htmlFor="type">Type</Label>
                          <Select
                            value={newEmployee.type}
                            onValueChange={(value) =>
                              setNewEmployee((prev) => ({
                                ...prev,
                                type: value as Employee["type"],
                              }))
                            }
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Developer">
                                Developer
                              </SelectItem>
                              <SelectItem value="Tester">Tester</SelectItem>
                              <SelectItem value="Project_manager">
                                Project Manager
                              </SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label htmlFor="techstack">Tech Stack</Label>
                          <Input
                            id="techstack"
                            value={newEmployee.techstack || ""}
                            onChange={(e) =>
                              setNewEmployee((prev) => ({
                                ...prev,
                                techstack: e.target.value,
                              }))
                            }
                          />
                        </div>
                        <div>
                          <Label htmlFor="status">Status</Label>
                          <Select
                            value={newEmployee.status}
                            onValueChange={(value) =>
                              setNewEmployee((prev) => ({
                                ...prev,
                                status: value as Employee["status"],
                              }))
                            }
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="active">Active</SelectItem>
                              <SelectItem value="not active">
                                Not Active
                              </SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="outline"
                            onClick={() => setShowAddDialog(false)}
                          >
                            Cancel
                          </Button>
                          <Button onClick={handleAddEmployee}>
                            Add Employee
                          </Button>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".csv"
                    style={{ display: "none" }}
                    onChange={handleCSVUpload}
                  />
                  <Button
                    variant="outline"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    Import CSV
                  </Button>
                </>
              )}

              <Button variant="outline" onClick={handleCSVExport}>
                <Download className="h-4 w-4 mr-2" />
                Export CSV
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-success">
                {activeEmployees.length}
              </div>
              <div className="text-sm text-muted-foreground">
                Active Employees
              </div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">
                {developers.length}
              </div>
              <div className="text-sm text-muted-foreground">Developers</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-info">
                {testers.length}
              </div>
              <div className="text-sm text-muted-foreground">Testers</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-destructive">
                {inactiveEmployees.length}
              </div>
              <div className="text-sm text-muted-foreground">Inactive</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Employee Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Employees</CardTitle>
        </CardHeader>


        <CardContent>
          <div className="ml-4 mb-4 w-96">
            <Input
              placeholder="Search by name, type, tech stack or status..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>          
          <Table>
            <TableHeader>
              <TableRow>
                
                <TableHead>Name</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Tech Stack</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Is Tester</TableHead>
                {isAdmin && <TableHead>Actions</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredEmployees.map((employee) => (
              // {employees.map((employee) => (
                <TableRow key={employee.employee_name}>
                  <TableCell className="font-medium">
                    {employee.employee_name}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">
                      {/* {employee.type.replace("_", " ")} */} 
                      {(employee.type ?? 'N/A').replace("_", " ")}   {/* handling error of null value  */} 
                    </Badge>
                  </TableCell>
                  <TableCell>{employee.techstack}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        employee.status === "active" ? "default" : "secondary"
                      }
                    >
                      {employee.status === "active" ? (
                        <UserCheck className="h-3 w-3 mr-1" />
                      ) : (
                        <UserX className="h-3 w-3 mr-1" />
                      )}
                      {employee.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        employee.type === "Tester" ? "default" : "outline"
                      }
                    >
                      {employee.type === "Tester" ? "Yes" : "No"}
                    </Badge>
                  </TableCell>
                  {isAdmin && (
                    <TableCell>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEditEmployee(employee)}
                        >
                          <Edit className="h-3 w-3" />
                        </Button>
                        {/* <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => handleDeleteEmployee(employee.id)}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button> */}
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setDeleteEmployeeId(employee.id)}
                        >
                          <Trash2 className="h-3 w-3 text-destructive" />
                        </Button>
                      </div>
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Edit Employee Dialog */}
      {editingEmployee && (
        <Dialog
          open={!!editingEmployee}
          onOpenChange={() => setEditingEmployee(null)}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Employee</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="edit-name">Employee Name</Label>
                <Input
                  id="edit-name"
                  value={newEmployee.employee_name || ""}
                  onChange={(e) =>
                    setNewEmployee((prev) => ({
                      ...prev,
                      employee_name: e.target.value,
                    }))
                  }
                />
              </div>
              <div>
                <Label htmlFor="edit-type">Type</Label>
                <Select
                  value={newEmployee.type}
                  onValueChange={(value) =>
                    setNewEmployee((prev) => ({
                      ...prev,
                      type: value as Employee["type"],
                    }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Developer">Developer</SelectItem>
                    <SelectItem value="Tester">Tester</SelectItem>
                    <SelectItem value="Project_manager">
                      Project Manager
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="edit-techstack">Tech Stack</Label>
                <Input
                  id="edit-techstack"
                  value={newEmployee.techstack || ""}
                  onChange={(e) =>
                    setNewEmployee((prev) => ({
                      ...prev,
                      techstack: e.target.value,
                    }))
                  }
                />
              </div>
              <div>
                <Label htmlFor="edit-status">Status</Label>
                <Select
                  value={newEmployee.status}
                  onValueChange={(value) =>
                    setNewEmployee((prev) => ({
                      ...prev,
                      status: value as Employee["status"],
                    }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="not active">Not Active</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => setEditingEmployee(null)}
                >
                  Cancel
                </Button>
                <Button onClick={handleUpdateEmployee}>Update Employee</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}

      <ConfirmDeleteModal
        open={!!deleteEmployeeId}
        title="Delete Employee"
        description="Are you sure you want to delete this employee? This action cannot be undone."
        onCancel={() => setDeleteEmployeeId(null)}
        onConfirm={async () => {
          if (deleteEmployeeId) {
            await handleDeleteEmployee(deleteEmployeeId);
          }
          setDeleteEmployeeId(null);
        }}
      />
    </div>
  );
};

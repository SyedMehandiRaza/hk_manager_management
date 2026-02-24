import React, { useState } from "react";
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
  RefreshCw, 
  Users, 
  Download, 
  AlertTriangle,
  CheckCircle,
  XCircle,
  Archive,
  UserPlus
} from "lucide-react";
import { Employee } from "@/types/project";
import { useToast } from "@/hooks/use-toast";

// Mock API URL - replace with actual API
const MOCK_API_URL = "https://api.dummycompany.com/employees";

// Mock employee data
const mockEmployeeData: Employee[] = [
  { id: "", employee_name: "Pankaj Batra", type: "Developer", techstack: "Flutter", status: "active" },
  { id: "", employee_name: "Pratham", type: "Project_manager", techstack: "Management", status: "active" },
  { id: "", employee_name: "John Smith", type: "Developer", techstack: "React", status: "active" },
  { id: "", employee_name: "Sarah Wilson", type: "Tester", techstack: "QA", status: "active" },
  { id: "", employee_name: "Mike Chen", type: "Developer", techstack: "Node.js", status: "active" },
  { id: "", employee_name: "Emma Davis", type: "Developer", techstack: "Python", status: "not active" },
  { id: "", employee_name: "Alex Rodriguez", type: "Tester", techstack: "Automation", status: "active" },
  { id: "", employee_name: "Lisa Kim", type: "Developer", techstack: "Java", status: "not active" },
];

interface EmployeeSyncProps {
  onEmployeeUpdate: (employees: Employee[]) => void;
}

export const EmployeeSync: React.FC<EmployeeSyncProps> = ({ onEmployeeUpdate }) => {
  const { toast } = useToast();
  const [employees, setEmployees] = useState<Employee[]>(mockEmployeeData);
  const [isLoading, setIsLoading] = useState(false);
  const [lastSyncTime, setLastSyncTime] = useState<Date | null>(null);
  const [syncDialogOpen, setSyncDialogOpen] = useState(false);

  const activeEmployees = employees.filter(emp => emp.status === "active");
  const inactiveEmployees = employees.filter(emp => emp.status === "not active");

  const handleSync = async () => {
    setIsLoading(true);
    try {
      // Mock API call - replace with actual API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // For demo, simulate some employees becoming inactive
      const updatedEmployees = mockEmployeeData.map(emp => ({
        ...emp,
        status: Math.random() > 0.8 ? "not active" : "active" as "active" | "not active"
      }));
      
      setEmployees(updatedEmployees);
      setLastSyncTime(new Date());
      onEmployeeUpdate(updatedEmployees);
      
      toast({
        title: "Sync Completed",
        description: `Updated ${updatedEmployees.length} employee records`,
      });
      
      setSyncDialogOpen(false);
    } catch (error) {
      toast({
        title: "Sync Failed",
        description: "Could not sync employee data. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getTypeIcon = (type: Employee['type']) => {
    switch (type) {
      case 'Developer':
        return <Users className="h-4 w-4" />;
      case 'Tester':
        return <CheckCircle className="h-4 w-4" />;
      case 'Project_manager':
        return <UserPlus className="h-4 w-4" />;
      default:
        return <Users className="h-4 w-4" />;
    }
  };

  const getTypeColor = (type: Employee['type']) => {
    switch (type) {
      case 'Developer':
        return 'bg-blue-500';
      case 'Tester':
        return 'bg-green-500';
      case 'Project_manager':
        return 'bg-purple-500';
      default:
        return 'bg-gray-500';
    }
  };

  return (
    <div className="space-y-6">
      {/* Sync Controls */}
      <Card className="bg-gradient-card">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Employee Management
            </CardTitle>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => setSyncDialogOpen(true)}
                disabled={isLoading}
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                Sync Employees
              </Button>
              <Button variant="outline">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-success">{activeEmployees.length}</div>
              <div className="text-sm text-muted-foreground">Active Employees</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-destructive">{inactiveEmployees.length}</div>
              <div className="text-sm text-muted-foreground">Inactive Employees</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">
                {activeEmployees.filter(emp => emp.type === 'Developer').length}
              </div>
              <div className="text-sm text-muted-foreground">Active Developers</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-info">
                {activeEmployees.filter(emp => emp.type === 'Tester').length}
              </div>
              <div className="text-sm text-muted-foreground">Active Testers</div>
            </div>
          </div>
          
          {lastSyncTime && (
            <div className="mt-4 text-sm text-muted-foreground">
              Last synced: {lastSyncTime.toLocaleString()}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Employee Tables */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Active Employees */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-success">
              <CheckCircle className="h-5 w-5" />
              Active Employees ({activeEmployees.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Tech Stack</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {activeEmployees.map((employee) => (
                  <TableRow key={employee.employee_name}>
                    <TableCell className="font-medium">{employee.employee_name}</TableCell>
                    <TableCell>
                      <Badge className={getTypeColor(employee.type)}>
                        {getTypeIcon(employee.type)}
                        <span className="ml-1">{employee.type.replace('_', ' ')}</span>
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{employee.techstack}</Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Inactive Employees */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-destructive">
              <Archive className="h-5 w-5" />
              Inactive Employees ({inactiveEmployees.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Tech Stack</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {inactiveEmployees.map((employee) => (
                  <TableRow key={employee.employee_name} className="opacity-60">
                    <TableCell className="font-medium">{employee.employee_name}</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="opacity-60">
                        {getTypeIcon(employee.type)}
                        <span className="ml-1">{employee.type.replace('_', ' ')}</span>
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="opacity-60">{employee.techstack}</Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      {/* Sync Confirmation Dialog */}
      <Dialog open={syncDialogOpen} onOpenChange={setSyncDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Sync Employee Data</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex items-center gap-2 p-4 bg-warning/10 rounded-lg">
              <AlertTriangle className="h-5 w-5 text-warning" />
              <div>
                <p className="font-medium">This will update all employee data</p>
                <p className="text-sm text-muted-foreground">
                  Inactive employees will be automatically removed from current projects
                  but will remain in project history.
                </p>
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="api-url">API Endpoint</Label>
              <Input
                id="api-url"
                value={MOCK_API_URL}
                readOnly
                className="bg-muted"
              />
            </div>
            
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setSyncDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleSync} disabled={isLoading}>
                {isLoading ? (
                  <>
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                    Syncing...
                  </>
                ) : (
                  <>
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Sync Now
                  </>
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};
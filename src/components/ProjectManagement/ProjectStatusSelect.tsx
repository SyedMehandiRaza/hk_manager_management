import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
  WeeklyCallStatus,
  WeeklyUpdatesStatus,
  CodeReviewTestingStatus,
  TestingStatus,
  Employee
} from "@/types/project";
import { CheckCircle, XCircle, AlertCircle, Settings, Calendar, Users } from "lucide-react";

// Mock employee data - will be replaced with API call
const mockEmployees: Employee[] = [
  { id: "", employee_name: "Pankaj Batra", type: "Developer", techstack: "flutter", status: "active" },
  { id: "", employee_name: "Pratham", type: "Project_manager", techstack: "Management", status: "active" },
  { id: "", employee_name: "John Smith", type: "Developer", techstack: "React", status: "active" },
  { id: "", employee_name: "Sarah Wilson", type: "Tester", techstack: "QA", status: "active" },
  { id: "", employee_name: "Mike Chen", type: "Developer", techstack: "Node.js", status: "active" },
];

interface WeeklyCallSelectProps {
  value: WeeklyCallStatus;
  onChange: (value: WeeklyCallStatus) => void;
  disabled?: boolean;
}

export const WeeklyCallSelect: React.FC<WeeklyCallSelectProps> = ({
  value,
  onChange,
  disabled = false
}) => {
  const [open, setOpen] = useState(false);
  const [tempValue, setTempValue] = useState(value);

  const handleSave = () => {
    onChange(tempValue);
    setOpen(false);
  };

  const getStatusDisplay = (status: WeeklyCallStatus) => {
    switch (status.status) {
      case "done":
        return <Badge className="bg-success text-success-foreground"><CheckCircle className="w-3 h-3 mr-1" />Done</Badge>;
      case "pending":
        return <Badge className="bg-warning text-warning-foreground"><AlertCircle className="w-3 h-3 mr-1" />Pending</Badge>;
      case "call-not-needed":
        return <Badge variant="secondary"><Settings className="w-3 h-3 mr-1" />Not Needed</Badge>;
      case "client-not-available":
        return <Badge className="bg-destructive text-destructive-foreground"><XCircle className="w-3 h-3 mr-1" />Client N/A</Badge>;
      default:
        return <Badge variant="destructive"><XCircle className="w-3 h-3 mr-1" />Not Done</Badge>;
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" disabled={disabled} className="h-auto p-2">
          {getStatusDisplay(value)}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle>Weekly Call Status</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label htmlFor="call-status">Status</Label>
            <Select
              value={tempValue.status}
              onValueChange={(val: any) =>
                setTempValue({ ...tempValue, status: val })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="done">Done</SelectItem>
                <SelectItem value="not-done">Not Done</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="call-not-needed">Call Not Needed</SelectItem>
                <SelectItem value="client-not-available">Client Not Available</SelectItem>
                <SelectItem value="daily-call">Daily Call</SelectItem>
                <SelectItem value="usually-call-not-happen">Usually Call Not Happen</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {tempValue.status === "done" && (
            <div>
              <Label htmlFor="meeting-date">Meeting Date</Label>
              <Input
                id="meeting-date"
                type="date"
                value={tempValue.meetingDate || ""}
                onChange={(e) => setTempValue({ ...tempValue, meetingDate: e.target.value })}
              />
            </div>
          )}

          {(tempValue.status === "not-done" || tempValue.status === "pending" || tempValue.status === "client-not-available") && (
            <div>
              <Label htmlFor="remarks">Remarks</Label>
              <Textarea
                id="remarks"
                value={tempValue.remarks || ""}
                onChange={(e) => setTempValue({ ...tempValue, remarks: e.target.value })}
                placeholder="Explain the reason..."
              />
            </div>
          )}

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={handleSave}>Save</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

interface WeeklyUpdatesSelectProps {
  value: WeeklyUpdatesStatus;
  onChange: (value: WeeklyUpdatesStatus) => void;
  disabled?: boolean;
}

export const WeeklyUpdatesSelect: React.FC<WeeklyUpdatesSelectProps> = ({
  value,
  onChange,
  disabled = false
}) => {
  const [open, setOpen] = useState(false);
  const [tempValue, setTempValue] = useState(value);

  const handleSave = () => {
    onChange(tempValue);
    setOpen(false);
  };

  const getStatusDisplay = (status: WeeklyUpdatesStatus) => {
    switch (status.status) {
      case "done":
        return <Badge className="bg-success text-success-foreground"><CheckCircle className="w-3 h-3 mr-1" />Done</Badge>;
      case "task-updates-done":
        return <Badge className="bg-info text-info-foreground"><Settings className="w-3 h-3 mr-1" />Task Updates</Badge>;
      default:
        return <Badge variant="destructive"><XCircle className="w-3 h-3 mr-1" />Not Done</Badge>;
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" disabled={disabled} className="h-auto p-2">
          {getStatusDisplay(value)}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle>Weekly Updates Status</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label htmlFor="updates-status">Status</Label>
            <Select
              value={tempValue.status}
              onValueChange={(val: any) =>
                setTempValue({ ...tempValue, status: val })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="done">Done</SelectItem>
                <SelectItem value="not-done">Not Done</SelectItem>
                <SelectItem value="task-updates-done">Task Updates Done</SelectItem>
                <SelectItem value="no-work">No Work</SelectItem>
                <SelectItem value="work-pending">Work Pending</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {tempValue.status === "not-done" && (
            <div>
              <Label htmlFor="remarks">Remarks</Label>
              <Textarea
                id="remarks"
                value={tempValue.remarks || ""}
                onChange={(e) => setTempValue({ ...tempValue, remarks: e.target.value })}
                placeholder="Explain why updates weren't completed..."
              />
            </div>
          )}

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={handleSave}>Save</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

interface CodeReviewSelectProps {
  value: CodeReviewTestingStatus;
  onChange: (value: CodeReviewTestingStatus) => void;
  disabled?: boolean;
}

export const CodeReviewSelect: React.FC<CodeReviewSelectProps> = ({
  value,
  onChange,
  disabled = false
}) => {
  const [open, setOpen] = useState(false);
  const [tempValue, setTempValue] = useState(value);

  const handleSave = () => {
    onChange(tempValue);
    setOpen(false);
  };

  const getStatusDisplay = (status: CodeReviewTestingStatus) => {
    switch (status.status) {
      case "code-review-done":
        return <Badge className="bg-success text-success-foreground"><CheckCircle className="w-3 h-3 mr-1" />Both Done</Badge>;
      case "code-review-not-needed":
        return <Badge variant="secondary"><Settings className="w-3 h-3 mr-1" />Review N/A</Badge>;
      case "code-review-not-done":
        return <Badge variant="destructive"><XCircle className="w-3 h-3 mr-1" />Both Not Done</Badge>;
      default:
        return <Badge variant="outline"><AlertCircle className="w-3 h-3 mr-1" />Unknown</Badge>;
    }
  };

  const developers = mockEmployees.filter(emp => emp.type === "Developer" && emp.status === "active");

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" disabled={disabled} className="h-auto p-2">
          {getStatusDisplay(value)}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Code Review Status</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label htmlFor="cr-status">Status</Label>
            <Select
              value={tempValue.status}
              onValueChange={(val: any) =>
                setTempValue({ ...tempValue, status: val })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="code-review-done">Code Review Done</SelectItem>
                <SelectItem value="both-not-done">Code Review Not Done</SelectItem>
                <SelectItem value="code-review-not-needed">Code Review Not Needed</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {tempValue.status === "code-review-done" && (
            <div>
              <Label htmlFor="reviewed-by">Reviewed By</Label>
              <Select
                value={tempValue.reviewedBy || ""}
                onValueChange={(val) => setTempValue({ ...tempValue, reviewedBy: val })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select reviewer" />
                </SelectTrigger>
                <SelectContent>
                  {developers.map((dev) => (
                    <SelectItem key={dev.employee_name} value={dev.employee_name}>
                      {dev.employee_name} ({dev.techstack})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {tempValue.status === "code-review-not-done" && (
            <div>
              <Label htmlFor="code-review-remarks">Reason</Label>
              <Textarea
                id="code-review-remarks"
                value={tempValue.codeReviewRemarks || ""}
                onChange={(e) => setTempValue({ ...tempValue, codeReviewRemarks: e.target.value })}
                placeholder="Why is code review not done?"
              />
            </div>
          )}

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={handleSave}>Save</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

interface TestingSelectProps {
  value: TestingStatus;
  onChange: (value: TestingStatus) => void;
  disabled?: boolean;
}

export const TestingSelect: React.FC<TestingSelectProps> = ({
  value,
  onChange,
  disabled = false
}) => {
  const [open, setOpen] = useState(false);
  const [tempValue, setTempValue] = useState(value);

  const handleSave = () => {
    onChange(tempValue);
    setOpen(false);
  };

  const getStatusDisplay = (status: TestingStatus) => {
    switch (status.status) {
      case "testing-done":
        return <Badge className="bg-success text-success-foreground"><CheckCircle className="w-3 h-3 mr-1" />Testing Done</Badge>;
      case "testing-not-needed":
        return <Badge variant="secondary"><Settings className="w-3 h-3 mr-1" />Testing N/A</Badge>;
      default:
        return <Badge variant="destructive"><XCircle className="w-3 h-3 mr-1" />Testing Not Done</Badge>;
    }
  };

  const testers = mockEmployees.filter(emp => emp.type === "Tester" && emp.status === "active");

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" disabled={disabled} className="h-auto p-2">
          {getStatusDisplay(value)}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Testing Status</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label htmlFor="testing-status">Status</Label>
            <Select
              value={tempValue.status}
              onValueChange={(val: any) =>
                setTempValue({ ...tempValue, status: val })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="testing-done">Testing Done</SelectItem>
                <SelectItem value="testing-not-done">Testing Not Done</SelectItem>
                <SelectItem value="testing-not-needed">Testing Not Needed</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {tempValue.status === "testing-done" && (
            <div>
              <Label htmlFor="tested-by">Tested By</Label>
              <Select
                value={tempValue.testedBy || ""}
                onValueChange={(val) => setTempValue({ ...tempValue, testedBy: val })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select tester" />
                </SelectTrigger>
                <SelectContent>
                  {testers.map((tester) => (
                    <SelectItem key={tester.employee_name} value={tester.employee_name}>
                      {tester.employee_name} ({tester.techstack})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {tempValue.status !== "testing-not-needed" && (
            <div>
              <Label htmlFor="testing-remarks">Remarks</Label>
              <Textarea
                id="testing-remarks"
                value={tempValue.remarks || ""}
                onChange={(e) => setTempValue({ ...tempValue, remarks: e.target.value })}
                placeholder={tempValue.status === "testing-done" ? "Testing details..." : "Why is testing not done?"}
              />
            </div>
          )}

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={handleSave}>Save</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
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
  CodeReviewTestingStatus 
} from "@/types/project";
import { CheckCircle, XCircle, AlertCircle, Settings } from "lucide-react";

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
    if (status.status === "done") {
      return <Badge className="bg-success text-success-foreground"><CheckCircle className="w-3 h-3 mr-1" />Done</Badge>;
    } else {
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
              onValueChange={(val: "done" | "not-done") => 
                setTempValue({ ...tempValue, status: val })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="done">Done</SelectItem>
                <SelectItem value="not-done">Not Done</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          {tempValue.status === "not-done" && (
            <div>
              <Label htmlFor="remarks">Remarks (Why not done?)</Label>
              <Textarea
                id="remarks"
                value={tempValue.remarks || ""}
                onChange={(e) => setTempValue({ ...tempValue, remarks: e.target.value })}
                placeholder="Explain why the call wasn't completed..."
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
    if (status.status === "done") {
      return <Badge className="bg-success text-success-foreground"><CheckCircle className="w-3 h-3 mr-1" />Done</Badge>;
    } else {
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
              onValueChange={(val: "done" | "not-done") => 
                setTempValue({ ...tempValue, status: val })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="done">Done</SelectItem>
                <SelectItem value="not-done">Not Done</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          {tempValue.status === "not-done" && (
            <div>
              <Label htmlFor="remarks">Remarks (Why not done?)</Label>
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

interface CodeReviewTestingSelectProps {
  value: CodeReviewTestingStatus;
  onChange: (value: CodeReviewTestingStatus) => void;
  disabled?: boolean;
}

export const CodeReviewTestingSelect: React.FC<CodeReviewTestingSelectProps> = ({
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
        return <Badge className="bg-status-testing text-white"><Settings className="w-3 h-3 mr-1" />Testing Done</Badge>;
      case "code-review-not-done":
        return <Badge variant="destructive"><XCircle className="w-3 h-3 mr-1" />Both Not Done</Badge>;
      default:
        return <Badge variant="outline"><AlertCircle className="w-3 h-3 mr-1" />Unknown</Badge>;
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" disabled={disabled} className="h-auto p-2">
          {getStatusDisplay(value)}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Code Review & Testing Status</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label htmlFor="cr-testing-status">Status</Label>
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
                <SelectItem value="code-review-not-done">Review Done</SelectItem>
                <SelectItem value="code-review-not-done">Review Not Done</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          {(tempValue.status === "code-review-done" || tempValue.status === "code-review-not-needed") && (
            <div>
              <Label htmlFor="code-review-remarks">
                {tempValue.status === "code-review-done" ? "Testing Remarks (Why not done?)" : "Code Review Remarks"}
              </Label>
              <Textarea
                id="code-review-remarks"
                value={tempValue.codeReviewRemarks || ""}
                onChange={(e) => setTempValue({ ...tempValue, codeReviewRemarks: e.target.value })}
                placeholder={tempValue.status === "code-review-done" ? "Why is testing not done?" : "Why is code review not done?"}
              />
            </div>
          )}
          
          {(tempValue.status === "code-review-not-done") && (
            <div>
              <Label htmlFor="testing-remarks">
                {tempValue.status === "code-review-not-done" ? "Code Review Remarks (Why not done?)" : "Testing Remarks"}
              </Label>
              <Textarea
                id="testing-remarks"
                value={tempValue.testingRemarks || ""}
                onChange={(e) => setTempValue({ ...tempValue, testingRemarks: e.target.value })}
                placeholder={tempValue.status === "code-review-not-done" ? "Why is code review not done?" : "Why is testing not done?"}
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
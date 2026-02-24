import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Mail, 
  Calendar, 
  Clock, 
  AlertTriangle, 
  Users, 
  Send,
  Settings,
  CheckCircle,
  Copy
} from "lucide-react";
import { Project, PM_PC_NAMES } from "@/types/project";
import { useToast } from "@/hooks/use-toast";

interface EmailReminderSystemProps {
  projects: Project[];
  isAdmin?: boolean;
}

interface ReminderSettings {
  enabled: boolean;
  sendOnThursday: boolean;
  sendOnFriday: boolean;
  sendOnSaturday: boolean;
  emailTemplate: string;
  recipientEmails: { [key: string]: string }; // PM/PC name -> email
}

export const EmailReminderSystem = ({ projects, isAdmin = false }: EmailReminderSystemProps) => {
  const { toast } = useToast();
  const [settings, setSettings] = useState<ReminderSettings>({
    enabled: true,
    sendOnThursday: true,
    sendOnFriday: true,
    sendOnSaturday: true,
    emailTemplate: `Hi {manager_name},

This is your automated reminder for pending project tasks.

You have {pending_count} project(s) with pending statuses:

{project_list}

Please ensure all weekly updates are completed as required.

Best regards,
Project Management System`,
    recipientEmails: {}
  });

  const [previewMode, setPreviewMode] = useState(false);
  const [selectedManager, setSelectedManager] = useState<string>("Rithik");

  // Get current day for status display
  const getCurrentDay = () => {
    const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    return days[new Date().getDay()];
  };

  const isReminderDay = () => {
    const day = new Date().getDay(); // 0 = Sunday, 4 = Thursday, 5 = Friday, 6 = Saturday
    return (
      (day === 4 && settings.sendOnThursday) ||
      (day === 5 && settings.sendOnFriday) ||
      (day === 6 && settings.sendOnSaturday)
    );
  };

  // Get pending projects by manager
  const getPendingProjectsByManager = (managerName: string) => {
    return projects.filter(project => 
      project.manager === managerName && 
      !project.isArchived &&
      (
        project.weeklyCall?.status === "not-done" ||
        project.weeklyCall?.status === "pending" ||
        project.weeklyUpdatesNew?.status === "not-done" ||
        project.codeReviewTesting?.status === "code-review-not-done" ||
        project.codeReviewTesting?.status === "code-review-not-needed" ||
        project.testing?.status === "testing-not-done"
      )
    );
  };

  // Generate email content for a specific manager
  const generateEmailContent = (managerName: string) => {
    const pendingProjects = getPendingProjectsByManager(managerName);
    
    const projectListItems = pendingProjects.map(project => {
      const pendingTasks = [];
      
      if (project.weeklyCall?.status === "not-done" || project.weeklyCall?.status === "pending") {
        pendingTasks.push("Weekly Call");
      }
      if (project.weeklyUpdatesNew?.status === "not-done") {
        pendingTasks.push("Weekly Updates");
      }
      if (project.codeReviewTesting?.status === "code-review-not-done" || project.codeReviewTesting?.status === "code-review-not-needed") {
        pendingTasks.push("Code Review");
      }
      if (project.testing?.status === "testing-not-done") {
        pendingTasks.push("Testing");
      }

      return `• ${project.name}: ${pendingTasks.join(", ")}`;
    }).join("\n");

    return settings.emailTemplate
      .replace("{manager_name}", managerName)
      .replace("{pending_count}", pendingProjects.length.toString())
      .replace("{project_list}", projectListItems || "No pending tasks found.");
  };

  // Simulate sending email (will be replaced with actual Supabase function later)
  const simulateEmailSend = (managerName: string) => {
    const emailContent = generateEmailContent(managerName);
    const recipientEmail = settings.recipientEmails[managerName] || `${managerName.toLowerCase()}@company.com`;
    
    // This would be replaced with actual email sending via Supabase
    console.log("=== EMAIL SENT ===");
    console.log("To:", recipientEmail);
    console.log("Subject:", `Project Status Reminder - ${getCurrentDay()}`);
    console.log("Content:", emailContent);
    console.log("==================");
    
    toast({
      title: "Email Sent (Simulated)",
      description: `Reminder email would be sent to ${managerName} at ${recipientEmail}`,
    });
  };

  // Get all managers with pending projects
  const getManagersWithPendingProjects = () => {
    return PM_PC_NAMES.filter(manager => 
      getPendingProjectsByManager(manager).length > 0
    );
  };

  const handleSendAllReminders = () => {
    const managersWithPending = getManagersWithPendingProjects();
    
    if (managersWithPending.length === 0) {
      toast({
        title: "No Reminders Needed",
        description: "All managers have completed their project tasks!",
      });
      return;
    }

    managersWithPending.forEach(manager => {
      simulateEmailSend(manager);
    });

    toast({
      title: "All Reminders Sent",
      description: `Sent reminders to ${managersWithPending.length} manager(s)`,
    });
  };

  const copyEmailContent = (managerName: string) => {
    const content = generateEmailContent(managerName);
    navigator.clipboard.writeText(content);
    toast({
      title: "Copied to Clipboard",
      description: "Email content has been copied to clipboard",
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="bg-gradient-to-r from-primary/10 to-secondary/10 border-primary/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-3 text-2xl">
            <div className="p-2 bg-gradient-to-r from-primary to-primary/80 rounded-lg">
              <Mail className="h-6 w-6 text-primary-foreground" />
            </div>
            Email Reminder System
          </CardTitle>
          <p className="text-muted-foreground">
            Automated email reminders for pending project tasks on Thursday, Friday, and Saturday
          </p>
        </CardHeader>
      </Card>

      {/* Current Status */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Calendar className="h-8 w-8 text-primary" />
              <div>
                <p className="text-sm text-muted-foreground">Today</p>
                <p className="text-lg font-bold">{getCurrentDay()}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Clock className="h-8 w-8 text-secondary" />
              <div>
                <p className="text-sm text-muted-foreground">Reminder Status</p>
                <div className="flex items-center gap-2">
                  {isReminderDay() ? (
                    <>
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      <span className="text-green-600 font-medium">Active Day</span>
                    </>
                  ) : (
                    <>
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <span className="text-muted-foreground">Inactive Day</span>
                    </>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <AlertTriangle className="h-8 w-8 text-warning" />
              <div>
                <p className="text-sm text-muted-foreground">Pending Managers</p>
                <p className="text-lg font-bold">{getManagersWithPendingProjects().length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Settings */}
      {isAdmin && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5" />
              Reminder Settings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="reminder-enabled">Enable Automated Reminders</Label>
              <Switch
                id="reminder-enabled"
                checked={settings.enabled}
                onCheckedChange={(checked) => 
                  setSettings(prev => ({ ...prev, enabled: checked }))
                }
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="thursday">Thursday</Label>
                <Switch
                  id="thursday"
                  checked={settings.sendOnThursday}
                  onCheckedChange={(checked) => 
                    setSettings(prev => ({ ...prev, sendOnThursday: checked }))
                  }
                />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="friday">Friday</Label>
                <Switch
                  id="friday"
                  checked={settings.sendOnFriday}
                  onCheckedChange={(checked) => 
                    setSettings(prev => ({ ...prev, sendOnFriday: checked }))
                  }
                />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="saturday">Saturday</Label>
                <Switch
                  id="saturday"
                  checked={settings.sendOnSaturday}
                  onCheckedChange={(checked) => 
                    setSettings(prev => ({ ...prev, sendOnSaturday: checked }))
                  }
                />
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Manager Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Manager Status Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {PM_PC_NAMES.map(manager => {
              const pendingProjects = getPendingProjectsByManager(manager);
              const hasPending = pendingProjects.length > 0;
              
              return (
                <Card key={manager} className={hasPending ? "border-warning" : "border-success"}>
                  <CardContent className="p-4">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="font-medium">{manager}</h4>
                        <Badge variant={hasPending ? "destructive" : "default"}>
                          {hasPending ? `${pendingProjects.length} Pending` : "All Clear"}
                        </Badge>
                      </div>
                      
                      {isAdmin && (
                        <div className="space-y-2">
                          <Label className="text-xs">Email Address</Label>
                          <Input
                            placeholder={`${manager.toLowerCase()}@company.com`}
                            value={settings.recipientEmails[manager] || ""}
                            onChange={(e) => 
                              setSettings(prev => ({
                                ...prev,
                                recipientEmails: {
                                  ...prev.recipientEmails,
                                  [manager]: e.target.value
                                }
                              }))
                            }
                            className="text-xs"
                          />
                        </div>
                      )}
                      
                      <div className="flex gap-2">
                        <Button 
                          size="sm" 
                          variant="outline" 
                          onClick={() => {
                            setSelectedManager(manager);
                            setPreviewMode(true);
                          }}
                          className="flex-1"
                        >
                          Preview
                        </Button>
                        {hasPending && (
                          <Button 
                            size="sm" 
                            onClick={() => simulateEmailSend(manager)}
                            className="flex-1"
                          >
                            Send Now
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Email Preview Modal */}
      {previewMode && (
        <Card className="border-primary shadow-lg">
          <CardHeader className="bg-gradient-to-r from-primary/10 to-secondary/10">
            <CardTitle className="flex items-center justify-between">
              <span>Email Preview - {selectedManager}</span>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => setPreviewMode(false)}
              >
                ✕
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <strong>To:</strong> {settings.recipientEmails[selectedManager] || `${selectedManager.toLowerCase()}@company.com`}
                </div>
                <div>
                  <strong>Subject:</strong> Project Status Reminder - {getCurrentDay()}
                </div>
              </div>
              
              <div className="border rounded-lg p-4 bg-muted/20">
                <pre className="whitespace-pre-wrap text-sm font-mono">
                  {generateEmailContent(selectedManager)}
                </pre>
              </div>
              
              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  onClick={() => copyEmailContent(selectedManager)}
                  className="flex items-center gap-2"
                >
                  <Copy className="h-4 w-4" />
                  Copy Content
                </Button>
                <Button 
                  onClick={() => simulateEmailSend(selectedManager)}
                  className="flex items-center gap-2"
                >
                  <Send className="h-4 w-4" />
                  Send Email
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Quick Actions */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-medium">Quick Actions</h3>
              <p className="text-sm text-muted-foreground">
                Send reminders to all managers with pending tasks
              </p>
            </div>
            <Button 
              onClick={handleSendAllReminders}
              disabled={getManagersWithPendingProjects().length === 0}
              className="flex items-center gap-2"
            >
              <Send className="h-4 w-4" />
              Send All Reminders
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
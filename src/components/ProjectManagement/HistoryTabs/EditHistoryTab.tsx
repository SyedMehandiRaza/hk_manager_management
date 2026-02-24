import { useState, useMemo } from "react";
import { ProjectHistory } from "@/types/project";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Edit3, Search, Filter, Clock, User, Calendar, FileText, History } from "lucide-react";

// Helper function to format values for display
const formatValueForDisplay = (value: any): string => {
  if (value === null || value === undefined) {
    return 'Not set';
  }
  
  if (typeof value === 'object') {
    if (Array.isArray(value)) {
      return value.length > 0 ? value.join(', ') : 'None';
    }
    
    // Handle status objects with nested properties
    if (value.status) {
      let display = value.status;
      if (value.remarks) {
        display += ` (${value.remarks})`;
      }
      if (value.reviewedBy) {
        display += ` - Reviewed by: ${value.reviewedBy}`;
      }
      if (value.testedBy) {
        display += ` - Tested by: ${value.testedBy}`;
      }
      if (value.meetingDate) {
        display += ` - Meeting: ${value.meetingDate}`;
      }
      return display;
    }
    
    // For other objects, try to show key-value pairs
    try {
      return JSON.stringify(value, null, 2);
    } catch {
      return String(value);
    }
  }
  
  return String(value);
};

interface EditHistoryTabProps {
  editHistory: ProjectHistory[];
}

// Generate dummy edit history for demonstration
const generateDummyEditHistory = (): ProjectHistory[] => {
  const editors = ["Rithik", "Yash", "Murtuza", "Pratham", "Neethu", "Shazia", "Admin"];
  const fields = ["name", "category", "stage", "manager", "developers", "testers", "techStack", "remarks"];
  const projects = [
    "E-Commerce Platform", "Mobile Banking App", "Customer Portal", "Inventory Management",
    "HR Management Portal", "Analytics Dashboard", "Content Management System"
  ];

  const history: ProjectHistory[] = [];
  
  // Generate 25 edit history entries
  for (let i = 0; i < 25; i++) {
    const timestamp = new Date();
    timestamp.setDate(timestamp.getDate() - Math.floor(Math.random() * 30)); // Last 30 days
    timestamp.setHours(Math.floor(Math.random() * 24));
    timestamp.setMinutes(Math.floor(Math.random() * 60));

    const changeCount = Math.floor(Math.random() * 3) + 1; // 1-3 changes per edit
    const changes = [];

    for (let j = 0; j < changeCount; j++) {
      const field = fields[Math.floor(Math.random() * fields.length)];
      changes.push({
        field,
        oldValue: field === "stage" ? "Development" : field === "category" ? "TNM" : "Old Value",
        newValue: field === "stage" ? "Testing" : field === "category" ? "Fixed Bid" : "New Value"
      });
    }

    history.push({
      id: `edit-${i + 1}`,
      projectId: `project-${Math.floor(Math.random() * 7) + 1}`,
      changes,
      timestamp,
      editedBy: editors[Math.floor(Math.random() * editors.length)]
    });
  }

  return history.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
};

export const EditHistoryTab = ({ editHistory }: EditHistoryTabProps) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedEditor, setSelectedEditor] = useState<string>("all");
  const [selectedTimeframe, setSelectedTimeframe] = useState<string>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Use dummy data if no real edit history provided
  const dummyHistory = useMemo(() => generateDummyEditHistory(), []);
  const allHistory = editHistory.length > 0 ? editHistory : dummyHistory;

  // Get unique editors
  const editors = useMemo(() => {
    const uniqueEditors = [...new Set(allHistory.map(h => h.editedBy))];
    return uniqueEditors.sort();
  }, [allHistory]);

  // Filter history based on search and filters
  const filteredHistory = useMemo(() => {
    let filtered = [...allHistory];

    // Search filter
    if (searchQuery) {
      filtered = filtered.filter(history =>
        history.editedBy.toLowerCase().includes(searchQuery.toLowerCase()) ||
        history.changes.some(change => 
          change.field.toLowerCase().includes(searchQuery.toLowerCase()) ||
          String(change.oldValue).toLowerCase().includes(searchQuery.toLowerCase()) ||
          String(change.newValue).toLowerCase().includes(searchQuery.toLowerCase())
        )
      );
    }

    // Editor filter
    if (selectedEditor !== "all") {
      filtered = filtered.filter(history => history.editedBy === selectedEditor);
    }

    // Timeframe filter
    if (selectedTimeframe !== "all") {
      const now = new Date();
      const filterDate = new Date();
      
      switch (selectedTimeframe) {
        case "today":
          filterDate.setHours(0, 0, 0, 0);
          break;
        case "week":
          filterDate.setDate(now.getDate() - 7);
          break;
        case "month":
          filterDate.setMonth(now.getMonth() - 1);
          break;
        case "3months":
          filterDate.setMonth(now.getMonth() - 3);
          break;
      }
      
      filtered = filtered.filter(history => history.timestamp >= filterDate);
    }

    return filtered;
  }, [allHistory, searchQuery, selectedEditor, selectedTimeframe]);

  // Pagination
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedHistory = filteredHistory.slice(startIndex, endIndex);
  const totalPages = Math.ceil(filteredHistory.length / itemsPerPage);

  const getChangeTypeColor = (field: string) => {
    const colors: Record<string, string> = {
      name: "bg-blue-100 text-blue-800",
      category: "bg-green-100 text-green-800",
      stage: "bg-purple-100 text-purple-800",
      manager: "bg-orange-100 text-orange-800",
      developers: "bg-cyan-100 text-cyan-800",
      testers: "bg-pink-100 text-pink-800",
      techStack: "bg-indigo-100 text-indigo-800",
      remarks: "bg-gray-100 text-gray-800"
    };
    return colors[field] || "bg-gray-100 text-gray-800";
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Edit3 className="h-5 w-5 text-blue-600" />
            </div>
            Edit History
          </CardTitle>
          <p className="text-muted-foreground">
            Track all changes made to projects and identify who made them
          </p>
        </CardHeader>
      </Card>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Filter className="h-5 w-5" />
            Search & Filter
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Search</label>
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by editor, field, or changes..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Editor</label>
              <Select value={selectedEditor} onValueChange={setSelectedEditor}>
                <SelectTrigger>
                  <SelectValue placeholder="Select editor" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Editors</SelectItem>
                  {editors.map(editor => (
                    <SelectItem key={editor} value={editor}>
                      {editor}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Time Period</label>
              <Select value={selectedTimeframe} onValueChange={setSelectedTimeframe}>
                <SelectTrigger>
                  <SelectValue placeholder="Select timeframe" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Time</SelectItem>
                  <SelectItem value="today">Today</SelectItem>
                  <SelectItem value="week">Last 7 Days</SelectItem>
                  <SelectItem value="month">Last Month</SelectItem>
                  <SelectItem value="3months">Last 3 Months</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>


      {/* Edit History List */}
      <div className="space-y-4">
        {filteredHistory.length === 0 ? (
          <Card>
            <CardContent className="flex items-center justify-center py-16">
              <div className="text-center">
                <History className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">No Edit History Found</h3>
                <p className="text-muted-foreground">
                  No edits match your current search and filter criteria.
                </p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <>
            {paginatedHistory.map((history, index) => (
              <Card 
                key={history.id}
                className="hover:shadow-md transition-shadow"
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <CardTitle className="text-lg flex items-center gap-2">
                        <div className="p-1 bg-blue-100 rounded">
                          <Edit3 className="h-4 w-4 text-blue-600" />
                        </div>
                        Project Edit #{startIndex + index + 1}
                      </CardTitle>
                      <CardDescription className="flex items-center gap-4">
                        <span className="flex items-center gap-1">
                          <Clock className="h-4 w-4" />
                          {history.timestamp.toLocaleString()}
                        </span>
                        <span className="flex items-center gap-1">
                          <User className="h-4 w-4" />
                          Edited by {history.editedBy}
                        </span>
                      </CardDescription>
                    </div>
                    <Badge variant="secondary">
                      {history.changes.length} change{history.changes.length !== 1 ? 's' : ''}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {history.changes.map((change, changeIndex) => (
                      <div 
                        key={changeIndex} 
                        className="flex items-start gap-3 p-3 rounded-lg border bg-muted/30"
                      >
                        <Badge 
                          variant="outline" 
                          className={`font-mono text-xs ${getChangeTypeColor(change.field)}`}
                        >
                          {change.field}
                        </Badge>
                        <div className="flex-1 text-sm space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-muted-foreground">From:</span>
                            <span className="line-through text-red-600 bg-red-50 px-2 py-1 rounded">
                              {formatValueForDisplay(change.oldValue)}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-muted-foreground">To:</span>
                            <span className="font-medium text-green-600 bg-green-50 px-2 py-1 rounded">
                              {formatValueForDisplay(change.newValue)}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}

            {/* Pagination */}
            {totalPages > 1 && (
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-muted-foreground">
                      Showing {startIndex + 1}-{Math.min(endIndex, filteredHistory.length)} of {filteredHistory.length} edits
                    </p>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                        disabled={currentPage === 1}
                      >
                        Previous
                      </Button>
                      <span className="text-sm">
                        Page {currentPage} of {totalPages}
                      </span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                        disabled={currentPage === totalPages}
                      >
                        Next
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </>
        )}
      </div>
    </div>
  );
};
import React, { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Tags,
  Plus,
  Edit,
  Trash2,
  Eye,
  EyeOff
} from "lucide-react";
import { ProjectTag, SYSTEM_TAGS } from "@/types/tag";
import { useToast } from "@/hooks/use-toast";
import { addTag, deleteTag, getAllTags, updateTag } from "@/utils/firebaseUtils";

interface TagManagementProps {
  tags: ProjectTag[];
  onTagsUpdate: (tags: ProjectTag[]) => void;
  currentUserRole?: string;
}

export const TagManagement: React.FC<TagManagementProps> = ({
  tags,
  onTagsUpdate,
  currentUserRole = "admin"
}) => {
  const { toast } = useToast();
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [editingTag, setEditingTag] = useState<ProjectTag | null>(null);
  const [newTag, setNewTag] = useState<Partial<ProjectTag>>({
    name: "",
    color: "#3B82F6",
    type: "custom",
    isActive: true
  });

  const isAdmin = currentUserRole === "admin";

  const predefinedColors = [
    "#3B82F6", "#10B981", "#F59E0B", "#8B5CF6",
    "#EF4444", "#EC4899", "#6B7280", "#06B6D4",
    "#84CC16", "#F97316", "#8B5A2B", "#1F2937"
  ];

  useEffect(() => {
    getTags();
  }, []);

  const getTags = async () => {
    const tags = await getAllTags();
    onTagsUpdate(tags);
  }

  const handleAddTag = async () => {
    if (!newTag.name) {
      toast({
        title: "Validation Error",
        description: "Tag name is required",
        variant: "destructive",
      });
      return;
    }

    const tag: Omit<ProjectTag, 'id'> = {
      name: newTag.name!,
      color: newTag.color!,
      type: newTag.type as ProjectTag['type'],
      isActive: newTag.isActive!,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const newTagId = await addTag(tag);

    onTagsUpdate([...tags, { ...tag, id: newTagId }]);
    setNewTag({
      name: "",
      color: "#3B82F6",
      type: "custom",
      isActive: true
    });
    setShowAddDialog(false);

    toast({
      title: "Tag Added",
      description: `Successfully added tag "${tag.name}"`,
    });
  };

  const handleEditTag = (tag: ProjectTag) => {
    setEditingTag(tag);
    setNewTag({
      name: tag.name,
      color: tag.color,
      type: tag.type,
      isActive: tag.isActive
    });
  };

  const handleUpdateTag = async () => {
    if (!editingTag || !newTag.name) {
      toast({
        title: "Validation Error",
        description: "Tag name is required",
        variant: "destructive",
      });
      return;
    }

    const updatedTag: ProjectTag = {
      ...editingTag,
      name: newTag.name!,
      color: newTag.color!,
      type: newTag.type as ProjectTag['type'],
      isActive: newTag.isActive!,
      updatedAt: new Date()
    };

    await updateTag(updatedTag);

    const updatedTags = tags.map(tag =>
      tag.id === editingTag.id ? updatedTag : tag
    );

    onTagsUpdate(updatedTags);
    setEditingTag(null);
    setNewTag({
      name: "",
      color: "#3B82F6",
      type: "custom",
      isActive: true
    });

    toast({
      title: "Tag Updated",
      description: `Successfully updated tag "${updatedTag.name}"`,
    });
  };

  const handleDeleteTag = async (tagId: string) => {
    const tag = tags.find(t => t.id === tagId);
    const updatedTags = tags.filter(t => t.id !== tagId);
    await deleteTag(tagId);
    onTagsUpdate(updatedTags);

    toast({
      title: "Tag Deleted",
      description: `Successfully deleted tag "${tag?.name}"`,
      variant: "destructive",
    });
  };

  const handleToggleActive = async (tagId: string) => {
    const tagToUpdate: ProjectTag = tags.find(tag => tag.id === tagId)!;

    await updateTag({...tagToUpdate, isActive: !tagToUpdate.isActive, updatedAt: new Date() });

    const updatedTags = tags.map(tag =>
      tag.id === tagId ? { ...tag, isActive: !tag.isActive, updatedAt: new Date() } : tag
    );
    onTagsUpdate(updatedTags);
  };

  const initializeSystemTags = () => {
    const systemTags: ProjectTag[] = SYSTEM_TAGS.map((tag, index) => ({
      ...tag,
      id: `system-${index}`,
      createdAt: new Date(),
      updatedAt: new Date()
    }));

    onTagsUpdate([...tags, ...systemTags]);
    toast({
      title: "System Tags Initialized",
      description: `Added ${systemTags.length} system tags`,
    });
  };

  const categoryTags = tags.filter(tag => tag.type === "category");
  const stageTags = tags.filter(tag => tag.type === "stage");
  const priorityTags = tags.filter(tag => tag.type === "priority");
  const customTags = tags.filter(tag => tag.type === "custom");

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="bg-gradient-card">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Tags className="h-5 w-5" />
              Tag Management
            </CardTitle>
            <div className="flex gap-2">
              {isAdmin && (
                <>
                  {tags.length === 0 && (
                    <Button variant="outline" onClick={initializeSystemTags}>
                      Initialize System Tags
                    </Button>
                  )}
                  <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
                    <DialogTrigger asChild>
                      <Button variant="outline">
                        <Plus className="h-4 w-4 mr-2" />
                        Add Tag
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Add New Tag</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="tag-name">Tag Name</Label>
                          <Input
                            id="tag-name"
                            value={newTag.name || ""}
                            onChange={(e) => setNewTag(prev => ({ ...prev, name: e.target.value }))}
                          />
                        </div>
                        <div>
                          <Label htmlFor="tag-category">Category</Label>
                          <Select
                            value={newTag.type}
                            onValueChange={(value) => setNewTag(prev => ({ ...prev, type: value as ProjectTag['type'] }))}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="category">Category</SelectItem>
                              <SelectItem value="stage">Stage</SelectItem>
                              <SelectItem value="priority">Priority</SelectItem>
                              <SelectItem value="custom">Custom</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label>Color</Label>
                          <div className="flex flex-wrap gap-2 mt-2">
                            {predefinedColors.map((color) => (
                              <button
                                key={color}
                                className={`w-8 h-8 rounded-full border-2 ${newTag.color === color ? 'border-primary' : 'border-muted'
                                  }`}
                                style={{ backgroundColor: color }}
                                onClick={() => setNewTag(prev => ({ ...prev, color }))}
                              />
                            ))}
                          </div>
                        </div>
                        <div className="flex justify-end gap-2">
                          <Button variant="outline" onClick={() => setShowAddDialog(false)}>
                            Cancel
                          </Button>
                          <Button onClick={handleAddTag}>Add Tag</Button>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                </>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">{categoryTags.length}</div>
              <div className="text-sm text-muted-foreground">Category Tags</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-success">{stageTags.length}</div>
              <div className="text-sm text-muted-foreground">Stage Tags</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-warning">{priorityTags.length}</div>
              <div className="text-sm text-muted-foreground">Priority Tags</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-info">{customTags.length}</div>
              <div className="text-sm text-muted-foreground">Custom Tags</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tags Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Tags</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Color</TableHead>
                <TableHead>Status</TableHead>
                {isAdmin && <TableHead>Actions</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {tags.map((tag) => (
                <TableRow key={tag.id}>
                  <TableCell>
                    <Badge
                      style={{ backgroundColor: tag.color, color: 'white' }}
                      className="font-medium"
                    >
                      {tag.name}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{tag.type}</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div
                        className="w-4 h-4 rounded-full border"
                        style={{ backgroundColor: tag.color }}
                      />
                      <span className="text-sm font-mono">{tag.color}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={tag.isActive ? "default" : "secondary"}>
                      {tag.isActive ? (
                        <Eye className="h-3 w-3 mr-1" />
                      ) : (
                        <EyeOff className="h-3 w-3 mr-1" />
                      )}
                      {tag.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </TableCell>
                  {isAdmin && (
                    <TableCell>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEditTag(tag)}
                        >
                          <Edit className="h-3 w-3" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleToggleActive(tag.id)}
                        >
                          {tag.isActive ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDeleteTag(tag.id)}
                        >
                          <Trash2 className="h-3 w-3" />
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

      {/* Edit Tag Dialog */}
      {editingTag && (
        <Dialog open={!!editingTag} onOpenChange={() => setEditingTag(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Tag</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="edit-tag-name">Tag Name</Label>
                <Input
                  id="edit-tag-name"
                  value={newTag.name || ""}
                  onChange={(e) => setNewTag(prev => ({ ...prev, name: e.target.value }))}
                />
              </div>
              <div>
                <Label htmlFor="edit-tag-category">Category</Label>
                <Select
                  value={newTag.type}
                  onValueChange={(value) => setNewTag(prev => ({ ...prev, type: value as ProjectTag['type'] }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="category">Category</SelectItem>
                    <SelectItem value="stage">Stage</SelectItem>
                    <SelectItem value="priority">Priority</SelectItem>
                    <SelectItem value="custom">Custom</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Color</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {predefinedColors.map((color) => (
                    <button
                      key={color}
                      className={`w-8 h-8 rounded-full border-2 ${newTag.color === color ? 'border-primary' : 'border-muted'
                        }`}
                      style={{ backgroundColor: color }}
                      onClick={() => setNewTag(prev => ({ ...prev, color }))}
                    />
                  ))}
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setEditingTag(null)}>
                  Cancel
                </Button>
                <Button onClick={handleUpdateTag}>Update Tag</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};
'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Plus, Briefcase, Pencil, Trash2, Building2 } from 'lucide-react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  useDesignations,
  useCreateDesignation,
  useUpdateDesignation,
  useDeleteDesignation,
} from '@/hooks/use-designations';
import { useDepartments } from '@/hooks/use-departments';
import { useAuth } from '@/context/auth-context';

const designationSchema = z.object({
  name: z.string().min(1, 'Designation name is required'),
  description: z.string().optional(),
  departmentId: z.string().optional(),
});

type DesignationFormData = z.infer<typeof designationSchema>;

interface Designation {
  _id: string;
  name: string;
  description?: string;
  departmentId?: { _id: string; name: string };
  isActive: boolean;
}

export default function DesignationsPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN' || user?.role === 'HR';
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deptFilter, setDeptFilter] = useState('');

  const form = useForm<DesignationFormData>({
    resolver: zodResolver(designationSchema),
    defaultValues: { name: '', description: '', departmentId: '' },
  });

  const { data, isLoading } = useDesignations(deptFilter || undefined);
  const { data: deptData } = useDepartments();
  const departments = deptData?.departments ?? [];

  const createDesig = useCreateDesignation();
  const updateDesig = useUpdateDesignation();
  const deleteDesig = useDeleteDesignation();

  const designations = data?.designations ?? [];

  const handleSubmit = async (formData: DesignationFormData) => {
    try {
      if (editingId) {
        await updateDesig.mutateAsync({ id: editingId, ...formData });
        toast.success('Designation updated');
      } else {
        await createDesig.mutateAsync(formData);
        toast.success('Designation created');
      }
      setDialogOpen(false);
      form.reset();
      setEditingId(null);
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      toast.error(
        err.response?.data?.message || 'Failed to save designation'
      );
    }
  };

  const handleEdit = (desig: Designation) => {
    setEditingId(desig._id);
    form.reset({
      name: desig.name,
      description: desig.description || '',
      departmentId: desig.departmentId?._id || '',
    });
    setDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this designation?')) return;
    try {
      await deleteDesig.mutateAsync(id);
      toast.success('Designation deleted');
    } catch {
      toast.error('Failed to delete designation');
    }
  };

  const isSubmitting = createDesig.isPending || updateDesig.isPending;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Designations</h2>
          <p className="text-muted-foreground">
            Manage job titles and designations
          </p>
        </div>
        <div className="flex gap-2">
          <Select value={deptFilter} onValueChange={setDeptFilter}>
            <SelectTrigger className="w-[180px]">
              <Building2 className="mr-2 h-3.5 w-3.5" />
              <SelectValue placeholder="All Departments" />
            </SelectTrigger>
            <SelectContent>
              {departments.map((dept) => (
                <SelectItem key={dept._id} value={dept._id}>
                  {dept.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {deptFilter && (
            <Button
              variant="ghost"
              size="icon"
              className="h-9 w-9"
              onClick={() => setDeptFilter('')}
            >
              ×
            </Button>
          )}
          {isAdmin && (
            <Dialog
              open={dialogOpen}
              onOpenChange={(open) => {
                setDialogOpen(open);
                if (!open) {
                  setEditingId(null);
                  form.reset();
                }
              }}
            >
              <DialogTrigger asChild>
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Designation
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>
                    {editingId ? 'Edit Designation' : 'Add Designation'}
                  </DialogTitle>
                  <DialogDescription>
                    {editingId
                      ? 'Update designation information'
                      : 'Create a new job designation'}
                  </DialogDescription>
                </DialogHeader>
                <form
                  onSubmit={form.handleSubmit(handleSubmit)}
                  className="space-y-4"
                >
                  <div className="space-y-2">
                    <Label>
                      Name <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      placeholder="e.g. Senior Developer"
                      {...form.register('name')}
                    />
                    {form.formState.errors.name && (
                      <p className="text-xs text-destructive">
                        {form.formState.errors.name.message}
                      </p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label>Department</Label>
                    <Controller
                      name="departmentId"
                      control={form.control}
                      render={({ field }) => (
                        <Select
                          value={field.value}
                          onValueChange={field.onChange}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select department" />
                          </SelectTrigger>
                          <SelectContent>
                            {departments.map((dept) => (
                              <SelectItem key={dept._id} value={dept._id}>
                                {dept.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Description</Label>
                    <Textarea
                      placeholder="Designation description..."
                      rows={3}
                      {...form.register('description')}
                    />
                  </div>
                  <DialogFooter>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setDialogOpen(false)}
                    >
                      Cancel
                    </Button>
                    <Button type="submit" disabled={isSubmitting}>
                      {isSubmitting
                        ? 'Saving...'
                        : editingId
                        ? 'Update'
                        : 'Create'}
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          )}
        </div>
      </div>

      {/* Designation Grid */}
      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-5 w-32" />
                <Skeleton className="h-3 w-48" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-4 w-20" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : designations.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {designations.map((desig) => (
            <Card
              key={desig._id}
              className="group hover:shadow-md transition-shadow"
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-100 text-violet-600 dark:bg-violet-950/30 dark:text-violet-400">
                      <Briefcase className="h-5 w-5" />
                    </div>
                    <div>
                      <CardTitle className="text-base">{desig.name}</CardTitle>
                      {desig.description && (
                        <CardDescription className="text-xs mt-0.5 line-clamp-1">
                          {desig.description}
                        </CardDescription>
                      )}
                    </div>
                  </div>
                  {isAdmin && (
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() => handleEdit(desig)}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-destructive hover:text-destructive"
                        onClick={() => handleDelete(desig._id)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                {desig.departmentId ? (
                  <Badge
                    variant="secondary"
                    className="text-[11px] bg-blue-100 text-blue-700 dark:bg-blue-950/30 dark:text-blue-400"
                  >
                    <Building2 className="mr-1 h-3 w-3" />
                    {desig.departmentId.name}
                  </Badge>
                ) : (
                  <span className="text-xs text-muted-foreground">
                    No department
                  </span>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <Briefcase className="h-12 w-12 text-muted-foreground/40 mb-3" />
            <p className="text-sm font-medium text-muted-foreground">
              No designations yet
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Create job designations for your organization
            </p>
            {isAdmin && (
              <Button
                variant="outline"
                className="mt-4"
                onClick={() => setDialogOpen(true)}
              >
                <Plus className="mr-2 h-4 w-4" />
                Add Designation
              </Button>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

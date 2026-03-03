'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import {
  Plus,
  CalendarDays,
  CheckCircle2,
  XCircle,
  Filter,
  X,
} from 'lucide-react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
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
import { Checkbox } from '@/components/ui/checkbox';
import { useLeaves, useLeaveBalance, useApplyLeave, useUpdateLeaveStatus } from '@/hooks/use-leaves';
import { useAuth } from '@/context/auth-context';
import { applyLeaveSchema, type ApplyLeaveFormData } from '@/lib/validations/leave';

const statusColors: Record<string, string> = {
  PENDING: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  APPROVED: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
  REJECTED: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  CANCELLED: 'bg-zinc-100 text-zinc-600 dark:bg-zinc-900/30 dark:text-zinc-400',
};

const leaveTypeColors: Record<string, string> = {
  CASUAL: 'bg-blue-100 text-blue-700',
  SICK: 'bg-orange-100 text-orange-700',
  EARNED: 'bg-violet-100 text-violet-700',
  UNPAID: 'bg-zinc-100 text-zinc-700',
};

export default function LeavesPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN' || user?.role === 'HR';
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [dialogOpen, setDialogOpen] = useState(false);

  const leaveForm = useForm<ApplyLeaveFormData>({
    resolver: zodResolver(applyLeaveSchema),
    defaultValues: {
      leaveType: '',
      startDate: '',
      endDate: '',
      reason: '',
      isHalfDay: false,
    },
  });

  const { data: leavesData, isLoading } = useLeaves({
    page,
    limit: 10,
    status: statusFilter || undefined,
  });
  const { data: balanceData } = useLeaveBalance();
  const applyLeave = useApplyLeave();
  const updateLeaveStatus = useUpdateLeaveStatus();

  const leaves = leavesData?.leaves ?? [];
  const pagination = leavesData?.pagination ?? { total: 0, page: 1, totalPages: 1 };
  const balance = balanceData?.balance ?? null;

  const handleApply = async (formData: ApplyLeaveFormData) => {
    try {
      await applyLeave.mutateAsync(formData);
      toast.success('Leave request submitted');
      setDialogOpen(false);
      leaveForm.reset();
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      toast.error(err.response?.data?.message || 'Failed to submit leave request');
    }
  };

  const handleAction = async (id: string, status: 'APPROVED' | 'REJECTED') => {
    try {
      await updateLeaveStatus.mutateAsync({ id, status });
      toast.success(`Leave ${status.toLowerCase()}`);
    } catch {
      toast.error('Failed to update leave request');
    }
  };

  const leaveBalanceCards = balance
    ? [
        {
          type: 'Casual',
          total: balance.casual.total,
          used: balance.casual.used,
          remaining: balance.casual.total - balance.casual.used,
          color: 'text-blue-600',
          bg: 'bg-blue-50 dark:bg-blue-950/30',
        },
        {
          type: 'Sick',
          total: balance.sick.total,
          used: balance.sick.used,
          remaining: balance.sick.total - balance.sick.used,
          color: 'text-orange-600',
          bg: 'bg-orange-50 dark:bg-orange-950/30',
        },
        {
          type: 'Earned',
          total: balance.earned.total,
          used: balance.earned.used,
          remaining: balance.earned.total - balance.earned.used,
          color: 'text-violet-600',
          bg: 'bg-violet-50 dark:bg-violet-950/30',
        },
        {
          type: 'Unpaid',
          total: 0,
          used: balance.unpaid.used,
          remaining: 0,
          color: 'text-zinc-600',
          bg: 'bg-zinc-50 dark:bg-zinc-950/30',
        },
      ]
    : [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Leave Management</h2>
          <p className="text-muted-foreground">
            Manage leave requests and balances
          </p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Apply Leave
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Apply for Leave</DialogTitle>
              <DialogDescription>
                Submit a new leave request
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={leaveForm.handleSubmit(handleApply)} className="space-y-4">
              <div className="space-y-2">
                <Label>Leave Type <span className="text-destructive">*</span></Label>
                <Controller
                  name="leaveType"
                  control={leaveForm.control}
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="CASUAL">Casual Leave</SelectItem>
                        <SelectItem value="SICK">Sick Leave</SelectItem>
                        <SelectItem value="EARNED">Earned Leave</SelectItem>
                        <SelectItem value="UNPAID">Unpaid Leave</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
                {leaveForm.formState.errors.leaveType && (
                  <p className="text-xs text-destructive">{leaveForm.formState.errors.leaveType.message}</p>
                )}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Start Date <span className="text-destructive">*</span></Label>
                  <Input type="date" {...leaveForm.register('startDate')} />
                  {leaveForm.formState.errors.startDate && (
                    <p className="text-xs text-destructive">{leaveForm.formState.errors.startDate.message}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label>End Date <span className="text-destructive">*</span></Label>
                  <Input type="date" {...leaveForm.register('endDate')} />
                  {leaveForm.formState.errors.endDate && (
                    <p className="text-xs text-destructive">{leaveForm.formState.errors.endDate.message}</p>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Controller
                  name="isHalfDay"
                  control={leaveForm.control}
                  render={({ field }) => (
                    <Checkbox
                      id="halfDay"
                      checked={field.value}
                      onCheckedChange={(checked) => field.onChange(checked === true)}
                    />
                  )}
                />
                <Label htmlFor="halfDay" className="text-sm font-normal">
                  Half day leave
                </Label>
              </div>
              <div className="space-y-2">
                <Label>Reason <span className="text-destructive">*</span></Label>
                <Textarea
                  placeholder="Reason for leave..."
                  rows={3}
                  {...leaveForm.register('reason')}
                />
                {leaveForm.formState.errors.reason && (
                  <p className="text-xs text-destructive">{leaveForm.formState.errors.reason.message}</p>
                )}
              </div>
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={applyLeave.isPending}>
                  {applyLeave.isPending ? 'Submitting...' : 'Submit Request'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Leave Balance Cards */}
      {balance && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {leaveBalanceCards.map((card) => (
            <Card key={card.type}>
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-muted-foreground">
                    {card.type} Leave
                  </p>
                  <div className={`rounded-md px-2 py-1 text-xs font-medium ${card.bg} ${card.color}`}>
                    {card.type === 'Unpaid' ? card.used : card.remaining} left
                  </div>
                </div>
                {card.type !== 'Unpaid' ? (
                  <div className="mt-3">
                    <div className="flex justify-between text-xs text-muted-foreground mb-1.5">
                      <span>{card.used} used</span>
                      <span>{card.total} total</span>
                    </div>
                    <div className="h-2 rounded-full bg-muted overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          card.color.includes('blue')
                            ? 'bg-blue-500'
                            : card.color.includes('orange')
                            ? 'bg-orange-500'
                            : 'bg-violet-500'
                        }`}
                        style={{
                          width: `${card.total > 0 ? (card.used / card.total) * 100 : 0}%`,
                        }}
                      />
                    </div>
                  </div>
                ) : (
                  <p className="text-2xl font-bold mt-2">{card.used}</p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Filter + Table */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base">Leave Requests</CardTitle>
            <CardDescription>All leave applications</CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Select
              value={statusFilter}
              onValueChange={(v) => {
                setStatusFilter(v);
                setPage(1);
              }}
            >
              <SelectTrigger className="w-[140px]">
                <Filter className="mr-2 h-3.5 w-3.5" />
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="PENDING">Pending</SelectItem>
                <SelectItem value="APPROVED">Approved</SelectItem>
                <SelectItem value="REJECTED">Rejected</SelectItem>
              </SelectContent>
            </Select>
            {statusFilter && (
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => setStatusFilter('')}
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Employee</TableHead>
                <TableHead>Type</TableHead>
                <TableHead className="hidden md:table-cell">Dates</TableHead>
                <TableHead>Days</TableHead>
                <TableHead className="hidden lg:table-cell">Reason</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-24">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <TableRow key={i}>
                    {Array.from({ length: 7 }).map((_, j) => (
                      <TableCell key={j}>
                        <Skeleton className="h-4 w-20" />
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : leaves.length > 0 ? (
                leaves.map((leave) => (
                  <TableRow key={leave._id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary text-xs font-medium">
                          {leave.employeeId?.firstName?.[0]}
                          {leave.employeeId?.lastName?.[0]}
                        </div>
                        <div>
                          <p className="text-sm font-medium">
                            {leave.employeeId?.firstName}{' '}
                            {leave.employeeId?.lastName}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {leave.employeeId?.employeeCode}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="secondary"
                        className={`text-[11px] ${leaveTypeColors[leave.leaveType] || ''}`}
                      >
                        {leave.leaveType}
                      </Badge>
                    </TableCell>
                    <TableCell className="hidden md:table-cell text-sm">
                      {new Date(leave.startDate).toLocaleDateString()} -{' '}
                      {new Date(leave.endDate).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="text-sm">
                      {leave.totalDays}
                      {leave.isHalfDay ? ' (½)' : ''}
                    </TableCell>
                    <TableCell className="hidden lg:table-cell text-sm text-muted-foreground max-w-[200px] truncate">
                      {leave.reason}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="secondary"
                        className={`text-[11px] ${statusColors[leave.status] || ''}`}
                      >
                        {leave.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {leave.status === 'PENDING' && isAdmin && (
                        <div className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"
                            onClick={() => handleAction(leave._id, 'APPROVED')}
                            disabled={updateLeaveStatus.isPending}
                          >
                            <CheckCircle2 className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-red-600 hover:text-red-700 hover:bg-red-50"
                            onClick={() => handleAction(leave._id, 'REJECTED')}
                            disabled={updateLeaveStatus.isPending}
                          >
                            <XCircle className="h-4 w-4" />
                          </Button>
                        </div>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={7} className="h-32">
                    <div className="flex flex-col items-center justify-center text-center">
                      <CalendarDays className="h-10 w-10 text-muted-foreground/40 mb-2" />
                      <p className="text-sm text-muted-foreground">
                        No leave requests found
                      </p>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>

          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between border-t px-4 py-3">
              <p className="text-sm text-muted-foreground">
                Page {pagination.page} of {pagination.totalPages}
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => p - 1)}
                  disabled={pagination.page === 1}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => p + 1)}
                  disabled={pagination.page >= pagination.totalPages}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import {
  Clock,
  LogIn,
  LogOut,
  Timer,
  AlertTriangle,
  CheckCircle2,
  CalendarDays,
  Download,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useAttendance, useClockIn, useClockOut } from '@/hooks/use-attendance';
import { downloadCSV } from '@/lib/csv';

const statusConfig: Record<string, { color: string; icon: typeof CheckCircle2 }> = {
  PRESENT: { color: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400', icon: CheckCircle2 },
  LATE: { color: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400', icon: AlertTriangle },
  ABSENT: { color: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400', icon: AlertTriangle },
  HALF_DAY: { color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400', icon: Timer },
  ON_LEAVE: { color: 'bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400', icon: CalendarDays },
};

export default function AttendancePage() {
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split('T')[0]
  );
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const { data, isLoading } = useAttendance(selectedDate);
  const clockIn = useClockIn();
  const clockOut = useClockOut();

  const records = data?.attendance ?? [];

  const handleClockIn = async () => {
    try {
      await clockIn.mutateAsync();
      toast.success('Clocked in successfully!');
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      toast.error(err.response?.data?.message || 'Failed to clock in');
    }
  };

  const handleClockOut = async () => {
    try {
      await clockOut.mutateAsync();
      toast.success('Clocked out successfully!');
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      toast.error(err.response?.data?.message || 'Failed to clock out');
    }
  };

  const formatTime = (dateStr: string | null) => {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleExportCSV = () => {
    if (!records.length) return;
    downloadCSV(
      records,
      [
        { header: 'Employee', accessor: (r) => `${r.employeeId?.firstName} ${r.employeeId?.lastName}` },
        { header: 'Code', accessor: (r) => r.employeeId?.employeeCode || '' },
        { header: 'Clock In', accessor: (r) => r.clockIn ? new Date(r.clockIn).toLocaleTimeString() : '' },
        { header: 'Clock Out', accessor: (r) => r.clockOut ? new Date(r.clockOut).toLocaleTimeString() : '' },
        { header: 'Total Hours', accessor: (r) => r.totalHours > 0 ? r.totalHours.toFixed(1) : '0' },
        { header: 'Overtime', accessor: (r) => r.overtime > 0 ? r.overtime.toFixed(1) : '0' },
        { header: 'Status', accessor: (r) => r.status },
      ],
      `attendance-${selectedDate}`
    );
  };

  const presentCount = records.filter(
    (r) => r.status === 'PRESENT' || r.status === 'LATE'
  ).length;
  const lateCount = records.filter((r) => r.status === 'LATE').length;
  const avgHours =
    records.length > 0
      ? (records.reduce((sum, r) => sum + r.totalHours, 0) / records.length).toFixed(1)
      : '0';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Attendance</h2>
          <p className="text-muted-foreground">
            Track and manage employee attendance
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" onClick={handleExportCSV} disabled={!records.length}>
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
          <Button
            onClick={handleClockIn}
            disabled={clockIn.isPending}
            className="bg-emerald-600 hover:bg-emerald-700"
          >
            <LogIn className="mr-2 h-4 w-4" />
            {clockIn.isPending ? 'Clocking...' : 'Clock In'}
          </Button>
          <Button
            onClick={handleClockOut}
            disabled={clockOut.isPending}
            variant="outline"
          >
            <LogOut className="mr-2 h-4 w-4" />
            {clockOut.isPending ? 'Clocking...' : 'Clock Out'}
          </Button>
        </div>
      </div>

      {/* Current Time + Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="md:col-span-1">
          <CardContent className="p-6 flex flex-col items-center justify-center">
            <Clock className="h-8 w-8 text-primary mb-2" />
            <p className="text-3xl font-bold font-mono">
              {currentTime.toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
              })}
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              {currentTime.toLocaleDateString([], {
                weekday: 'long',
                month: 'short',
                day: 'numeric',
              })}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-muted-foreground">Present</p>
            <p className="text-3xl font-bold text-emerald-600">
              {presentCount}
            </p>
            <p className="text-xs text-muted-foreground mt-1">employees today</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-muted-foreground">Late Arrivals</p>
            <p className="text-3xl font-bold text-amber-600">{lateCount}</p>
            <p className="text-xs text-muted-foreground mt-1">after 9:15 AM</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-muted-foreground">Avg Hours</p>
            <p className="text-3xl font-bold">{avgHours}</p>
            <p className="text-xs text-muted-foreground mt-1">hours worked</p>
          </CardContent>
        </Card>
      </div>

      {/* Date Picker + Table */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base">Attendance Records</CardTitle>
            <CardDescription>
              View attendance for a specific date
            </CardDescription>
          </div>
          <Input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="w-auto"
          />
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Employee</TableHead>
                <TableHead>Clock In</TableHead>
                <TableHead>Clock Out</TableHead>
                <TableHead>Hours</TableHead>
                <TableHead>Overtime</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <TableRow key={i}>
                    {Array.from({ length: 6 }).map((_, j) => (
                      <TableCell key={j}>
                        <Skeleton className="h-4 w-20" />
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : records.length > 0 ? (
                records.map((record) => (
                  <TableRow key={record._id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary text-xs font-medium">
                          {record.employeeId?.firstName?.[0]}
                          {record.employeeId?.lastName?.[0]}
                        </div>
                        <div>
                          <p className="text-sm font-medium">
                            {record.employeeId?.firstName}{' '}
                            {record.employeeId?.lastName}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {record.employeeId?.employeeCode}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm font-mono">
                      {formatTime(record.clockIn)}
                    </TableCell>
                    <TableCell className="text-sm font-mono">
                      {formatTime(record.clockOut)}
                    </TableCell>
                    <TableCell className="text-sm">
                      {record.totalHours > 0
                        ? `${record.totalHours.toFixed(1)}h`
                        : '—'}
                    </TableCell>
                    <TableCell className="text-sm">
                      {record.overtime > 0
                        ? `${record.overtime.toFixed(1)}h`
                        : '—'}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="secondary"
                        className={`text-[11px] ${
                          statusConfig[record.status]?.color || ''
                        }`}
                      >
                        {record.status.replace('_', ' ')}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="h-32">
                    <div className="flex flex-col items-center justify-center text-center">
                      <Clock className="h-10 w-10 text-muted-foreground/40 mb-2" />
                      <p className="text-sm text-muted-foreground">
                        No attendance records for this date
                      </p>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

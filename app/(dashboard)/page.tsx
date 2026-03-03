'use client';

import {
  Users,
  UserCheck,
  CalendarClock,
  AlertCircle,
  Plus,
  TrendingUp,
  Clock,
  ArrowUpRight,
} from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useDashboardStats } from '@/hooks/use-dashboard';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart';
import { Bar, BarChart, XAxis, YAxis, Pie, PieChart, Cell } from 'recharts';
import Link from 'next/link';

const statusColors: Record<string, string> = {
  PENDING: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  APPROVED: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
  REJECTED: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  ACTIVE: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
};

const attendanceChartConfig: ChartConfig = {
  count: {
    label: 'Present',
    color: 'oklch(0.6 0.118 184.704)',
  },
};

const DEPT_COLORS = [
  'oklch(0.646 0.222 41.116)',
  'oklch(0.6 0.118 184.704)',
  'oklch(0.398 0.07 227.392)',
  'oklch(0.828 0.189 84.429)',
  'oklch(0.769 0.188 70.08)',
  'oklch(0.627 0.265 303.9)',
];

export default function DashboardPage() {
  const { data, isLoading } = useDashboardStats();

  const statCards = [
    {
      title: 'Total Employees',
      value: data?.stats.totalEmployees ?? 0,
      icon: Users,
      description: `${data?.stats.activeEmployees ?? 0} active`,
      color: 'text-blue-600',
      bg: 'bg-blue-50 dark:bg-blue-950/30',
    },
    {
      title: 'Present Today',
      value: data?.stats.presentToday ?? 0,
      icon: UserCheck,
      description: 'Checked in today',
      color: 'text-emerald-600',
      bg: 'bg-emerald-50 dark:bg-emerald-950/30',
    },
    {
      title: 'Pending Leaves',
      value: data?.stats.pendingLeaves ?? 0,
      icon: CalendarClock,
      description: 'Awaiting approval',
      color: 'text-amber-600',
      bg: 'bg-amber-50 dark:bg-amber-950/30',
    },
    {
      title: 'Departments',
      value: data?.stats.departmentCount ?? 0,
      icon: AlertCircle,
      description: 'Active departments',
      color: 'text-violet-600',
      bg: 'bg-violet-50 dark:bg-violet-950/30',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Quick Actions */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Welcome back!</h2>
          <p className="text-muted-foreground">
            Here&apos;s what&apos;s happening in your organization today.
          </p>
        </div>
        <div className="flex gap-2">
          <Button asChild>
            <Link href="/employees">
              <Plus className="mr-2 h-4 w-4" />
              Add Employee
            </Link>
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat) => (
          <Card key={stat.title} className="relative overflow-hidden">
            <CardContent className="p-6">
              {isLoading ? (
                <div className="space-y-3">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-8 w-16" />
                  <Skeleton className="h-3 w-20" />
                </div>
              ) : (
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-muted-foreground">
                      {stat.title}
                    </p>
                    <p className="text-3xl font-bold">{stat.value}</p>
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <TrendingUp className="h-3 w-3" />
                      {stat.description}
                    </p>
                  </div>
                  <div className={`rounded-lg p-2.5 ${stat.bg}`}>
                    <stat.icon className={`h-5 w-5 ${stat.color}`} />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts */}
      {!isLoading && data && (
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Weekly Attendance Chart */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-semibold">
                Weekly Attendance
              </CardTitle>
              <CardDescription>Employees present over the last 7 days</CardDescription>
            </CardHeader>
            <CardContent>
              {data.weeklyAttendance && data.weeklyAttendance.length > 0 ? (
                <ChartContainer config={attendanceChartConfig} className="h-[240px] w-full">
                  <BarChart
                    data={data.weeklyAttendance.map((d) => ({
                      day: new Date(d._id).toLocaleDateString(undefined, {
                        weekday: 'short',
                      }),
                      count: d.count,
                    }))}
                  >
                    <XAxis dataKey="day" tickLine={false} axisLine={false} />
                    <YAxis tickLine={false} axisLine={false} allowDecimals={false} />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar dataKey="count" fill="var(--color-count)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ChartContainer>
              ) : (
                <div className="flex items-center justify-center h-[240px] text-sm text-muted-foreground">
                  No attendance data this week
                </div>
              )}
            </CardContent>
          </Card>

          {/* Department Distribution Chart */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-semibold">
                Department Distribution
              </CardTitle>
              <CardDescription>Active employees by department</CardDescription>
            </CardHeader>
            <CardContent>
              {data.departmentStats && data.departmentStats.length > 0 ? (
                <ChartContainer
                  config={Object.fromEntries(
                    data.departmentStats.map((d, i) => [
                      `dept-${i}`,
                      { label: d._id || 'Unassigned', color: DEPT_COLORS[i % DEPT_COLORS.length] },
                    ])
                  )}
                  className="h-[240px] w-full"
                >
                  <PieChart>
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Pie
                      data={data.departmentStats.map((d, i) => ({
                        name: d._id || 'Unassigned',
                        value: d.count,
                        fill: DEPT_COLORS[i % DEPT_COLORS.length],
                      }))}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={90}
                      paddingAngle={2}
                    >
                      {data.departmentStats.map((_, i) => (
                        <Cell key={i} fill={DEPT_COLORS[i % DEPT_COLORS.length]} />
                      ))}
                    </Pie>
                  </PieChart>
                </ChartContainer>
              ) : (
                <div className="flex items-center justify-center h-[240px] text-sm text-muted-foreground">
                  No department data available
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Content Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Leave Requests */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle className="text-base font-semibold">
                Recent Leave Requests
              </CardTitle>
              <CardDescription>Latest leave applications</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/leaves" className="text-xs">
                View all
                <ArrowUpRight className="ml-1 h-3 w-3" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center gap-3">
                    <Skeleton className="h-10 w-10 rounded-full" />
                    <div className="space-y-1.5 flex-1">
                      <Skeleton className="h-4 w-32" />
                      <Skeleton className="h-3 w-24" />
                    </div>
                    <Skeleton className="h-5 w-16 rounded-full" />
                  </div>
                ))}
              </div>
            ) : data?.recentLeaves && data.recentLeaves.length > 0 ? (
              <div className="space-y-4">
                {data.recentLeaves.map((leave) => (
                  <div
                    key={leave._id}
                    className="flex items-center justify-between gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary text-sm font-medium shrink-0">
                        {leave.employeeId?.firstName?.[0]}
                        {leave.employeeId?.lastName?.[0]}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">
                          {leave.employeeId?.firstName}{' '}
                          {leave.employeeId?.lastName}
                        </p>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          {leave.leaveType} · {leave.totalDays} day
                          {leave.totalDays > 1 ? 's' : ''}
                        </div>
                      </div>
                    </div>
                    <Badge
                      variant="secondary"
                      className={`shrink-0 text-[11px] ${
                        statusColors[leave.status] || ''
                      }`}
                    >
                      {leave.status}
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <CalendarClock className="h-10 w-10 text-muted-foreground/40 mb-2" />
                <p className="text-sm text-muted-foreground">
                  No leave requests yet
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Employees */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle className="text-base font-semibold">
                Recent Employees
              </CardTitle>
              <CardDescription>Newly added team members</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/employees" className="text-xs">
                View all
                <ArrowUpRight className="ml-1 h-3 w-3" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center gap-3">
                    <Skeleton className="h-10 w-10 rounded-full" />
                    <div className="space-y-1.5 flex-1">
                      <Skeleton className="h-4 w-32" />
                      <Skeleton className="h-3 w-24" />
                    </div>
                    <Skeleton className="h-5 w-16 rounded-full" />
                  </div>
                ))}
              </div>
            ) : data?.recentEmployees && data.recentEmployees.length > 0 ? (
              <div className="space-y-4">
                {data.recentEmployees.map((emp) => (
                  <div
                    key={emp._id}
                    className="flex items-center justify-between gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary text-sm font-medium shrink-0">
                        {emp.firstName[0]}
                        {emp.lastName[0]}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">
                          {emp.firstName} {emp.lastName}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {emp.employeeCode} · Joined{' '}
                          {new Date(emp.joiningDate).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <Badge
                      variant="secondary"
                      className={`shrink-0 text-[11px] ${
                        statusColors[emp.status] || ''
                      }`}
                    >
                      {emp.status}
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <Users className="h-10 w-10 text-muted-foreground/40 mb-2" />
                <p className="text-sm text-muted-foreground">
                  No employees added yet
                </p>
                <Button variant="link" size="sm" asChild className="mt-1">
                  <Link href="/employees">Add your first employee</Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

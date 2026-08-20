import { useState, useEffect } from "react";
import { 
  Shield, 
  CheckCircle2, 
  AlertCircle, 
  Clock, 
  FileText, 
  Activity, 
  Users, 
  Settings,
  Bell,
  Search,
  ChevronRight,
  Plus,
  Filter
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";

type Role = "Admin" | "Compliance" | "Developer" | "HR";

interface DashboardData {
  readiness: {
    iso27001: number;
    soc2: number;
  };
  pendingTasks: {
    id: string;
    title: string;
    dueDate: string;
    role: Role;
  }[];
  evidenceLog: {
    id: string;
    control: string;
    status: "Pass" | "Fail";
    type: "Automated" | "Manual";
    date: string;
  }[];
}

export default function App() {
  const [currentRole, setCurrentRole] = useState<Role>("Admin");
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard/stats")
      .then(res => res.json())
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading || !data) {
    return (
      <div className="flex items-center justify-center h-screen bg-slate-50">
        <div className="flex flex-col items-center gap-4">
          <Activity className="w-8 h-8 animate-spin text-primary" />
          <p className="text-sm font-medium text-slate-500">Initializing GRC Platform...</p>
        </div>
      </div>
    );
  }

  const filteredTasks = data.pendingTasks.filter(task => 
    currentRole === "Admin" || currentRole === "Compliance" || task.role === currentRole
  );

  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col">
      {/* Top Navigation */}
      <header className="h-16 border-b bg-white flex items-center justify-between px-6 sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <div className="bg-primary p-2 rounded-lg">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-xl font-bold tracking-tight">GRC Automator</h1>
        </div>

        <div className="flex items-center gap-6">
          <div className="relative hidden md:block">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search controls, tasks..." 
              className="pl-10 pr-4 py-2 bg-slate-100 border-none rounded-full text-sm w-64 focus:ring-2 focus:ring-primary/20 transition-all"
            />
          </div>
          
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-lg">
              {(["Admin", "Compliance", "Developer", "HR"] as Role[]).map(role => (
                <button
                  key={role}
                  onClick={() => setCurrentRole(role)}
                  className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${
                    currentRole === role ? "bg-white shadow-sm text-primary" : "text-slate-500 hover:text-slate-900"
                  }`}
                >
                  {role}
                </button>
              ))}
            </div>
            <Separator orientation="vertical" className="h-6" />
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="w-5 h-5 text-slate-600" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
            </Button>
            <Avatar className="h-8 w-8 border">
              <AvatarImage src="https://github.com/shadcn.png" />
              <AvatarFallback>JD</AvatarFallback>
            </Avatar>
          </div>
        </div>
      </header>

      <main className="flex-1 p-6 max-w-7xl mx-auto w-full space-y-8">
        {/* Welcome Section */}
        <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
            <p className="text-slate-500">Welcome back. You are viewing as <span className="font-semibold text-primary">{currentRole}</span>.</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" className="gap-2">
              <Filter className="w-4 h-4" /> Filter
            </Button>
            <Button className="gap-2">
              <Plus className="w-4 h-4" /> New Evidence
            </Button>
          </div>
        </section>

        {/* Readiness Overview */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="border-none shadow-sm bg-white">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-slate-500">ISO 27001:2022 Readiness</CardTitle>
                <Badge variant="secondary" className="bg-blue-50 text-blue-700 hover:bg-blue-50">In Progress</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-end gap-4 mb-4">
                <span className="text-4xl font-bold">{data.readiness.iso27001}%</span>
                <span className="text-sm text-slate-400 mb-1">Target: 100% by Q3</span>
              </div>
              <Progress value={data.readiness.iso27001} className="h-2" />
              <div className="mt-4 flex justify-between text-xs text-slate-500">
                <span>74 Controls Implemented</span>
                <span>40 Controls Pending</span>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm bg-white">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-slate-500">SOC2 Type II Readiness</CardTitle>
                <Badge variant="secondary" className="bg-amber-50 text-amber-700 hover:bg-amber-50">Audit Prep</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-end gap-4 mb-4">
                <span className="text-4xl font-bold">{data.readiness.soc2}%</span>
                <span className="text-sm text-slate-400 mb-1">Target: 100% by Q2</span>
              </div>
              <Progress value={data.readiness.soc2} className="h-2" />
              <div className="mt-4 flex justify-between text-xs text-slate-500">
                <span>12 Controls Implemented</span>
                <span>18 Controls Pending</span>
              </div>
            </CardContent>
          </Card>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Pending Actions Widget */}
          <Card className="lg:col-span-1 border-none shadow-sm flex flex-col">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Pending Actions</CardTitle>
                <Badge className="bg-primary/10 text-primary hover:bg-primary/10">{filteredTasks.length}</Badge>
              </div>
              <CardDescription>Tasks requiring your attention</CardDescription>
            </CardHeader>
            <CardContent className="flex-1 p-0 overflow-hidden">
              <ScrollArea className="h-[400px] px-6 pb-6">
                <div className="space-y-4">
                  {filteredTasks.length > 0 ? filteredTasks.map(task => (
                    <div key={task.id} className="group p-4 rounded-xl border bg-white hover:border-primary/50 transition-all cursor-pointer">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <h4 className="font-semibold text-sm leading-tight group-hover:text-primary transition-colors">{task.title}</h4>
                        <Clock className="w-4 h-4 text-slate-400 shrink-0" />
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-slate-500">Due: {task.dueDate}</span>
                        <Badge variant="outline" className="text-[10px] uppercase tracking-wider h-5">{task.role}</Badge>
                      </div>
                    </div>
                  )) : (
                    <div className="flex flex-col items-center justify-center h-full text-slate-400 py-12">
                      <CheckCircle2 className="w-12 h-12 mb-2 opacity-20" />
                      <p className="text-sm">All caught up!</p>
                    </div>
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>

          {/* Control Evidence Log */}
          <Card className="lg:col-span-2 border-none shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-lg">Control Evidence Log</CardTitle>
                <CardDescription>Latest automated and manual checks</CardDescription>
              </div>
              <Button variant="ghost" size="sm" className="text-primary gap-1">
                View All <ChevronRight className="w-4 h-4" />
              </Button>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead>Control</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead className="text-right">Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.evidenceLog.map((log) => (
                    <TableRow key={log.id} className="group">
                      <TableCell className="font-medium">{log.control}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {log.status === "Pass" ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                          ) : (
                            <AlertCircle className="w-4 h-4 text-red-500" />
                          )}
                          <span className={log.status === "Pass" ? "text-emerald-700" : "text-red-700"}>
                            {log.status}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="font-normal">
                          {log.type}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right text-slate-500">{log.date}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>

        {/* Integrations Section (Quick Links) */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Active Integrations</h3>
            <Button variant="link" className="text-slate-500">Manage Integrations</Button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {["GCP", "Azure", "Jira", "Figma", "Zoho", "Site24x7"].map(service => (
              <div key={service} className="bg-white p-4 rounded-xl border flex flex-col items-center gap-2 hover:shadow-md transition-all cursor-pointer">
                <div className="w-10 h-10 bg-slate-50 rounded-full flex items-center justify-center">
                  <Activity className="w-5 h-5 text-slate-400" />
                </div>
                <span className="text-xs font-medium">{service}</span>
                <Badge variant="outline" className="text-[9px] bg-emerald-50 text-emerald-600 border-emerald-100">Connected</Badge>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="mt-auto border-t bg-white py-6">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-slate-400">
          <p>© 2026 GRC Automator. All rights reserved.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-slate-900">Privacy Policy</a>
            <a href="#" className="hover:text-slate-900">Terms of Service</a>
            <a href="#" className="hover:text-slate-900">Support</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

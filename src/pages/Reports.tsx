import { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { isAuthenticated } from "@/lib/auth";
import { loadGymData, getAgeGroup, type GymMember } from "@/lib/gymData";
import DashboardHeader from "@/components/DashboardHeader";
import { AlertTriangle, CheckCircle, Download } from "lucide-react";

const Reports = () => {
  const navigate = useNavigate();
  const [data, setData] = useState<GymMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"atrisk" | "performance" | "bmi">("atrisk");

  useEffect(() => {
    if (!isAuthenticated()) { navigate("/"); return; }
    loadGymData().then((d) => { setData(d); setLoading(false); });
  }, [navigate]);

  const reports = useMemo(() => {
    if (!data.length) return null;

    // At-Risk Members: low sessions and high calories might be unsustainable; low sessions = disengaged
    const atRisk = data.filter(m => m.sessionsPerWeek <= 2).map(m => ({
      ...m,
      riskLevel: m.sessionsPerWeek <= 1 ? "High" : "Medium",
      bmi: +(m.weight / ((m.height / 100) ** 2)).toFixed(1),
    })).sort((a, b) => a.sessionsPerWeek - b.sessionsPerWeek);

    // Performance by membership
    const perfByMembership: Record<string, { members: number; totalCal: number; totalSessions: number }> = {};
    data.forEach(m => {
      if (!perfByMembership[m.membershipType]) perfByMembership[m.membershipType] = { members: 0, totalCal: 0, totalSessions: 0 };
      perfByMembership[m.membershipType].members++;
      perfByMembership[m.membershipType].totalCal += m.caloriesBurned;
      perfByMembership[m.membershipType].totalSessions += m.sessionsPerWeek;
    });
    const perfData = Object.entries(perfByMembership).map(([type, v]) => ({
      type, members: v.members,
      avgCalories: Math.round(v.totalCal / v.members),
      avgSessions: +(v.totalSessions / v.members).toFixed(1),
      engagementScore: Math.round(((v.totalSessions / v.members) / 6) * 100),
    }));

    // BMI Health Report
    const bmiReport = data.map(m => ({
      ...m,
      bmi: +(m.weight / ((m.height / 100) ** 2)).toFixed(1),
      category: (() => {
        const bmi = m.weight / ((m.height / 100) ** 2);
        if (bmi < 18.5) return "Underweight";
        if (bmi < 25) return "Normal";
        if (bmi < 30) return "Overweight";
        return "Obese";
      })(),
    })).sort((a, b) => b.bmi - a.bmi);

    return { atRisk, perfData, bmiReport };
  }, [data]);

  if (loading || !reports) return <div className="flex-1 flex items-center justify-center"><div className="w-8 h-8 border-[3px] border-primary/30 border-t-primary rounded-full animate-spin" /></div>;

  const riskColor = (level: string) => level === "High" ? { bg: "hsl(0 72% 51% / 0.1)", text: "hsl(0 72% 51%)" } : { bg: "hsl(38 92% 50% / 0.1)", text: "hsl(38 92% 50%)" };
  const bmiCatColor = (cat: string) => cat === "Normal" ? { bg: "hsl(145 65% 42% / 0.1)", text: "hsl(145 65% 42%)" } : cat === "Underweight" ? { bg: "hsl(210 80% 55% / 0.1)", text: "hsl(210 80% 55%)" } : cat === "Overweight" ? { bg: "hsl(38 92% 50% / 0.1)", text: "hsl(38 92% 50%)" } : { bg: "hsl(0 72% 51% / 0.1)", text: "hsl(0 72% 51%)" };

  const tabs = [
    { key: "atrisk" as const, label: "At-Risk Members", count: reports.atRisk.length },
    { key: "performance" as const, label: "Membership Performance", count: reports.perfData.length },
    { key: "bmi" as const, label: "BMI Health Report", count: reports.bmiReport.length },
  ];

  return (
    <div className="flex-1 flex flex-col min-h-0">
      <DashboardHeader title="REPORTS" subtitle="FitZone analytical reports" />
      <main className="flex-1 overflow-y-auto p-6 space-y-6">
        {/* Tabs */}
        <div className="flex gap-2 border-b border-border pb-0">
          {tabs.map(tab => (
            <button key={tab.key} onClick={() => setActiveTab(tab.key)}
              className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === tab.key ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`}>
              {tab.label}
              <span className="ml-2 px-1.5 py-0.5 rounded text-xs bg-muted text-muted-foreground">{tab.count}</span>
            </button>
          ))}
        </div>

        {/* At-Risk Report */}
        {activeTab === "atrisk" && (
          <div className="space-y-4">
            <div className="chart-card flex items-center gap-3 border-l-4" style={{ borderLeftColor: "hsl(0 72% 51%)" }}>
              <AlertTriangle className="w-5 h-5 text-chart-red shrink-0" />
              <div>
                <p className="text-sm font-medium text-foreground">At-Risk Members Identified</p>
                <p className="text-xs text-muted-foreground">{reports.atRisk.length} members with ≤2 sessions/week. These members show signs of disengagement and may dropout.</p>
              </div>
            </div>
            <div className="chart-card overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Member</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Age</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Gender</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Membership</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Sessions/Wk</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Calories</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">BMI</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Risk Level</th>
                  </tr>
                </thead>
                <tbody>
                  {reports.atRisk.slice(0, 30).map((m, i) => {
                    const rc = riskColor(m.riskLevel);
                    return (
                      <tr key={i} className="border-b border-border/50 hover:bg-muted/40 transition-colors">
                        <td className="py-3 px-4 font-medium text-foreground">{m.name.replace("_", " ")}</td>
                        <td className="py-3 px-4 text-muted-foreground">{m.age}</td>
                        <td className="py-3 px-4 text-muted-foreground">{m.gender}</td>
                        <td className="py-3 px-4 text-muted-foreground">{m.membershipType}</td>
                        <td className="py-3 px-4 text-muted-foreground">{m.sessionsPerWeek}</td>
                        <td className="py-3 px-4 text-muted-foreground">{m.caloriesBurned}</td>
                        <td className="py-3 px-4 text-muted-foreground">{m.bmi}</td>
                        <td className="py-3 px-4"><span className="px-2 py-0.5 rounded-full text-xs font-semibold" style={{ background: rc.bg, color: rc.text }}>{m.riskLevel}</span></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Performance Report */}
        {activeTab === "performance" && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {reports.perfData.map((p, i) => (
                <div key={i} className="chart-card">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-3 h-3 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                    <h4 className="font-display text-2xl text-foreground">{p.type.toUpperCase()}</h4>
                  </div>
                  <div className="space-y-3">
                    <div className="flex justify-between"><span className="text-sm text-muted-foreground">Members</span><span className="text-sm font-semibold text-foreground">{p.members}</span></div>
                    <div className="flex justify-between"><span className="text-sm text-muted-foreground">Avg Calories</span><span className="text-sm font-semibold text-foreground">{p.avgCalories}</span></div>
                    <div className="flex justify-between"><span className="text-sm text-muted-foreground">Avg Sessions/Wk</span><span className="text-sm font-semibold text-foreground">{p.avgSessions}</span></div>
                    <div>
                      <div className="flex justify-between mb-1"><span className="text-sm text-muted-foreground">Engagement</span><span className="text-sm font-semibold" style={{ color: COLORS[i % COLORS.length] }}>{p.engagementScore}%</span></div>
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <div className="h-full rounded-full transition-all duration-700" style={{ width: `${p.engagementScore}%`, background: COLORS[i % COLORS.length] }} />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="chart-card">
              <h3 className="font-display text-2xl text-foreground mb-1">KEY FINDINGS</h3>
              <ul className="space-y-2 mt-4">
                <li className="flex gap-2 items-start text-sm text-muted-foreground"><CheckCircle className="w-4 h-4 text-chart-green shrink-0 mt-0.5" />Yearly members show the highest engagement and retention rates.</li>
                <li className="flex gap-2 items-start text-sm text-muted-foreground"><CheckCircle className="w-4 h-4 text-chart-green shrink-0 mt-0.5" />Monthly members have the most diverse workout preferences.</li>
                <li className="flex gap-2 items-start text-sm text-muted-foreground"><AlertTriangle className="w-4 h-4 text-chart-amber shrink-0 mt-0.5" />Quarterly members show moderate engagement — potential for upselling to yearly plans.</li>
              </ul>
            </div>
          </div>
        )}

        {/* BMI Report */}
        {activeTab === "bmi" && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {["Underweight", "Normal", "Overweight", "Obese"].map(cat => {
                const count = reports.bmiReport.filter(m => m.category === cat).length;
                const c = bmiCatColor(cat);
                return (
                  <div key={cat} className="stat-card text-center">
                    <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">{cat}</p>
                    <p className="font-display text-4xl" style={{ color: c.text }}>{count}</p>
                    <p className="text-xs text-muted-foreground mt-1">{((count / reports.bmiReport.length) * 100).toFixed(1)}%</p>
                  </div>
                );
              })}
            </div>
            <div className="chart-card overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Member</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Height</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Weight</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">BMI</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Category</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Workout</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Sessions</th>
                  </tr>
                </thead>
                <tbody>
                  {reports.bmiReport.slice(0, 25).map((m, i) => {
                    const c = bmiCatColor(m.category);
                    return (
                      <tr key={i} className="border-b border-border/50 hover:bg-muted/40 transition-colors">
                        <td className="py-3 px-4 font-medium text-foreground">{m.name.replace("_", " ")}</td>
                        <td className="py-3 px-4 text-muted-foreground">{m.height} cm</td>
                        <td className="py-3 px-4 text-muted-foreground">{m.weight} kg</td>
                        <td className="py-3 px-4 font-semibold" style={{ color: c.text }}>{m.bmi}</td>
                        <td className="py-3 px-4"><span className="px-2 py-0.5 rounded-full text-xs font-medium" style={{ background: c.bg, color: c.text }}>{m.category}</span></td>
                        <td className="py-3 px-4 text-muted-foreground">{m.workoutType}</td>
                        <td className="py-3 px-4 text-muted-foreground">{m.sessionsPerWeek}/wk</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Reports;

const COLORS = ["hsl(15,90%,55%)", "hsl(210,80%,55%)", "hsl(145,65%,42%)", "hsl(38,92%,50%)"];

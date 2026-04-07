import { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { isAuthenticated } from "@/lib/auth";
import { loadGymData, getAgeGroup, type GymMember } from "@/lib/gymData";
import DashboardHeader from "@/components/DashboardHeader";
import StatCard from "@/components/StatCard";
import { Users, Flame, Activity, TrendingUp, ArrowUpRight, ArrowDownRight } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, AreaChart, Area, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
} from "recharts";

const COLORS = ["hsl(15,90%,55%)", "hsl(210,80%,55%)", "hsl(145,65%,42%)", "hsl(38,92%,50%)", "hsl(0,72%,51%)"];

const CustomTooltipStyle = { borderRadius: 12, border: "none", boxShadow: "0 8px 30px rgba(0,0,0,0.12)", fontSize: 12 };

const Overview = () => {
  const navigate = useNavigate();
  const [data, setData] = useState<GymMember[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated()) { navigate("/"); return; }
    loadGymData().then((d) => { setData(d); setLoading(false); });
  }, [navigate]);

  const stats = useMemo(() => {
    if (!data.length) return null;
    const totalMembers = data.length;
    const avgCalories = Math.round(data.reduce((s, m) => s + m.caloriesBurned, 0) / totalMembers);
    const avgSessions = (data.reduce((s, m) => s + m.sessionsPerWeek, 0) / totalMembers).toFixed(1);
    const avgBMI = (data.reduce((s, m) => s + m.weight / ((m.height / 100) ** 2), 0) / totalMembers).toFixed(1);
    const maleCount = data.filter(m => m.gender === "Male").length;
    const femaleCount = data.filter(m => m.gender === "Female").length;
    const highCalMembers = data.filter(m => m.caloriesBurned > 600).length;

    const membershipData = Object.entries(
      data.reduce<Record<string, number>>((acc, m) => { acc[m.membershipType] = (acc[m.membershipType] || 0) + 1; return acc; }, {})
    ).map(([name, value]) => ({ name, value }));

    const workoutData = Object.entries(
      data.reduce<Record<string, number>>((acc, m) => { acc[m.workoutType] = (acc[m.workoutType] || 0) + 1; return acc; }, {})
    ).map(([name, value]) => ({ name, value }));

    const ageGroupData = Object.entries(
      data.reduce<Record<string, { count: number; calories: number }>>((acc, m) => {
        const group = getAgeGroup(m.age);
        if (!acc[group]) acc[group] = { count: 0, calories: 0 };
        acc[group].count++; acc[group].calories += m.caloriesBurned;
        return acc;
      }, {})
    ).map(([name, v]) => ({ name, members: v.count, avgCalories: Math.round(v.calories / v.count) })).sort((a, b) => a.name.localeCompare(b.name));

    const genderMembership = membershipData.map((m) => {
      const filtered = data.filter((d) => d.membershipType === m.name);
      return { name: m.name, Male: filtered.filter((d) => d.gender === "Male").length, Female: filtered.filter((d) => d.gender === "Female").length };
    });

    const sessionCalories = [1, 2, 3, 4, 5, 6].map((s) => {
      const filtered = data.filter((m) => m.sessionsPerWeek === s);
      return { sessions: `${s}/wk`, avgCalories: filtered.length ? Math.round(filtered.reduce((a, m) => a + m.caloriesBurned, 0) / filtered.length) : 0, members: filtered.length };
    });

    // Radar chart for workout types
    const workoutRadar = Object.entries(
      data.reduce<Record<string, { calories: number; sessions: number; count: number }>>((acc, m) => {
        if (!acc[m.workoutType]) acc[m.workoutType] = { calories: 0, sessions: 0, count: 0 };
        acc[m.workoutType].calories += m.caloriesBurned;
        acc[m.workoutType].sessions += m.sessionsPerWeek;
        acc[m.workoutType].count++;
        return acc;
      }, {})
    ).map(([name, v]) => ({ type: name, avgCalories: Math.round(v.calories / v.count), avgSessions: +(v.sessions / v.count).toFixed(1), members: v.count }));

    // Recent top performers
    const topPerformers = [...data].sort((a, b) => b.caloriesBurned - a.caloriesBurned).slice(0, 5);

    return { totalMembers, avgCalories, avgSessions, avgBMI, maleCount, femaleCount, highCalMembers, membershipData, workoutData, ageGroupData, genderMembership, sessionCalories, workoutRadar, topPerformers };
  }, [data]);

  if (loading || !stats) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="w-8 h-8 border-[3px] border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col min-h-0">
      <DashboardHeader title="OVERVIEW" subtitle="FitZone Fitness Club Dashboard" />
      <main className="flex-1 overflow-y-auto p-6 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard icon={Users} title="Total Members" value={stats.totalMembers} subtitle={`${stats.maleCount} Male · ${stats.femaleCount} Female`} color="orange" trend={`${stats.highCalMembers} high burners`} />
          <StatCard icon={Flame} title="Avg Calories Burned" value={stats.avgCalories} subtitle="Per session average" color="blue" trend="+12%" />
          <StatCard icon={Activity} title="Avg Sessions/Week" value={stats.avgSessions} subtitle="Member weekly average" color="green" trend="Consistent" />
          <StatCard icon={TrendingUp} title="Avg BMI" value={stats.avgBMI} subtitle="Across all members" color="amber" />
        </div>

        {/* Row 1 */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="chart-card lg:col-span-2">
            <h3 className="font-display text-2xl text-foreground mb-1">AGE GROUP ANALYSIS</h3>
            <p className="text-xs text-muted-foreground mb-4">Members & avg calories by age group</p>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={stats.ageGroupData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 15% 90%)" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis yAxisId="left" tick={{ fontSize: 12 }} />
                <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 12 }} />
                <Tooltip contentStyle={CustomTooltipStyle} />
                <Legend />
                <Bar yAxisId="left" dataKey="members" name="Members" fill={COLORS[0]} radius={[6, 6, 0, 0]} />
                <Bar yAxisId="right" dataKey="avgCalories" name="Avg Calories" fill={COLORS[1]} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="chart-card">
            <h3 className="font-display text-2xl text-foreground mb-1">MEMBERSHIP</h3>
            <p className="text-xs text-muted-foreground mb-4">Distribution by plan</p>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie data={stats.membershipData} cx="50%" cy="50%" outerRadius={90} innerRadius={50} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                  {stats.membershipData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={CustomTooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Row 2 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="chart-card">
            <h3 className="font-display text-2xl text-foreground mb-1">GENDER BY MEMBERSHIP</h3>
            <p className="text-xs text-muted-foreground mb-4">Male vs Female per plan</p>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={stats.genderMembership}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 15% 90%)" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip contentStyle={CustomTooltipStyle} />
                <Legend />
                <Bar dataKey="Male" fill={COLORS[1]} radius={[4, 4, 0, 0]} />
                <Bar dataKey="Female" fill={COLORS[0]} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="chart-card">
            <h3 className="font-display text-2xl text-foreground mb-1">WORKOUT RADAR</h3>
            <p className="text-xs text-muted-foreground mb-4">Performance by workout type</p>
            <ResponsiveContainer width="100%" height={280}>
              <RadarChart data={stats.workoutRadar}>
                <PolarGrid stroke="hsl(220 15% 88%)" />
                <PolarAngleAxis dataKey="type" tick={{ fontSize: 12 }} />
                <PolarRadiusAxis tick={{ fontSize: 10 }} />
                <Radar name="Avg Calories" dataKey="avgCalories" stroke={COLORS[0]} fill={COLORS[0]} fillOpacity={0.2} />
                <Radar name="Members" dataKey="members" stroke={COLORS[1]} fill={COLORS[1]} fillOpacity={0.2} />
                <Tooltip contentStyle={CustomTooltipStyle} />
                <Legend />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Row 3: Sessions trend + Top Performers */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="chart-card lg:col-span-2">
            <h3 className="font-display text-2xl text-foreground mb-1">SESSIONS VS CALORIES</h3>
            <p className="text-xs text-muted-foreground mb-4">How frequency impacts calorie burn</p>
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={stats.sessionCalories}>
                <defs>
                  <linearGradient id="gradCal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={COLORS[0]} stopOpacity={0.3} />
                    <stop offset="95%" stopColor={COLORS[0]} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 15% 90%)" />
                <XAxis dataKey="sessions" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip contentStyle={CustomTooltipStyle} />
                <Legend />
                <Area type="monotone" dataKey="avgCalories" name="Avg Calories" stroke={COLORS[0]} fill="url(#gradCal)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="chart-card">
            <h3 className="font-display text-2xl text-foreground mb-1">TOP PERFORMERS</h3>
            <p className="text-xs text-muted-foreground mb-4">Highest calorie burners</p>
            <div className="space-y-3">
              {stats.topPerformers.map((m, i) => (
                <div key={i} className="flex items-center gap-3 p-3 rounded-lg bg-muted/30 hover:bg-muted/60 transition-colors">
                  <div className="w-8 h-8 rounded-full gradient-brand flex items-center justify-center text-xs font-bold text-primary-foreground shrink-0">
                    #{i + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{m.name.replace("_", " ")}</p>
                    <p className="text-xs text-muted-foreground">{m.workoutType} · {m.sessionsPerWeek}x/wk</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-primary">{m.caloriesBurned}</p>
                    <p className="text-[10px] text-muted-foreground">cal</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <footer className="text-center py-6 text-xs text-muted-foreground border-t border-border">
          <p>FitZone Fitness Club — IBM Cognos Analytics Dashboard | Report by Arun Kumar M</p>
          <p className="mt-1">SRM Madurai College of Engineering and Technology | Case Study 9</p>
        </footer>
      </main>
    </div>
  );
};

export default Overview;

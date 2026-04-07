import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { isAuthenticated } from "@/lib/auth";
import { loadGymData, getAgeGroup, type GymMember } from "@/lib/gymData";
import DashboardHeader from "@/components/DashboardHeader";
import StatCard from "@/components/StatCard";
import { Users, Flame, Activity, TrendingUp } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, LineChart, Line, AreaChart, Area,
} from "recharts";

const COLORS = ["hsl(15,90%,55%)", "hsl(210,80%,55%)", "hsl(145,65%,42%)", "hsl(38,92%,50%)", "hsl(0,72%,51%)"];

const Dashboard = () => {
  const navigate = useNavigate();
  const [data, setData] = useState<GymMember[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated()) {
      navigate("/");
      return;
    }
    loadGymData().then((d) => {
      setData(d);
      setLoading(false);
    });
  }, [navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-8 h-8 border-3 border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  const totalMembers = data.length;
  const avgCalories = Math.round(data.reduce((s, m) => s + m.caloriesBurned, 0) / totalMembers);
  const avgSessions = (data.reduce((s, m) => s + m.sessionsPerWeek, 0) / totalMembers).toFixed(1);
  const avgBMI = (data.reduce((s, m) => s + m.weight / ((m.height / 100) ** 2), 0) / totalMembers).toFixed(1);

  // Membership distribution
  const membershipData = Object.entries(
    data.reduce<Record<string, number>>((acc, m) => {
      acc[m.membershipType] = (acc[m.membershipType] || 0) + 1;
      return acc;
    }, {})
  ).map(([name, value]) => ({ name, value }));

  // Workout type distribution
  const workoutData = Object.entries(
    data.reduce<Record<string, number>>((acc, m) => {
      acc[m.workoutType] = (acc[m.workoutType] || 0) + 1;
      return acc;
    }, {})
  ).map(([name, value]) => ({ name, value }));

  // Age group analysis
  const ageGroupData = Object.entries(
    data.reduce<Record<string, { count: number; calories: number }>>((acc, m) => {
      const group = getAgeGroup(m.age);
      if (!acc[group]) acc[group] = { count: 0, calories: 0 };
      acc[group].count++;
      acc[group].calories += m.caloriesBurned;
      return acc;
    }, {})
  )
    .map(([name, v]) => ({ name, members: v.count, avgCalories: Math.round(v.calories / v.count) }))
    .sort((a, b) => a.name.localeCompare(b.name));

  // Calories by workout type
  const caloriesByWorkout = Object.entries(
    data.reduce<Record<string, { total: number; count: number }>>((acc, m) => {
      if (!acc[m.workoutType]) acc[m.workoutType] = { total: 0, count: 0 };
      acc[m.workoutType].total += m.caloriesBurned;
      acc[m.workoutType].count++;
      return acc;
    }, {})
  ).map(([name, v]) => ({ name, avgCalories: Math.round(v.total / v.count) }));

  // Gender distribution per membership
  const genderMembership = membershipData.map((m) => {
    const filtered = data.filter((d) => d.membershipType === m.name);
    return {
      name: m.name,
      Male: filtered.filter((d) => d.gender === "Male").length,
      Female: filtered.filter((d) => d.gender === "Female").length,
    };
  });

  // Sessions vs Calories scatter-like data (grouped by session count)
  const sessionCalories = [1, 2, 3, 4, 5, 6].map((s) => {
    const filtered = data.filter((m) => m.sessionsPerWeek === s);
    return {
      sessions: `${s}/wk`,
      avgCalories: filtered.length ? Math.round(filtered.reduce((a, m) => a + m.caloriesBurned, 0) / filtered.length) : 0,
      members: filtered.length,
    };
  });

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader />

      <main className="p-6 max-w-[1400px] mx-auto space-y-6">
        {/* Stats Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard icon={Users} title="Total Members" value={totalMembers} subtitle="Active gym members" color="orange" />
          <StatCard icon={Flame} title="Avg Calories Burned" value={avgCalories} subtitle="Per session" color="blue" trend="+12%" />
          <StatCard icon={Activity} title="Avg Sessions/Week" value={avgSessions} subtitle="Member average" color="green" />
          <StatCard icon={TrendingUp} title="Avg BMI" value={avgBMI} subtitle="All members" color="amber" />
        </div>

        {/* Charts Row 1 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Membership Distribution */}
          <div className="chart-card">
            <h3 className="font-display text-2xl text-foreground mb-1">MEMBERSHIP DISTRIBUTION</h3>
            <p className="text-xs text-muted-foreground mb-4">Members by plan type</p>
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={membershipData} cx="50%" cy="50%" outerRadius={100} innerRadius={55} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                  {membershipData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: 8, border: "none", boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Workout Type */}
          <div className="chart-card">
            <h3 className="font-display text-2xl text-foreground mb-1">WORKOUT TYPE BREAKDOWN</h3>
            <p className="text-xs text-muted-foreground mb-4">Members by workout preference</p>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={workoutData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 15% 90%)" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip contentStyle={{ borderRadius: 8, border: "none", boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }} />
                <Bar dataKey="value" name="Members" radius={[6, 6, 0, 0]}>
                  {workoutData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Charts Row 2 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Age Group Analysis */}
          <div className="chart-card">
            <h3 className="font-display text-2xl text-foreground mb-1">AGE GROUP ANALYSIS</h3>
            <p className="text-xs text-muted-foreground mb-4">Members & avg calories by age group</p>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={ageGroupData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 15% 90%)" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis yAxisId="left" tick={{ fontSize: 12 }} />
                <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 12 }} />
                <Tooltip contentStyle={{ borderRadius: 8, border: "none", boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }} />
                <Legend />
                <Bar yAxisId="left" dataKey="members" name="Members" fill={COLORS[0]} radius={[4, 4, 0, 0]} />
                <Bar yAxisId="right" dataKey="avgCalories" name="Avg Calories" fill={COLORS[1]} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Gender by Membership */}
          <div className="chart-card">
            <h3 className="font-display text-2xl text-foreground mb-1">GENDER BY MEMBERSHIP</h3>
            <p className="text-xs text-muted-foreground mb-4">Male vs Female distribution per plan</p>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={genderMembership}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 15% 90%)" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip contentStyle={{ borderRadius: 8, border: "none", boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }} />
                <Legend />
                <Bar dataKey="Male" fill={COLORS[1]} radius={[4, 4, 0, 0]} />
                <Bar dataKey="Female" fill={COLORS[0]} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Charts Row 3 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Calories by Workout */}
          <div className="chart-card">
            <h3 className="font-display text-2xl text-foreground mb-1">CALORIES BY WORKOUT</h3>
            <p className="text-xs text-muted-foreground mb-4">Average calories burned per workout type</p>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={caloriesByWorkout} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 15% 90%)" />
                <XAxis type="number" tick={{ fontSize: 12 }} />
                <YAxis dataKey="name" type="category" tick={{ fontSize: 12 }} width={80} />
                <Tooltip contentStyle={{ borderRadius: 8, border: "none", boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }} />
                <Bar dataKey="avgCalories" name="Avg Calories" radius={[0, 6, 6, 0]}>
                  {caloriesByWorkout.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Sessions vs Calories */}
          <div className="chart-card">
            <h3 className="font-display text-2xl text-foreground mb-1">SESSIONS VS CALORIES</h3>
            <p className="text-xs text-muted-foreground mb-4">How frequency impacts calorie burn</p>
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={sessionCalories}>
                <defs>
                  <linearGradient id="colorCalories" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={COLORS[0]} stopOpacity={0.3} />
                    <stop offset="95%" stopColor={COLORS[0]} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 15% 90%)" />
                <XAxis dataKey="sessions" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip contentStyle={{ borderRadius: 8, border: "none", boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }} />
                <Area type="monotone" dataKey="avgCalories" name="Avg Calories" stroke={COLORS[0]} fill="url(#colorCalories)" strokeWidth={2} />
                <Line type="monotone" dataKey="members" name="Members" stroke={COLORS[1]} strokeWidth={2} dot={{ r: 4 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Members Table */}
        <div className="chart-card">
          <h3 className="font-display text-2xl text-foreground mb-1">MEMBER DIRECTORY</h3>
          <p className="text-xs text-muted-foreground mb-4">Top 20 members by calories burned</p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Name</th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Age</th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Gender</th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Membership</th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Workout</th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Sessions/Wk</th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Calories</th>
                </tr>
              </thead>
              <tbody>
                {[...data]
                  .sort((a, b) => b.caloriesBurned - a.caloriesBurned)
                  .slice(0, 20)
                  .map((m, i) => (
                    <tr key={i} className="border-b border-border/50 hover:bg-muted/50 transition-colors">
                      <td className="py-3 px-4 font-medium text-foreground">{m.name}</td>
                      <td className="py-3 px-4 text-muted-foreground">{m.age}</td>
                      <td className="py-3 px-4 text-muted-foreground">{m.gender}</td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded-full text-xs font-medium" style={{
                          background: m.membershipType === "Yearly" ? "hsl(145 65% 42% / 0.1)" : m.membershipType === "Monthly" ? "hsl(210 80% 55% / 0.1)" : "hsl(38 92% 50% / 0.1)",
                          color: m.membershipType === "Yearly" ? "hsl(145 65% 42%)" : m.membershipType === "Monthly" ? "hsl(210 80% 55%)" : "hsl(38 92% 50%)",
                        }}>
                          {m.membershipType}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-muted-foreground">{m.workoutType}</td>
                      <td className="py-3 px-4 text-muted-foreground">{m.sessionsPerWeek}</td>
                      <td className="py-3 px-4 font-semibold text-primary">{m.caloriesBurned}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>

        <footer className="text-center py-6 text-xs text-muted-foreground">
          <p>FitZone Fitness Club — IBM Cognos Analytics Dashboard | Report by Arun Kumar M</p>
          <p className="mt-1">SRM Madurai College of Engineering and Technology | Case Study 9</p>
        </footer>
      </main>
    </div>
  );
};

export default Dashboard;

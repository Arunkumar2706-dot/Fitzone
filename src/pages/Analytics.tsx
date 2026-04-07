import { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { isAuthenticated } from "@/lib/auth";
import { loadGymData, getAgeGroup, type GymMember } from "@/lib/gymData";
import DashboardHeader from "@/components/DashboardHeader";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  ScatterChart, Scatter, ZAxis, Cell, Legend, PieChart, Pie,
  RadialBarChart, RadialBar, ComposedChart, Line, Area,
} from "recharts";

const COLORS = ["hsl(15,90%,55%)", "hsl(210,80%,55%)", "hsl(145,65%,42%)", "hsl(38,92%,50%)", "hsl(0,72%,51%)"];
const CustomTooltipStyle = { borderRadius: 12, border: "none", boxShadow: "0 8px 30px rgba(0,0,0,0.12)", fontSize: 12 };

const Analytics = () => {
  const navigate = useNavigate();
  const [data, setData] = useState<GymMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedGender, setSelectedGender] = useState("All");
  const [selectedMembership, setSelectedMembership] = useState("All");

  useEffect(() => {
    if (!isAuthenticated()) { navigate("/"); return; }
    loadGymData().then((d) => { setData(d); setLoading(false); });
  }, [navigate]);

  const filtered = useMemo(() => {
    let result = data;
    if (selectedGender !== "All") result = result.filter(m => m.gender === selectedGender);
    if (selectedMembership !== "All") result = result.filter(m => m.membershipType === selectedMembership);
    return result;
  }, [data, selectedGender, selectedMembership]);

  const analytics = useMemo(() => {
    if (!filtered.length) return null;

    // BMI Distribution
    const bmiGroups = { "Underweight (<18.5)": 0, "Normal (18.5-25)": 0, "Overweight (25-30)": 0, "Obese (30+)": 0 };
    filtered.forEach(m => {
      const bmi = m.weight / ((m.height / 100) ** 2);
      if (bmi < 18.5) bmiGroups["Underweight (<18.5)"]++;
      else if (bmi < 25) bmiGroups["Normal (18.5-25)"]++;
      else if (bmi < 30) bmiGroups["Overweight (25-30)"]++;
      else bmiGroups["Obese (30+)"]++;
    });
    const bmiData = Object.entries(bmiGroups).map(([name, value]) => ({ name, value }));

    // Height vs Weight scatter
    const scatterData = filtered.map(m => ({ height: m.height, weight: m.weight, calories: m.caloriesBurned, name: m.name }));

    // Calories distribution (histogram-like)
    const calBuckets: Record<string, number> = {};
    filtered.forEach(m => {
      const bucket = `${Math.floor(m.caloriesBurned / 100) * 100}-${Math.floor(m.caloriesBurned / 100) * 100 + 99}`;
      calBuckets[bucket] = (calBuckets[bucket] || 0) + 1;
    });
    const caloriesHist = Object.entries(calBuckets).sort((a, b) => a[0].localeCompare(b[0])).map(([range, count]) => ({ range, count }));

    // Workout performance by gender
    const workoutGender: Record<string, { maleCalories: number; maleCount: number; femaleCalories: number; femaleCount: number }> = {};
    filtered.forEach(m => {
      if (!workoutGender[m.workoutType]) workoutGender[m.workoutType] = { maleCalories: 0, maleCount: 0, femaleCalories: 0, femaleCount: 0 };
      if (m.gender === "Male") { workoutGender[m.workoutType].maleCalories += m.caloriesBurned; workoutGender[m.workoutType].maleCount++; }
      else { workoutGender[m.workoutType].femaleCalories += m.caloriesBurned; workoutGender[m.workoutType].femaleCount++; }
    });
    const workoutGenderData = Object.entries(workoutGender).map(([type, v]) => ({
      type,
      "Male Avg": v.maleCount ? Math.round(v.maleCalories / v.maleCount) : 0,
      "Female Avg": v.femaleCount ? Math.round(v.femaleCalories / v.femaleCount) : 0,
    }));

    // Sessions by membership type
    const sessionsByType: Record<string, { total: number; count: number }> = {};
    filtered.forEach(m => {
      if (!sessionsByType[m.membershipType]) sessionsByType[m.membershipType] = { total: 0, count: 0 };
      sessionsByType[m.membershipType].total += m.sessionsPerWeek;
      sessionsByType[m.membershipType].count++;
    });
    const sessionsData = Object.entries(sessionsByType).map(([name, v], i) => ({
      name, value: +(v.total / v.count).toFixed(1), fill: COLORS[i % COLORS.length],
    }));

    // Age vs Calories trend
    const ageTrend: Record<number, { total: number; count: number }> = {};
    filtered.forEach(m => {
      const ageRound = Math.round(m.age / 5) * 5;
      if (!ageTrend[ageRound]) ageTrend[ageRound] = { total: 0, count: 0 };
      ageTrend[ageRound].total += m.caloriesBurned;
      ageTrend[ageRound].count++;
    });
    const ageTrendData = Object.entries(ageTrend).map(([age, v]) => ({ age: +age, avgCalories: Math.round(v.total / v.count), members: v.count })).sort((a, b) => a.age - b.age);

    return { bmiData, scatterData, caloriesHist, workoutGenderData, sessionsData, ageTrendData };
  }, [filtered]);

  if (loading || !analytics) return <div className="flex-1 flex items-center justify-center"><div className="w-8 h-8 border-[3px] border-primary/30 border-t-primary rounded-full animate-spin" /></div>;

  return (
    <div className="flex-1 flex flex-col min-h-0">
      <DashboardHeader title="ANALYTICS" subtitle="Deep dive into member data" />
      <main className="flex-1 overflow-y-auto p-6 space-y-6">
        {/* Filters */}
        <div className="chart-card flex flex-wrap gap-3 items-center">
          <span className="text-sm font-medium text-foreground">Filters:</span>
          <select value={selectedGender} onChange={e => setSelectedGender(e.target.value)} className="bg-muted border border-border rounded-lg px-3 py-2 text-sm outline-none">
            <option value="All">All Genders</option><option>Male</option><option>Female</option>
          </select>
          <select value={selectedMembership} onChange={e => setSelectedMembership(e.target.value)} className="bg-muted border border-border rounded-lg px-3 py-2 text-sm outline-none">
            <option value="All">All Plans</option><option>Monthly</option><option>Quarterly</option><option>Yearly</option>
          </select>
          <span className="ml-auto text-xs text-muted-foreground">{filtered.length} members selected</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* BMI Distribution */}
          <div className="chart-card">
            <h3 className="font-display text-2xl text-foreground mb-1">BMI DISTRIBUTION</h3>
            <p className="text-xs text-muted-foreground mb-4">Members by BMI category</p>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie data={analytics.bmiData} cx="50%" cy="50%" outerRadius={100} innerRadius={50} dataKey="value" label={({ name, percent }) => `${(percent * 100).toFixed(0)}%`} labelLine>
                  {analytics.bmiData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={CustomTooltipStyle} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Height vs Weight Scatter */}
          <div className="chart-card">
            <h3 className="font-display text-2xl text-foreground mb-1">HEIGHT VS WEIGHT</h3>
            <p className="text-xs text-muted-foreground mb-4">Body composition scatter plot</p>
            <ResponsiveContainer width="100%" height={300}>
              <ScatterChart>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 15% 90%)" />
                <XAxis dataKey="height" name="Height (cm)" tick={{ fontSize: 11 }} />
                <YAxis dataKey="weight" name="Weight (kg)" tick={{ fontSize: 11 }} />
                <ZAxis dataKey="calories" range={[30, 200]} name="Calories" />
                <Tooltip contentStyle={CustomTooltipStyle} />
                <Scatter name="Members" data={analytics.scatterData} fill={COLORS[0]} fillOpacity={0.6} />
              </ScatterChart>
            </ResponsiveContainer>
          </div>

          {/* Calories Histogram */}
          <div className="chart-card">
            <h3 className="font-display text-2xl text-foreground mb-1">CALORIE DISTRIBUTION</h3>
            <p className="text-xs text-muted-foreground mb-4">How many members burn similar calories</p>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={analytics.caloriesHist}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 15% 90%)" />
                <XAxis dataKey="range" tick={{ fontSize: 10, angle: -30 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip contentStyle={CustomTooltipStyle} />
                <Bar dataKey="count" name="Members" fill={COLORS[1]} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Workout Gender Comparison */}
          <div className="chart-card">
            <h3 className="font-display text-2xl text-foreground mb-1">WORKOUT BY GENDER</h3>
            <p className="text-xs text-muted-foreground mb-4">Avg calories comparison</p>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={analytics.workoutGenderData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 15% 90%)" />
                <XAxis dataKey="type" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip contentStyle={CustomTooltipStyle} />
                <Legend />
                <Bar dataKey="Male Avg" fill={COLORS[1]} radius={[4, 4, 0, 0]} />
                <Bar dataKey="Female Avg" fill={COLORS[0]} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Age vs Calories Trend */}
          <div className="chart-card lg:col-span-2">
            <h3 className="font-display text-2xl text-foreground mb-1">AGE VS CALORIES TREND</h3>
            <p className="text-xs text-muted-foreground mb-4">How age correlates with calorie burn</p>
            <ResponsiveContainer width="100%" height={300}>
              <ComposedChart data={analytics.ageTrendData}>
                <defs>
                  <linearGradient id="gradAge" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={COLORS[2]} stopOpacity={0.3} />
                    <stop offset="95%" stopColor={COLORS[2]} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 15% 90%)" />
                <XAxis dataKey="age" tick={{ fontSize: 12 }} label={{ value: "Age", position: "insideBottom", offset: -5 }} />
                <YAxis yAxisId="left" tick={{ fontSize: 12 }} />
                <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 12 }} />
                <Tooltip contentStyle={CustomTooltipStyle} />
                <Legend />
                <Area yAxisId="left" type="monotone" dataKey="avgCalories" name="Avg Calories" fill="url(#gradAge)" stroke={COLORS[2]} strokeWidth={2} />
                <Bar yAxisId="right" dataKey="members" name="Members" fill={COLORS[3]} radius={[4, 4, 0, 0]} barSize={20} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Analytics;

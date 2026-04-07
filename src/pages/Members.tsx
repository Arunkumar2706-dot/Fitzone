import { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { isAuthenticated } from "@/lib/auth";
import { loadGymData, type GymMember } from "@/lib/gymData";
import DashboardHeader from "@/components/DashboardHeader";
import { Search, ChevronLeft, ChevronRight, ArrowUpDown, Download, Filter } from "lucide-react";

const ITEMS_PER_PAGE = 15;

const Members = () => {
  const navigate = useNavigate();
  const [data, setData] = useState<GymMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [sortKey, setSortKey] = useState<keyof GymMember>("name");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [filterGender, setFilterGender] = useState("All");
  const [filterMembership, setFilterMembership] = useState("All");
  const [filterWorkout, setFilterWorkout] = useState("All");

  useEffect(() => {
    if (!isAuthenticated()) { navigate("/"); return; }
    loadGymData().then((d) => { setData(d); setLoading(false); });
  }, [navigate]);

  const handleSort = (key: keyof GymMember) => {
    if (sortKey === key) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSortKey(key); setSortDir("asc"); }
    setPage(1);
  };

  const filtered = useMemo(() => {
    let result = [...data];
    if (search) result = result.filter(m => m.name.toLowerCase().includes(search.toLowerCase()));
    if (filterGender !== "All") result = result.filter(m => m.gender === filterGender);
    if (filterMembership !== "All") result = result.filter(m => m.membershipType === filterMembership);
    if (filterWorkout !== "All") result = result.filter(m => m.workoutType === filterWorkout);
    result.sort((a, b) => {
      const av = a[sortKey], bv = b[sortKey];
      const cmp = typeof av === "number" ? (av as number) - (bv as number) : String(av).localeCompare(String(bv));
      return sortDir === "asc" ? cmp : -cmp;
    });
    return result;
  }, [data, search, sortKey, sortDir, filterGender, filterMembership, filterWorkout]);

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paged = filtered.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);

  const exportCSV = () => {
    const headers = "Name,Age,Gender,Height,Weight,Membership,Workout,Sessions,Calories\n";
    const rows = filtered.map(m => `${m.name},${m.age},${m.gender},${m.height},${m.weight},${m.membershipType},${m.workoutType},${m.sessionsPerWeek},${m.caloriesBurned}`).join("\n");
    const blob = new Blob([headers + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "fitzone_members.csv"; a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) return <div className="flex-1 flex items-center justify-center"><div className="w-8 h-8 border-[3px] border-primary/30 border-t-primary rounded-full animate-spin" /></div>;

  const SortHeader = ({ label, field }: { label: string; field: keyof GymMember }) => (
    <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider cursor-pointer hover:text-foreground transition-colors select-none" onClick={() => handleSort(field)}>
      <span className="inline-flex items-center gap-1">{label} <ArrowUpDown className="w-3 h-3" /></span>
    </th>
  );

  const membershipColors: Record<string, { bg: string; text: string }> = {
    Yearly: { bg: "hsl(145 65% 42% / 0.1)", text: "hsl(145 65% 42%)" },
    Monthly: { bg: "hsl(210 80% 55% / 0.1)", text: "hsl(210 80% 55%)" },
    Quarterly: { bg: "hsl(38 92% 50% / 0.1)", text: "hsl(38 92% 50%)" },
  };

  return (
    <div className="flex-1 flex flex-col min-h-0">
      <DashboardHeader title="MEMBERS" subtitle={`${filtered.length} of ${data.length} members`} />
      <main className="flex-1 overflow-y-auto p-6 space-y-4">
        {/* Filters Bar */}
        <div className="chart-card flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search members..."
              className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-muted border border-border text-sm outline-none focus:ring-2 focus:ring-primary/30 transition-all"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-muted-foreground" />
            <select value={filterGender} onChange={e => { setFilterGender(e.target.value); setPage(1); }} className="bg-muted border border-border rounded-lg px-3 py-2 text-sm outline-none">
              <option value="All">All Genders</option><option>Male</option><option>Female</option>
            </select>
            <select value={filterMembership} onChange={e => { setFilterMembership(e.target.value); setPage(1); }} className="bg-muted border border-border rounded-lg px-3 py-2 text-sm outline-none">
              <option value="All">All Plans</option><option>Monthly</option><option>Quarterly</option><option>Yearly</option>
            </select>
            <select value={filterWorkout} onChange={e => { setFilterWorkout(e.target.value); setPage(1); }} className="bg-muted border border-border rounded-lg px-3 py-2 text-sm outline-none">
              <option value="All">All Workouts</option><option>Cardio</option><option>Strength</option><option>Mixed</option>
            </select>
          </div>
          <button onClick={exportCSV} className="gradient-brand px-4 py-2.5 rounded-lg text-sm font-medium text-primary-foreground flex items-center gap-2 hover:opacity-90 transition-opacity">
            <Download className="w-4 h-4" /> Export CSV
          </button>
        </div>

        {/* Table */}
        <div className="chart-card overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <SortHeader label="Name" field="name" />
                <SortHeader label="Age" field="age" />
                <SortHeader label="Gender" field="gender" />
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Height (cm)</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Weight (kg)</th>
                <SortHeader label="Membership" field="membershipType" />
                <SortHeader label="Workout" field="workoutType" />
                <SortHeader label="Sessions/Wk" field="sessionsPerWeek" />
                <SortHeader label="Calories" field="caloriesBurned" />
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">BMI</th>
              </tr>
            </thead>
            <tbody>
              {paged.map((m, i) => {
                const bmi = (m.weight / ((m.height / 100) ** 2)).toFixed(1);
                const bmiNum = +bmi;
                const bmiColor = bmiNum < 18.5 ? "hsl(210 80% 55%)" : bmiNum < 25 ? "hsl(145 65% 42%)" : bmiNum < 30 ? "hsl(38 92% 50%)" : "hsl(0 72% 51%)";
                const mc = membershipColors[m.membershipType] || { bg: "hsl(220 15% 92%)", text: "hsl(220 15% 40%)" };
                return (
                  <tr key={i} className="border-b border-border/50 hover:bg-muted/40 transition-colors">
                    <td className="py-3 px-4 font-medium text-foreground">{m.name.replace("_", " ")}</td>
                    <td className="py-3 px-4 text-muted-foreground">{m.age}</td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded text-xs font-medium" style={{ background: m.gender === "Male" ? "hsl(210 80% 55% / 0.1)" : "hsl(330 70% 55% / 0.1)", color: m.gender === "Male" ? "hsl(210 80% 55%)" : "hsl(330 70% 55%)" }}>
                        {m.gender}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-muted-foreground">{m.height}</td>
                    <td className="py-3 px-4 text-muted-foreground">{m.weight}</td>
                    <td className="py-3 px-4"><span className="px-2 py-0.5 rounded-full text-xs font-medium" style={{ background: mc.bg, color: mc.text }}>{m.membershipType}</span></td>
                    <td className="py-3 px-4 text-muted-foreground">{m.workoutType}</td>
                    <td className="py-3 px-4 text-muted-foreground">{m.sessionsPerWeek}</td>
                    <td className="py-3 px-4 font-semibold text-primary">{m.caloriesBurned}</td>
                    <td className="py-3 px-4 font-medium" style={{ color: bmiColor }}>{bmi}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">Showing {(page - 1) * ITEMS_PER_PAGE + 1}–{Math.min(page * ITEMS_PER_PAGE, filtered.length)} of {filtered.length}</p>
          <div className="flex items-center gap-1">
            <button disabled={page <= 1} onClick={() => setPage(p => p - 1)} className="p-2 rounded-lg hover:bg-muted disabled:opacity-30 transition-colors"><ChevronLeft className="w-4 h-4" /></button>
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              const p = page <= 3 ? i + 1 : page >= totalPages - 2 ? totalPages - 4 + i : page - 2 + i;
              if (p < 1 || p > totalPages) return null;
              return <button key={p} onClick={() => setPage(p)} className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${p === page ? "gradient-brand text-primary-foreground" : "hover:bg-muted text-muted-foreground"}`}>{p}</button>;
            })}
            <button disabled={page >= totalPages} onClick={() => setPage(p => p + 1)} className="p-2 rounded-lg hover:bg-muted disabled:opacity-30 transition-colors"><ChevronRight className="w-4 h-4" /></button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Members;

import { Dumbbell, LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { logout } from "@/lib/auth";

const DashboardHeader = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="border-b border-border bg-card px-6 py-4 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="gradient-brand w-9 h-9 rounded-lg flex items-center justify-center">
          <Dumbbell className="w-4 h-4 text-primary-foreground" />
        </div>
        <div>
          <h1 className="font-display text-2xl text-primary leading-none">FITZONE</h1>
          <p className="text-[10px] tracking-[0.25em] text-muted-foreground uppercase">Analytics Dashboard</p>
        </div>
      </div>
      <button
        onClick={handleLogout}
        className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors px-3 py-2 rounded-lg hover:bg-muted"
      >
        <LogOut className="w-4 h-4" />
        Logout
      </button>
    </header>
  );
};

export default DashboardHeader;

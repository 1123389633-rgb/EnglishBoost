import {
  BookOpen,
  Brain,
  ClipboardList,
  Home,
  Mic,
  UserRound,
} from "lucide-react";

const navItems = [
  { id: "dashboard", label: "首页", icon: Home },
  { id: "vocabulary", label: "单词", icon: BookOpen },
  { id: "quiz", label: "测验", icon: Brain },
  { id: "speaking", label: "口语", icon: Mic },
  { id: "mistakes", label: "错题", icon: ClipboardList },
  { id: "profile", label: "我的", icon: UserRound },
];

export default function BottomNav({ activePage, onChange, mistakeCount = 0 }) {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200/80 bg-white/95 px-2 pb-2 pt-2 shadow-[0_-12px_30px_rgba(15,35,65,0.08)] backdrop-blur">
      <div className="mx-auto grid max-w-3xl grid-cols-6 gap-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          const showBadge = item.id === "mistakes" && mistakeCount > 0;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChange(item.id)}
              className={`relative flex min-h-14 flex-col items-center justify-center gap-1 rounded-lg text-[11px] font-bold transition sm:text-xs ${
                isActive
                  ? "bg-ink text-white shadow-lift"
                  : "text-slate-500 hover:bg-slate-100 hover:text-ink"
              }`}
              title={item.label}
            >
              <Icon size={20} strokeWidth={2.4} />
              <span>{item.label}</span>
              {showBadge && (
                <span className="absolute right-2 top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-coral px-1 text-[10px] font-black text-white">
                  {mistakeCount}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}

import { useEffect, useMemo, useState } from "react";
import BottomNav from "./components/BottomNav.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Mistakes from "./pages/Mistakes.jsx";
import Profile from "./pages/Profile.jsx";
import Quiz from "./pages/Quiz.jsx";
import Speaking from "./pages/Speaking.jsx";
import Vocabulary from "./pages/Vocabulary.jsx";
import { levelFromXp, loadStudyData, saveStudyData } from "./utils/storage.js";

const pages = {
  dashboard: Dashboard,
  vocabulary: Vocabulary,
  quiz: Quiz,
  speaking: Speaking,
  mistakes: Mistakes,
  profile: Profile,
};

export default function App() {
  const [activePage, setActivePage] = useState("dashboard");
  const [studyData, setStudyData] = useState(() => loadStudyData());

  useEffect(() => {
    saveStudyData(studyData);
  }, [studyData]);

  const CurrentPage = pages[activePage] || Dashboard;
  const level = useMemo(() => levelFromXp(studyData.xp), [studyData.xp]);

  return (
    <div className="min-h-screen">
      <main className="app-shell">
        <header className="mb-5 flex items-center justify-between gap-3">
          <div>
            <p className="muted-label">Daily English Coach</p>
            <h1 className="mt-1 text-2xl font-black text-ink">EnglishBoost</h1>
          </div>
          <div className="rounded-lg bg-white px-4 py-3 text-right shadow-soft">
            <p className="text-xs font-bold text-slate-400">当前等级</p>
            <p className="text-sm font-black text-ink">{level}</p>
          </div>
        </header>

        <CurrentPage
          data={studyData}
          level={level}
          setData={setStudyData}
          onNavigate={setActivePage}
        />
      </main>

      <BottomNav
        activePage={activePage}
        onChange={setActivePage}
        mistakeCount={studyData.mistakes.length}
      />
    </div>
  );
}

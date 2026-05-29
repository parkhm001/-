import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Calendar, 
  Film, 
  TrendingUp, 
  Users, 
  Award, 
  RefreshCw, 
  ChevronRight, 
  Search,
  SlidersHorizontal,
  Flame,
  Info
} from "lucide-react";
import { BoxOfficeItem } from "./types";
import StatisticOverview from "./components/StatisticOverview";
import MovieDetailModal from "./components/MovieDetailModal";

// Helper to get yesterday's date string (YYYY-MM-DD)
const getYesterdayDateString = () => {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export default function App() {
  const yesterdayStr = getYesterdayDateString();
  const [selectedDate, setSelectedDate] = useState<string>(yesterdayStr);
  const [boxOfficeList, setBoxOfficeList] = useState<BoxOfficeItem[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  
  // Search state to filter list on the client side
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Detail Modal States
  const [selectedMovieCd, setSelectedMovieCd] = useState<string | null>(null);
  const [selectedMovieNm, setSelectedMovieNm] = useState<string>("");

  // Handler for fetching Box Office from our proxy server
  const fetchBoxOffice = async (dateStr: string) => {
    // Remove hyphens for KOBIS API format (YYYYMMDD)
    const apiDate = dateStr.replace(/-/g, "");
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/boxoffice?date=${apiDate}`);
      if (!response.ok) {
        throw new Error("KOBIS 시스템으로부터 박스오피스 데이터를 가져오지 못했습니다.");
      }
      const data = await response.json();
      const list = data.boxOfficeResult?.dailyBoxOfficeList || [];
      setBoxOfficeList(list);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "서버 혹은 네트워크 통신 도중 에러가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  };

  // Fetch immediately when state changes
  useEffect(() => {
    fetchBoxOffice(selectedDate);
  }, [selectedDate]);

  // Set date based on quick presets
  const handlePresetDate = (daysAgo: number) => {
    const d = new Date();
    d.setDate(d.getDate() - daysAgo);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    setSelectedDate(`${year}-${month}-${day}`);
    setSearchQuery(""); // Clear search filter on date change
  };

  // Filter list on search query
  const filteredList = boxOfficeList.filter((item) =>
    item.movieNm.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Maximum audience count in current list for rendering comparative audience indicator bars
  const maxAudi = Math.max(...boxOfficeList.map((i) => parseInt(i.audiCnt || "0", 10)), 1);

  const formatNum = (numStr: string) => {
    return new Intl.NumberFormat("ko-KR").format(parseInt(numStr || "0", 10));
  };

  const getRankStyle = (rank: string) => {
    switch (rank) {
      case "1":
        return {
          bg: "bg-amber-500/10 text-amber-500 border-amber-500/25",
          badge: "bg-amber-500 text-slate-950 font-bold",
          border: "border-amber-500/30",
        };
      case "2":
        return {
          bg: "bg-slate-400/10 text-slate-300 border-slate-400/20",
          badge: "bg-slate-300 text-slate-950 font-bold",
          border: "border-slate-400/20",
        };
      case "3":
        return {
          bg: "bg-amber-700/10 text-amber-600 border-amber-700/20",
          badge: "bg-amber-700 text-white font-bold",
          border: "border-amber-700/20",
        };
      default:
        return {
          bg: "bg-slate-800/40 text-slate-400 border-slate-800",
          badge: "bg-slate-800 text-slate-400",
          border: "border-slate-800/40",
        };
    }
  };

  return (
    <div className="min-h-screen bg-[#070b13] text-slate-100 flex flex-col selection:bg-amber-500 selection:text-slate-950">
      {/* 1. Header Hero Panel */}
      <header className="border-b border-slate-850 bg-slate-900/60 backdrop-blur-md sticky top-0 z-40 transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          
          {/* Logo / Title Area */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-red-600 flex items-center justify-center text-slate-950 shadow-md">
              <Film size={22} className="text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold font-display tracking-tight text-white flex items-center gap-2">
                CINEFOCUS <span className="text-amber-500 font-sans font-medium text-xs bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">KOBIS</span>
              </h1>
              <p className="text-xs text-slate-400 mt-0.5">실시간 영화진흥위원회 통합전산망 일일 박스오피스 대시보드</p>
            </div>
          </div>

          {/* Date Selector and Preset Filters */}
          <div className="flex flex-wrap items-center gap-2 md:self-center">
            {/* Quick Presets */}
            <div className="flex items-center bg-slate-950/60 rounded-xl p-1 border border-slate-800/80">
              <button
                id="btn-preset-yesterday"
                onClick={() => handlePresetDate(1)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all duration-200 ${
                  selectedDate === yesterdayStr
                    ? "bg-amber-500 text-slate-950 font-bold"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                어제
              </button>
              <button
                id="btn-preset-week"
                onClick={() => handlePresetDate(7)}
                className="px-3 py-1.5 text-xs font-semibold text-slate-400 hover:text-slate-200 rounded-lg transition-all"
              >
                1주 전
              </button>
              <button
                id="btn-preset-month"
                onClick={() => handlePresetDate(30)}
                className="px-3 py-1.5 text-xs font-semibold text-slate-400 hover:text-slate-200 rounded-lg transition-all"
              >
                1달 전
              </button>
            </div>

            {/* Custom Date Input */}
            <div className="relative flex items-center bg-slate-950/60 rounded-xl px-3 py-1.5 border border-slate-800/80 focus-within:border-amber-500/50 transition">
              <Calendar size={14} className="text-slate-500 mr-2 shrink-0" />
              <input
                id="date-picker-input"
                type="date"
                value={selectedDate}
                max={yesterdayStr}
                onChange={(e) => {
                  if (e.target.value) {
                    setSelectedDate(e.target.value);
                    setSearchQuery("");
                  }
                }}
                className="bg-transparent text-sm text-slate-200 outline-none w-[115px] font-mono select-none"
              />
            </div>

            {/* Force Refresh */}
            <button
              id="btn-refresh"
              onClick={() => fetchBoxOffice(selectedDate)}
              disabled={loading}
              className="p-2.5 rounded-xl bg-slate-800/60 hover:bg-slate-800 border border-slate-750 text-slate-400 hover:text-white transition duration-200 disabled:opacity-40"
              title="데이터 새로고침"
            >
              <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
            </button>
          </div>
        </div>
      </header>

      {/* 2. Main Content Canvas */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        
        {/* Statistics highlights bar component */}
        {!error && !loading && (
          <StatisticOverview items={boxOfficeList} selectedDate={selectedDate} />
        )}

        {/* Content Section Card Grid */}
        <section className="bg-slate-900/40 rounded-2xl border border-slate-800/80 overflow-hidden shadow-xl" id="box-office-section">
          {/* Section Header Controls */}
          <div className="p-5 border-b border-slate-800/80 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-slate-900/20">
            <div>
              <h2 className="text-lg font-bold font-display text-white flex items-center gap-2">
                <Flame size={16} className="text-amber-500" />
                {selectedDate.slice(0, 4)}년 {selectedDate.slice(5, 7)}월 {selectedDate.slice(8, 10)}일의 박스오피스 탑 10
              </h2>
              <p className="text-xs text-slate-400 mt-1">영화진흥위원회 실시간 매출 및 관객 점유 기준 공식 집계 리스트</p>
            </div>

            {/* Quick Filter Search Input */}
            <div className="relative max-w-xs w-full block">
              <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                id="search-filter-input"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="결과 내 영화명 검색..."
                className="w-full pl-9 pr-4 py-1.5 bg-slate-950/70 border border-slate-800 focus:border-amber-500/50 rounded-xl text-xs text-slate-300 placeholder-slate-600 outline-none transition"
              />
            </div>
          </div>

          {/* Loading Loader Animation */}
          {loading && (
            <div className="py-24 text-center space-y-4" id="loading-spinner">
              <div className="inline-block relative">
                <div className="w-10 h-10 border-2 border-amber-500/20 border-t-amber-500 rounded-full animate-spin"></div>
                <div className="absolute inset-1.5 w-7 h-7 border-2 border-red-500/10 border-t-red-500/80 rounded-full animate-spin animate-duration-1000 origin-center reverse"></div>
              </div>
              <p className="text-sm font-display text-slate-400 font-medium">KOBIS 데이터 허브와 암호화 통신을 연결하고 있습니다...</p>
            </div>
          )}

          {/* Error Board State */}
          {!loading && error && (
            <div className="p-10 text-center max-w-lg mx-auto space-y-4 py-20" id="error-board">
              <div className="w-12 h-12 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-500 mx-auto">
                <Info size={24} />
              </div>
              <h3 className="text-lg font-bold text-slate-100 font-display">데이터를 조회하지 못했습니다</h3>
              <p className="text-sm text-slate-400">{error}</p>
              <button
                id="btn-retry-fetch"
                onClick={() => fetchBoxOffice(selectedDate)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-slate-600 text-slate-200 transition duration-150"
              >
                <RefreshCw size={13} />
                다시 시도하기
              </button>
            </div>
          )}

          {/* No Movies Found (Search Filter or Empty Boxoffice) */}
          {!loading && !error && filteredList.length === 0 && (
            <div className="py-20 text-center text-slate-500 select-none" id="empty-state">
              <div className="w-12 h-12 rounded-full bg-slate-800/30 flex items-center justify-center mx-auto mb-3 border border-slate-850">
                <Search size={20} className="text-slate-600" />
              </div>
              <p className="text-sm">조회된 영화 정보가 존재하지 않습니다.</p>
              {searchQuery && (
                <p className="text-xs text-slate-600 mt-1">입력하신 검색어 '{searchQuery}'를 지우고 다시 조회해보세요.</p>
              )}
            </div>
          )}

          {/* Dynamic Movie Grid Table List */}
          {!loading && !error && filteredList.length > 0 && (
            <div className="overflow-x-auto" id="box-office-table-wrapper">
              <table className="w-full text-left border-collapse table-auto">
                <thead className="bg-slate-950/40 text-xxs uppercase tracking-wider text-slate-500 border-b border-slate-850 font-display font-semibold select-none">
                  <tr>
                    <th className="py-4 px-5 text-center w-16">순위</th>
                    <th className="py-4 px-4">영화 제목</th>
                    <th className="py-4 px-4 text-right hidden sm:table-cell">일일 관객</th>
                    <th className="py-4 px-4 text-right">누적 관람객</th>
                    <th className="py-4 px-4 text-right hidden md:table-cell">당일 매출</th>
                    <th className="py-4 px-4 text-center hidden lg:table-cell">매출 점유율</th>
                    <th className="py-4 px-5 text-center w-12">상세</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-850/80">
                  <AnimatePresence mode="popLayout">
                    {filteredList.map((item) => {
                      const style = getRankStyle(item.rank);
                      const inten = parseInt(item.rankInten || "0", 10);
                      const isNew = item.rankOldAndNew === "NEW";

                      // Calculate percentage of max audience for visual context bars
                      const barPercentage = Math.min(100, Math.max(2, (parseInt(item.audiCnt || "0", 10) / maxAudi) * 100));

                      return (
                        <motion.tr
                          key={item.movieCd}
                          initial={{ opacity: 0, y: 5 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -5 }}
                          onClick={() => {
                            setSelectedMovieCd(item.movieCd);
                            setSelectedMovieNm(item.movieNm);
                          }}
                          className="hover:bg-slate-900/50 cursor-pointer transition-colors duration-150 group"
                        >
                          {/* Rank */}
                          <td className="py-4.5 px-5 text-center font-mono">
                            <div className="flex flex-col items-center justify-center gap-1">
                              <span className={`w-7 h-7 rounded-lg flex items-center justify-center text-sm border font-bold ${style.badge}`}>
                                {item.rank}
                              </span>
                              {/* Rank Intensity Indicators */}
                              <div className="text-xxs font-semibold h-4 flex items-center justify-center">
                                {isNew ? (
                                  <span className="text-rose-500 font-bold px-1 py-0.5 rounded text-[9px] bg-rose-500/10 border border-rose-500/15">NEW</span>
                                ) : inten > 0 ? (
                                  <span className="text-emerald-500 font-bold flex items-center">▲ {inten}</span>
                                ) : inten < 0 ? (
                                  <span className="text-indigo-400 font-bold flex items-center">▼ {Math.abs(inten)}</span>
                                ) : (
                                  <span className="text-slate-600">-</span>
                                )}
                              </div>
                            </div>
                          </td>

                          {/* Movie Title */}
                          <td className="py-4.5 px-4 min-w-[180px] max-w-[280px]">
                            <div className="space-y-1">
                              <span className="font-bold text-slate-100 group-hover:text-amber-400 transition-colors duration-150 text-sm md:text-base block truncate" title={item.movieNm}>
                                {item.movieNm}
                              </span>
                              <div className="flex items-center gap-2 text-xxs text-slate-400">
                                <span className="bg-slate-800 px-2 py-0.5 rounded border border-slate-700/60 font-mono">개봉: {item.openDt || "정보 없음"}</span>
                                <span className="text-slate-500 hidden sm:inline">스크린 {item.scrnCnt}개</span>
                              </div>
                            </div>
                          </td>

                          {/* Daily Audience + Visual scale indicator */}
                          <td className="py-4.5 px-4 text-right hidden sm:table-cell min-w-[120px]">
                            <div className="space-y-1.5 font-mono">
                              <div className="text-sm font-semibold text-slate-200">
                                {formatNum(item.audiCnt)} <span className="text-[10px] font-sans font-medium text-slate-500">명</span>
                              </div>
                              {/* Relative audience size indicator bar */}
                              <div className="w-24 ml-auto h-1 rounded bg-slate-950 overflow-hidden" title={`당일 최고 흥행작의 ${barPercentage.toFixed(0)}% 관중`}>
                                <div 
                                  className="h-full bg-gradient-to-r from-amber-500 to-amber-400 rounded transition-all duration-300"
                                  style={{ width: `${barPercentage}%` }}
                                />
                              </div>
                            </div>
                          </td>

                          {/* Accumulated Audience */}
                          <td className="py-4.5 px-4 text-right font-mono min-w-[110px]">
                            <div className="space-y-0.5">
                              <div className="text-sm font-bold text-slate-300">{formatNum(item.audiAcc)} 명</div>
                              <div className="text-[10px] text-slate-500">누적 관객수</div>
                            </div>
                          </td>

                          {/* Daily Sales */}
                          <td className="py-4.5 px-4 text-right font-mono hidden md:table-cell min-w-[120px]">
                            <div className="space-y-0.5">
                              <div className="text-xs font-semibold text-slate-300">₩{formatNum(item.salesAmt)}</div>
                              <div className="text-[10px] text-slate-500">누적: ₩{formatNum(item.salesAcc)}</div>
                            </div>
                          </td>

                          {/* Sales Share */}
                          <td className="py-4.5 px-4 text-center hidden lg:table-cell">
                            <span className="inline-block px-2 py-1 bg-slate-950/70 border border-slate-850 rounded-lg text-xs font-semibold font-mono text-slate-400">
                              {item.salesShare}%
                            </span>
                          </td>

                          {/* Details Trigger Button */}
                          <td className="py-4.5 px-5 text-center">
                            <span className="p-1.5 inline-block rounded-xl bg-slate-900 group-hover:bg-amber-500 border border-slate-800 group-hover:border-amber-400 text-slate-400 group-hover:text-slate-950 transition-all duration-200">
                              <ChevronRight size={15} />
                            </span>
                          </td>
                        </motion.tr>
                      );
                    })}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Dashboard Side Info Banner */}
        <div className="p-4 rounded-xl bg-slate-900/10 border border-indigo-500/10 flex flex-col sm:flex-row items-center gap-3 text-slate-400 text-xs">
          <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400 shrink-0">
            <Info size={16} />
          </div>
          <p className="leading-relaxed text-center sm:text-left">
            대시보드의 박스오피스 리스트 중 하나를 클릭하면 감독, 주요 출연 배우, 영화 상영 시간, 상세 장르 및 참여 제작/배급사 정보 등의 실시간 개별 영화 상세 수집정보 조회가 가능합니다.
          </p>
        </div>
      </main>

      {/* 3. Movie details modal trigger overlay */}
      <MovieDetailModal
        movieCd={selectedMovieCd}
        movieNm={selectedMovieNm}
        onClose={() => {
          setSelectedMovieCd(null);
          setSelectedMovieNm("");
        }}
      />

      {/* 4. Footer */}
      <footer className="border-t border-slate-850 mt-auto py-6 bg-slate-950/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500 font-display">
          <div>
            <p>© 2026 CINEFOCUS Dashboard. All rights reserved.</p>
            <p className="mt-1 font-mono text-xxs">Powered by Korean Film Council (KOBIS) Open API Proxy System</p>
          </div>
          <div className="flex gap-4">
            <span className="text-slate-600 block">KOBIS_API_KEY 상태: Active (서버 안전 보관)</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

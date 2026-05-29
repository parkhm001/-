import { motion } from "motion/react";
import { Users, TrendingUp, HelpCircle, Film, Sparkles, Award } from "lucide-react";
import { BoxOfficeItem } from "../types";

interface StatisticOverviewProps {
  items: BoxOfficeItem[];
  selectedDate: string;
}

export default function StatisticOverview({ items, selectedDate }: StatisticOverviewProps) {
  if (items.length === 0) return null;

  // 1. Calculate No. 1 Movie
  const no1Movie = items.find((item) => item.rank === "1");

  // 2. Sum up total audience for today
  const totalAudience = items.reduce((acc, item) => acc + parseInt(item.audiCnt || "0", 10), 0);

  // 3. Find highest jump
  let bestJumpMovie = "";
  let maxJumpVal = 0;
  let isNew = false;

  items.forEach((item) => {
    if (item.rankOldAndNew === "NEW") {
      // If it's a new entry, that's highly notable
      if (!isNew || parseInt(item.rank, 10) < maxJumpVal) {
        bestJumpMovie = item.movieNm;
        maxJumpVal = parseInt(item.rank, 10);
        isNew = true;
      }
    } else if (!isNew) {
      const inten = parseInt(item.rankInten || "0", 10);
      if (inten > maxJumpVal) {
        maxJumpVal = inten;
        bestJumpMovie = item.movieNm;
      }
    }
  });

  // Calculate highest share movie
  const highestShareMovie = [...items].sort((a, b) => parseFloat(b.salesShare) - parseFloat(a.salesShare))[0];

  // Helper inside to format numbers
  const formatNum = (num: number) => {
    return new Intl.NumberFormat("ko-KR").format(num);
  };

  // Target Date display format
  const formattedDateString = `${selectedDate.slice(0, 4)}년 ${selectedDate.slice(4, 6)}월 ${selectedDate.slice(6, 8)}일`;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-1.5" id="stats-overview">
      {/* 1. Daily No 1 */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="p-5 rounded-2xl bg-amber-500/5 hover:bg-amber-500/10 border border-amber-500/10 relative overflow-hidden transition-all duration-200 group flex flex-col justify-between"
      >
        <div className="absolute top-0 right-0 p-5 opacity-5 group-hover:opacity-10 transition-opacity pointer-events-none text-amber-400">
          <Award size={70} />
        </div>
        <div>
          <span className="text-xxs uppercase tracking-widest text-amber-400 font-display font-semibold inline-flex items-center gap-1">
            <Award size={10} className="text-amber-400" />
            일일 예매율 및 박스오피스 {selectedDate ? `#1 영화` : "1위"}
          </span>
          <h3 className="text-lg font-bold text-white mt-1.5 line-clamp-2 pr-1 font-sans">
            {no1Movie?.movieNm || "정보 없음"}
          </h3>
        </div>
        <div className="mt-3 text-xs text-slate-400 border-t border-amber-500/10 pt-2 flex justify-between items-center">
          <span className="font-mono">당일 관객 {formatNum(parseInt(no1Movie?.audiCnt || "0", 10))}명</span>
          <span className="text-amber-500 font-display font-medium text-xxs px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/20">
            점유율 {no1Movie?.salesShare}%
          </span>
        </div>
      </motion.div>

      {/* 2. Total Daily Audience */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="p-5 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col justify-between relative overflow-hidden"
      >
        <div>
          <span className="text-xxs uppercase tracking-widest text-slate-400 font-display font-semibold inline-flex items-center gap-1">
            <Users size={11} className="text-slate-400" />
            탑 10 총 관람객 수
          </span>
          <h3 className="text-2xl font-bold font-mono text-white mt-2">
            {formatNum(totalAudience)} <span className="text-sm font-sans font-medium text-slate-400">명</span>
          </h3>
        </div>
        <div className="mt-3 text-xxs text-slate-500 border-t border-slate-800/80 pt-2 font-mono">
          {formattedDateString} 박스오피스 합산 관객
        </div>
      </motion.div>

      {/* 3. Highest Rising Actor / Movie Jump */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="p-5 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col justify-between relative overflow-hidden"
      >
        <div>
          <span className="text-xxs uppercase tracking-widest text-teal-400 font-display font-semibold inline-flex items-center gap-1">
            <TrendingUp size={11} className="text-teal-400 animate-pulse" />
            최대 관심 / 차트 역주행
          </span>
          <h3 className="text-sm font-bold text-slate-200 mt-2 truncate max-w-full">
            {bestJumpMovie || "차트 변동 없음"}
          </h3>
        </div>
        <div className="mt-3 text-xs text-slate-400 border-t border-slate-800/80 pt-2 flex justify-between items-center">
          <span className="text-xxs text-slate-500 font-mono">가장 뛰어난 차트 반등</span>
          <span className="text-teal-400 font-mono font-semibold text-xs leading-none">
            {isNew ? "+ 신규진입" : maxJumpVal > 0 ? `▲ ${maxJumpVal}계획 상승` : "- 순위유지"}
          </span>
        </div>
      </motion.div>

      {/* 4. Sales Share Distribution */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="p-5 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col justify-between relative overflow-hidden"
      >
        <div>
          <span className="text-xxs uppercase tracking-widest text-indigo-400 font-display font-semibold inline-flex items-center gap-1">
            <Sparkles size={11} className="text-indigo-400" />
            최고 매출 점유도
          </span>
          <h3 className="text-sm font-bold text-slate-200 mt-2 truncate">
            {highestShareMovie?.movieNm || "정보 없음"}
          </h3>
        </div>
        <div className="mt-3 text-xs text-slate-400 border-t border-slate-800/80 pt-2 flex justify-between items-center">
          <span className="text-xxs text-slate-500 font-mono">매출 비율 1위</span>
          <span className="text-indigo-400 font-mono font-semibold text-xs py-0.5 px-2 rounded bg-indigo-505/10 bg-indigo-400/10">
            {highestShareMovie?.salesShare}% 점유
          </span>
        </div>
      </motion.div>
    </div>
  );
}

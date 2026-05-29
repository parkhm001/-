import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  X, 
  Film, 
  Calendar, 
  Clock, 
  Globe, 
  Shield, 
  Award, 
  Sparkles, 
  MessageSquare, 
  Send, 
  Copy, 
  Check, 
  RotateCcw, 
  BookOpen 
} from "lucide-react";
import Markdown from "react-markdown";
import { MovieDetail } from "../types";

interface MovieDetailModalProps {
  movieCd: string | null;
  movieNm: string;
  onClose: () => void;
}

const PRESET_THOUGHTS = [
  "스토리와 몰입감이 매우 뛰어나고, 감독의 정교한 연출력이 온전히 느껴진 최고의 영화!",
  "속도감 있는 박진감 넘치는 액션과 귀를 사로잡는 오디오 연출 덕분에 눈을 뗄 수 없었음.",
  "주인공들의 묵직하고 밀도 높은 심리 변화 및 절제된 눈빛 연기가 깊고 진한 여운을 준다.",
  "전개 내내 가졌던 기대를 가뿐하게 뛰어넘어 한 번 더 n차 관람하고 싶어지는 웰메이드 수작."
];

export default function MovieDetailModal({ movieCd, movieNm, onClose }: MovieDetailModalProps) {
  const [loading, setLoading] = useState(false);
  const [detail, setDetail] = useState<MovieDetail | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Review states
  const [activeTab, setActiveTab] = useState<"info" | "review">("info");
  const [simpleReview, setSimpleReview] = useState("");
  const [isCopying, setIsCopying] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [genReviewResult, setGenReviewResult] = useState<string | null>(null);
  const [genReviewError, setGenReviewError] = useState<string | null>(null);
  
  // Rotating loading messages
  const [loadingMessageIdx, setLoadingMessageIdx] = useState(0);

  const loadingSteps = [
    "Gemini 가 감상글의 핵심 핵심 키워드를 수집하고 있어요...",
    "영화 장르와 출연진/감독 구성요소를 유기적으로 종합 조합하는 중...",
    "유명 평론가들의 전형적인 톤과 정밀 어휘를 적용해 세련된 문장을 직필하는 중...",
    "맞춤법 검사 및 레이아웃 구조 단정을 수행하고 있습니다..."
  ];

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (generating) {
      setLoadingMessageIdx(0);
      timer = setInterval(() => {
        setLoadingMessageIdx((prev) => (prev + 1) % loadingSteps.length);
      }, 3500);
    }
    return () => clearInterval(timer);
  }, [generating]);

  useEffect(() => {
    if (!movieCd) return;

    const fetchMovieDetail = async () => {
      setLoading(true);
      setError(null);
      setDetail(null);
      setActiveTab("info"); // Reset state on open new movie Code
      setSimpleReview("");
      setGenReviewResult(null);
      setGenReviewError(null);
      try {
        const res = await fetch(`/api/movie?movieCd=${movieCd}`);
        if (!res.ok) {
          throw new Error("영화 정보를 불러오는데 실패했습니다.");
        }
        const data = await res.json();
        const info = data.movieInfoResult?.movieInfo;
        if (!info) {
          throw new Error("해당 영화의 상세 데이터가 데이터베이스에 없습니다.");
        }
        setDetail(info);
      } catch (err: any) {
        setError(err.message || "오류가 발생했습니다.");
      } finally {
        setLoading(false);
      }
    };

    fetchMovieDetail();
  }, [movieCd]);

  // Handle Review generation
  const handleGenerateReview = async () => {
    if (!simpleReview.trim()) return;
    setGenerating(true);
    setGenReviewError(null);
    setGenReviewResult(null);

    const genresList = detail?.genres.map(g => g.genreNm) || [];
    const directorsList = detail?.directors.map(d => d.peopleNm) || [];
    const actorsList = detail?.actors.map(a => a.peopleNm) || [];

    try {
      const res = await fetch("/api/review/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          movieNm,
          simpleReview,
          genres: genresList,
          directors: directorsList,
          actors: actorsList
        })
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "감상평 작성 프로세스 도중 장애가 발생했습니다.");
      }

      const data = await res.json();
      setGenReviewResult(data.review);
    } catch (err: any) {
      setGenReviewError(err.message || "AI 감상평 생성에 오류가 생겼습니다.");
    } finally {
      setGenerating(false);
    }
  };

  const handleCopyClipboard = async () => {
    if (!genReviewResult) return;
    setIsCopying(true);
    try {
      await navigator.clipboard.writeText(genReviewResult);
      setTimeout(() => setIsCopying(false), 2000);
    } catch (err) {
      console.error(err);
      setIsCopying(false);
    }
  };

  return (
    <AnimatePresence>
      {movieCd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop absolute */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            id="modal-backdrop"
          />

          {/* Modal Content Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", duration: 0.5 }}
            className="relative w-full max-w-3xl overflow-hidden rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl text-slate-100 max-h-[85vh] flex flex-col"
            id="modal-card"
          >
            {/* Header decor banner */}
            <div className="h-2 bg-gradient-to-r from-red-500 via-amber-500 to-indigo-600 block w-full" />

            {/* Header section */}
            <div className="p-6 border-b border-slate-800 flex items-start justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-500/10 text-amber-400 border border-amber-500/20 mb-2 font-display">
                  <Film size={12} />
                  영화 코드: {movieCd}
                </span>
                <h2 className="text-2xl md:text-3xl font-bold font-display tracking-tight text-white leading-tight">
                  {movieNm}
                </h2>
                {detail?.movieNmEn && (
                  <p className="text-sm text-slate-400 mt-1 font-sans">{detail.movieNmEn}</p>
                )}
              </div>
              <button
                id="btn-close-modal"
                onClick={onClose}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition duration-200"
              >
                <X size={20} />
              </button>
            </div>

            {/* Tab navigation selection */}
            {!loading && !error && (
              <div className="w-full flex border-b border-slate-800/80 bg-slate-950/20 px-6 shrink-0 font-display text-sm">
                <button
                  id="tab-info"
                  onClick={() => setActiveTab("info")}
                  className={`py-3.5 px-4 font-semibold relative transition flex items-center gap-1.5 ${
                    activeTab === "info" ? "text-amber-400" : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  <BookOpen size={15} />
                  상세 정보
                  {activeTab === "info" && (
                    <motion.div layoutId="modalTabLine" className="absolute bottom-0 left-0 right-0 h-0.5 bg-amber-500" />
                  )}
                </button>
                <button
                  id="tab-review"
                  onClick={() => setActiveTab("review")}
                  className={`py-3.5 px-4 font-semibold relative transition flex items-center gap-1.5 ${
                    activeTab === "review" ? "text-amber-400" : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  <Sparkles size={15} className={activeTab === "review" ? "text-amber-400 animate-pulse" : "text-slate-400"} />
                  AI 감상평 생성기
                  {activeTab === "review" && (
                    <motion.div layoutId="modalTabLine" className="absolute bottom-0 left-0 right-0 h-0.5 bg-amber-500" />
                  )}
                </button>
              </div>
            )}

            {/* Body loading, error or content */}
            <div className="overflow-y-auto p-6 flex-1 space-y-6">
              {loading && (
                <div className="space-y-4 py-8 animate-pulse text-center">
                  <div className="mx-auto w-12 h-12 border-4 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
                  <p className="text-slate-400 font-medium font-display mt-4">KOBIS 데이터 전송망을 통해 영화 정보를 수신하는 중...</p>
                </div>
              )}

              {error && (
                <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-200 text-sm font-medium flex items-center gap-3">
                  <Shield size={20} className="shrink-0 text-red-400" />
                  <p>{error}</p>
                </div>
              )}

              {/* TAB 1: Movie Details Information */}
              {!loading && !error && detail && activeTab === "info" && (
                <div className="space-y-6">
                  {/* Quick Highlight Grid */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="p-3.5 rounded-xl bg-slate-950/50 border border-slate-850">
                      <div className="text-slate-500 text-xs flex items-center gap-1 mb-1">
                        <Calendar size={13} />
                        개봉일
                      </div>
                      <div className="text-sm font-semibold text-slate-200 font-mono">
                        {detail.openDt ? `${detail.openDt.slice(0, 4)}-${detail.openDt.slice(4, 6)}-${detail.openDt.slice(6, 8)}` : "정보 없음"}
                      </div>
                    </div>

                    <div className="p-3.5 rounded-xl bg-slate-950/50 border border-slate-850">
                      <div className="text-slate-500 text-xs flex items-center gap-1 mb-1">
                        <Clock size={13} />
                        상영 시간
                      </div>
                      <div className="text-sm font-semibold text-slate-200 font-mono">
                        {detail.showTm ? `${detail.showTm}분` : "정보 없음"}
                      </div>
                    </div>

                    <div className="p-3.5 rounded-xl bg-slate-950/50 border border-slate-850">
                      <div className="text-slate-500 text-xs flex items-center gap-1 mb-1">
                        <Globe size={13} />
                        제작 국가
                      </div>
                      <div className="text-sm font-semibold text-slate-200 truncate truncate-title">
                        {detail.nations?.[0]?.nationNm || "정보 없음"}
                      </div>
                    </div>

                    <div className="p-3.5 rounded-xl bg-slate-950/50 border border-slate-850">
                      <div className="text-slate-500 text-xs flex items-center gap-1 mb-1">
                        <Shield size={13} />
                        관람 등급
                      </div>
                      <div className="text-sm font-semibold text-slate-200 truncate">
                        {detail.audits?.[0]?.watchGradeNm || "등급 심사 전"}
                      </div>
                    </div>
                  </div>

                  {/* Details block */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                    {/* Left: Directors / Genres */}
                    <div className="space-y-4">
                      {/* Genres */}
                      <div>
                        <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 font-display mb-2">장르</h4>
                        <div className="flex flex-wrap gap-1.5">
                          {detail.genres.map((g, i) => (
                            <span key={i} className="px-2.5 py-1 text-xs rounded-lg bg-slate-800 text-slate-300 font-sans border border-slate-750">
                              {g.genreNm}
                            </span>
                          ))}
                          {detail.genres.length === 0 && <span className="text-sm text-slate-500">정보 없음</span>}
                        </div>
                      </div>

                      {/* Directors */}
                      <div>
                        <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 font-display mb-2">감독</h4>
                        <div className="space-y-1.5">
                          {detail.directors.map((d, i) => (
                            <div key={i} className="p-2.5 rounded-xl bg-slate-950/30 border border-slate-800/60 flex items-center gap-2">
                              <div className="w-7 h-7 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400">
                                <Award size={14} />
                              </div>
                              <div>
                                <p className="text-sm font-medium text-slate-200">{d.peopleNm}</p>
                                {d.peopleNmEn && <p className="text-xxs text-slate-500 font-mono">{d.peopleNmEn}</p>}
                              </div>
                            </div>
                          ))}
                          {detail.directors.length === 0 && <span className="text-sm text-slate-500">감독 정보가 등록되어 있지 않습니다.</span>}
                        </div>
                      </div>

                      {/* Production Status / Type */}
                      <div className="grid grid-cols-2 gap-4 pt-1">
                        <div>
                          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 font-display mb-1.5">제작년도</h4>
                          <span className="text-sm text-slate-300 font-mono">{detail.prdtYear}년</span>
                        </div>
                        <div>
                          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 font-display mb-1.5">제작상태 / 유형</h4>
                          <span className="text-sm text-slate-300 font-sans">
                            {detail.prdtStatNm} ({detail.typeNm})
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Right: Cast/Actors */}
                    <div className="space-y-4">
                      <div>
                        <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 font-display mb-2 flex items-center justify-between">
                          <span>출연 배우</span>
                          <span className="text-slate-500 font-mono font-normal">배우 {detail.actors.length}명</span>
                        </h4>
                        
                        <div className="space-y-1.5 max-h-[190px] overflow-y-auto pr-1 select-none">
                          {detail.actors.map((act, i) => (
                            <div key={i} className="px-3 py-2 rounded-xl bg-slate-950/30 hover:bg-slate-950/50 border border-slate-800/40 flex items-center justify-between text-xs transition duration-150">
                              <span className="font-medium text-slate-200">{act.peopleNm}</span>
                              {act.cast ? (
                                <span className="text-slate-400 text-xxs bg-slate-800/85 px-2 py-0.5 rounded-md border border-slate-700/50 max-w-[120px] truncate" title={act.cast}>
                                  역: {act.cast}
                                </span>
                              ) : (
                                <span className="text-slate-600 italic">배역 명칭 미등록</span>
                              )}
                            </div>
                          ))}
                          {detail.actors.length === 0 && (
                            <p className="text-sm text-slate-500 py-3 italic">출연배우 정보가 제공되고 있지 않습니다.</p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Company and Staff details footer info */}
                  {detail.companys && detail.companys.length > 0 && (
                    <div className="pt-3 border-t border-slate-850">
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 font-display mb-2">참여/배급사</h4>
                      <div className="flex flex-wrap gap-1.5">
                        {detail.companys.map((c, i) => (
                          <span key={i} className="text-slate-400 text-xs bg-slate-950/30 inline-flex items-center border border-slate-800 rounded-md px-2.5 py-1">
                            <span className="text-indigo-400 mr-1.5 font-display text-xxs font-semibold">[{c.companyPartNm}]</span>
                            {c.companyNm}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: AI Review Generation Hub */}
              {!loading && !error && activeTab === "review" && (
                <div className="space-y-5">
                  
                  {/* Phase 1: Not generated and not generating (Review compose mode) */}
                  {!generating && !genReviewResult && (
                    <div className="space-y-5 animate-fadeIn">
                      <div className="p-4 rounded-xl bg-amber-500/5 border border-amber-500/10 flex items-start gap-3">
                        <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400 shrink-0">
                          <Sparkles size={16} />
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-slate-200">AI 감상평 도우미</h4>
                          <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                            {movieNm}의 장르({detail?.genres.map(g => g.genreNm).slice(0, 3).join(", ") || "장르 정보 없음"}), 감독, 배우 등의 정보와 사용자의 한줄평을 매쉬업하여 전문적이고 짜임새 있는 정식 영화 평론 글을 작성해 드립니다.
                          </p>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="text-xs font-bold uppercase text-slate-400 tracking-wider font-display block">
                          나의 짧은 생각 / 감상 포인트 입력
                        </label>
                        <div className="relative">
                          <textarea
                            id="area-simple-review"
                            value={simpleReview}
                            onChange={(e) => setSimpleReview(e.target.value)}
                            placeholder="예: 연출이 감동적이고 마지막에 반전이 소름이었어요. 배우 진의 표정 정밀 묘사 연기가 최고임!"
                            rows={3}
                            maxLength={300}
                            className="w-full rounded-xl bg-slate-950/80 border border-slate-800 focus:border-amber-500/50 p-4 text-sm text-slate-200 placeholder-slate-600 outline-none transition focus:ring-1 focus:ring-amber-500/15"
                          />
                          <div className="absolute bottom-3 right-3 text-xxs text-slate-600 font-mono">
                            {simpleReview.length} / 300자
                          </div>
                        </div>
                      </div>

                      {/* Quickpresets suggestion tags */}
                      <div className="space-y-2">
                        <span className="text-xs font-medium text-slate-500">
                          간편 추천 키워드 프리셋 (클릭 시 자동 입력)
                        </span>
                        <div className="flex flex-col gap-1.5 pt-1">
                          {PRESET_THOUGHTS.map((preset, idx) => (
                            <button
                              key={idx}
                              id={`preset-text-${idx}`}
                              onClick={() => setSimpleReview(preset)}
                              className="text-left text-xs bg-slate-950/40 hover:bg-slate-950/80 border border-slate-850 hover:border-slate-800 rounded-xl p-2.5 text-slate-300 hover:text-amber-300 transition duration-150 block truncate-title select-none whitespace-normal leading-relaxed"
                            >
                              💡 "{preset}"
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Fire Request button */}
                      <div className="pt-2">
                        <button
                          id="btn-generate-ai-review"
                          onClick={handleGenerateReview}
                          disabled={!simpleReview.trim()}
                          className="w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-500 to-red-600 hover:from-amber-400 hover:to-red-500 disabled:opacity-40 font-bold font-display text-sm text-slate-950 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transition-all duration-300"
                        >
                          <Send size={15} />
                          Gemini 3.5-최신 AI 상세 감상평 작성 개시
                        </button>
                      </div>

                      {genReviewError && (
                        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300 text-xs flex items-center gap-2">
                          <Shield size={16} className="text-red-400 shrink-0" />
                          <p>{genReviewError}</p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Phase 2: Generating text with progressive AI status log */}
                  {generating && (
                    <div className="py-16 text-center space-y-6" id="ai-review-generating-indicator">
                      <div className="inline-block relative">
                        <div className="w-16 h-16 border-4 border-amber-500/10 border-t-amber-500 rounded-full animate-spin"></div>
                        <div className="absolute inset-2 w-12 h-12 border-4 border-red-500/10 border-t-red-500/80 rounded-full animate-spin animate-duration-1000 origin-center reverse"></div>
                        <Sparkles size={24} className="absolute inset-0 m-auto text-amber-400 animate-pulse" />
                      </div>
                      
                      <div className="space-y-2 max-w-sm mx-auto">
                        <h4 className="text-base font-bold font-display text-white">상세 평론을 수립하고 있습니다</h4>
                        <motion.p
                          key={loadingMessageIdx}
                          initial={{ opacity: 0, y: 5 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -5 }}
                          className="text-xs text-slate-400 font-sans leading-relaxed min-h-[3.5rem] flex items-center justify-center p-2 rounded-xl bg-slate-950/30 border border-slate-850"
                        >
                          {loadingSteps[loadingMessageIdx]}
                        </motion.p>
                      </div>
                    </div>
                  )}

                  {/* Phase 3: Detailed AI Review Generated text output and controls */}
                  {!generating && genReviewResult && (
                    <div className="space-y-4 animate-fadeIn">
                      
                      {/* Action Header bar */}
                      <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
                        <div className="flex items-center gap-2">
                          <MessageSquare size={16} className="text-amber-500" />
                          <span className="text-xs font-bold text-slate-300 font-display">집필 완료된 마인드 리뷰</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            id="btn-copy-review"
                            onClick={handleCopyClipboard}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-350 hover:text-white text-xs font-semibold border border-slate-750 transition"
                            title="클립보드로 복사"
                          >
                            {isCopying ? (
                              <>
                                <Check size={13} className="text-emerald-400" />
                                <span className="text-emerald-400">복사 완료!</span>
                              </>
                            ) : (
                              <>
                                <Copy size={13} />
                                <span>감상평 복사</span>
                              </>
                            )}
                          </button>
                          <button
                            id="btn-reset-review-generator"
                            onClick={() => {
                              setGenReviewResult(null);
                              setGenReviewError(null);
                            }}
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white border border-slate-750 transition"
                            title="새 감상평 올리기"
                          >
                            <RotateCcw size={14} />
                          </button>
                        </div>
                      </div>

                      {/* Markdown rendered area */}
                      <div className="p-5 sm:p-6 rounded-2xl bg-slate-950/80 border border-slate-850 shadow-inner max-h-[400px] overflow-y-auto leading-relaxed text-slate-300 text-sm markdown-body">
                        <Markdown>{genReviewResult}</Markdown>
                      </div>

                      <div className="text-[10px] text-slate-500 text-right italic font-mono select-none">
                        CRITIQUE OUTLINE POWERED BY GOOGLE GEMINI 3.5 FLASH
                      </div>
                    </div>
                  )}

                </div>
              )}
            </div>

            {/* Footer with branding */}
            <div className="p-4 bg-slate-950 text-slate-500 border-t border-slate-850 flex items-center justify-between text-[11px] font-mono select-none">
              <span>DATA SOURCE: KOREAN FILM COUNCIL (영화진흥위원회)</span>
              <span>kobosopenapi v1.0</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

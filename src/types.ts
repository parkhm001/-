export interface BoxOfficeItem {
  rnum: string;
  rank: string;
  rankInten: string;
  rankOldAndNew: "OLD" | "NEW";
  movieCd: string;
  movieNm: string;
  openDt: string;
  salesAmt: string;
  salesShare: string;
  salesInten: string;
  salesChange: string;
  salesAcc: string;
  audiCnt: string;
  audiInten: string;
  audiChange: string;
  audiAcc: string;
  scrnCnt: string;
  showCnt: string;
}

export interface MovieDetail {
  movieCd: string;
  movieNm: string;
  movieNmEn: string;
  movieNmOg: string;
  showTm: string;
  prdtYear: string;
  openDt: string;
  prdtStatNm: string;
  typeNm: string;
  nations: Array<{ nationNm: string }>;
  genres: Array<{ genreNm: string }>;
  directors: Array<{ peopleNm: string; peopleNmEn: string }>;
  actors: Array<{ peopleNm: string; peopleNmEn: string; cast: string; castEn: string }>;
  showTypes: Array<{ showTypeGroupNm: string; showTypeNm: string }>;
  companys: Array<{ companyCd: string; companyNm: string; companyNmEn: string; companyPartNm: string }>;
  audits: Array<{ auditNo: string; watchGradeNm: string }>;
  staffs: Array<{ peopleNm: string; peopleNmEn: string; staffRoleNm: string }>;
}

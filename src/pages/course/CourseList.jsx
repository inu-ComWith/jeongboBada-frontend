import { useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";

import Header from "../../components/Header";
import { NoResultIcon } from "../../components/common/Icons";
import CourseCard from "../../components/course-list/CourseCard";
import Dropdown from "../../components/course-list/Dropdown";
import FilterStepper from "../../components/course-list/FilterStepper";
import cx from "../../components/course-list/cx";
import useIsStuck from "../../hooks/useIsStuck";
import useWheel from "../../hooks/useWheel";
import { mockCourses } from "./mock/courses";
import { DEFAULT_SORT, SORTS, SORT_OPTIONS, searchCourses } from "./courseSearch";
import styles from "./CourseList.module.css";

const GRADES = [1, 2, 3, 4];
const CREDITS = [1, 2, 3];
const TYPES = ["전공필수", "전공선택"];
const PROFESSORS = [...new Set(mockCourses.map((course) => course.professor))].sort((a, b) =>
  a.localeCompare(b, "ko"),
);

const HEADER_HEIGHT = 56;
const CLEARED_FILTERS = { grade: null, credits: null, type: null, professor: null };

// 강의 목록 / 검색 페이지
// - 강의명·교수명 검색 (초성 검색 지원)
// - 필터: 학년·학점(화살표·휠), 전공 종류·교수(드롭다운), 필터 초기화
// - 정렬, 검색 결과 수 표시
// - 스크롤 시 검색바 상단 고정
// - 검색어·필터·정렬을 주소(?q=&grade=...)에 저장해 뒤로 가기 시에도 유지

// 주소에서 검색어·필터·정렬 값 읽기
function readSearchParams(searchParams) {
  const sort = searchParams.get("sort");
  return {
    keyword: searchParams.get("q") ?? "",
    grade: Number(searchParams.get("grade")) || null,
    credits: Number(searchParams.get("credits")) || null,
    type: searchParams.get("type") ?? "",
    professor: searchParams.get("professor") ?? "",
    sort: SORTS[sort] ? sort : DEFAULT_SORT,
  };
}

export default function CourseList() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { keyword, grade, credits, type, professor, sort } = readSearchParams(searchParams);

  const [input, setInput] = useState(keyword);
  const [selectedId, setSelectedId] = useState(null); // 클릭한 강의 카드 강조

  // 검색바가 헤더 아래에 고정됐는지 확인
  const stickSentinelRef = useRef(null);
  const isSearchStuck = useIsStuck(stickSentinelRef, HEADER_HEIGHT);

  // 필터 위에서 휠을 굴려도 페이지는 스크롤되지 않게 (펼쳐진 긴 드롭다운 목록은 예외)
  const filterRef = useRef(null);
  useWheel(filterRef, (e) => {
    const list = e.target.closest('[role="listbox"]');
    const listCanScroll = list && list.scrollHeight > list.clientHeight;
    if (!listCanScroll) e.preventDefault();
  });

  // 검색어·필터·정렬 변경을 주소에 반영
  const updateParams = (changes) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(changes).forEach(([key, value]) => {
      if (value === null || value === "") next.delete(key);
      else next.set(key, value);
    });
    setSearchParams(next, { replace: true });
  };

  // 검색·필터·정렬을 적용한 강의 목록
  const courses = useMemo(
    () => searchCourses(mockCourses, { keyword, grade, credits, type, professor, sort }),
    [keyword, grade, credits, type, professor, sort],
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = input.trim();
    setInput(trimmed);
    // 빈 검색은 필터까지 풀어 전체 목록 표시
    updateParams(trimmed ? { q: trimmed } : { q: null, ...CLEARED_FILTERS });
  };

  return (
    <div className={styles.page}>
      <Header />

      <main className={styles.main}>
        <div className={styles.container}>
          <h1 className={styles.title}>강의 목록 / 검색</h1>
        </div>

        {/* 검색바 (스크롤 시 상단 고정) */}
        <div ref={stickSentinelRef} className={styles.stickSentinel} aria-hidden="true" />
        <div className={cx(styles.searchBar, isSearchStuck && styles.searchBarStuck)}>
          <form className={cx(styles.container, styles.searchForm)} role="search" onSubmit={handleSubmit}>
            <input
              type="search"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="강의명, 교수명 검색"
              aria-label="강의 검색"
            />
            <button type="submit">검색</button>
          </form>
        </div>

        <div className={cx(styles.container, styles.layout)}>
          {/* 필터 */}
          <aside ref={filterRef} className={styles.filter} aria-label="필터">
            <div className={styles.filterHeader}>
              <h2>필터</h2>
              <button type="button" className={styles.resetButton} onClick={() => updateParams(CLEARED_FILTERS)}>
                필터 초기화
              </button>
            </div>

            <FilterStepper
              label="학년"
              values={GRADES}
              value={grade}
              onChange={(value) => updateParams({ grade: value })}
              className={styles.filterWide}
            />
            <FilterStepper
              label="학점"
              values={CREDITS}
              value={credits}
              onChange={(value) => updateParams({ credits: value })}
              className={styles.filterWide}
            />
            <Dropdown
              label="전공 종류"
              options={TYPES}
              value={type}
              onChange={(value) => updateParams({ type: value })}
            />
            <Dropdown
              label="교수"
              options={PROFESSORS}
              value={professor}
              onChange={(value) => updateParams({ professor: value })}
              scrollable
            />
          </aside>

          {/* 검색 결과 */}
          <section>
            <div className={styles.resultsHeader}>
              <p>
                검색 결과 <strong>{courses.length}</strong>개
              </p>
              <Dropdown
                label="정렬"
                variant="sort"
                includeAll={false}
                options={SORT_OPTIONS}
                value={sort}
                onChange={(value) => updateParams({ sort: value === DEFAULT_SORT ? null : value })}
              />
            </div>

            {/* 강의 목록 / 검색 결과 없음 */}
            {courses.length > 0 ? (
              <ul className={styles.list}>
                {courses.map((course) => (
                  <li key={course.id}>
                    <CourseCard
                      course={course}
                      isSelected={selectedId === course.id}
                      onSelect={() => setSelectedId(course.id)}
                    />
                  </li>
                ))}
              </ul>
            ) : (
              <div className={styles.noResult}>
                <span className={styles.noResultIcon} aria-hidden="true">
                  <NoResultIcon />
                </span>
                <p className={styles.noResultTitle}>검색하신 결과를 찾을 수 없어요</p>
                <p className={styles.noResultDesc}>
                  검색어를 다시 확인하거나
                  <br />
                  다른 키워드로 검색해 보세요.
                </p>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

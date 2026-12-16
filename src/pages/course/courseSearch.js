// 강의를 검색-필터-정렬
import { matchesHangul } from "./hangulSearch";

const byCourseName = (a, b) => a.name.localeCompare(b.name, "ko");
const byProfessor = (a, b) => a.professor.localeCompare(b.professor, "ko");

// 정렬 종류(이름순-과목명순-평점순)
export const SORTS = {
  name: { label: "이름순", compare: (a, b) => byProfessor(a, b) || byCourseName(a, b) },
  course: { label: "과목명순", compare: byCourseName },
  rating: { label: "평점순", compare: (a, b) => b.rating - a.rating || byCourseName(a, b) },
};
export const DEFAULT_SORT = "name";
export const SORT_OPTIONS = Object.entries(SORTS).map(([value, { label }]) => ({ value, label }));

export function searchCourses(courses, { keyword, grade, credits, type, professor, sort }) {
  return courses
    .filter(
      (course) =>
        (matchesHangul(course.name, keyword) || matchesHangul(course.professor, keyword)) &&
        (!grade || course.grade === grade) &&
        (!credits || course.credits === credits) &&
        (!type || course.type === type) &&
        (!professor || course.professor === professor),
    )
    .sort(SORTS[sort].compare);
}

import cx from "./cx";
import styles from "./CourseCard.module.css";

export default function CourseCard({ course, isSelected, onSelect }) {
  return (
    <button
      type="button"
      className={cx(styles.card, isSelected && styles.selected)}
      aria-pressed={isSelected}
      onClick={onSelect}
    >
      <h3 className={styles.name}>{course.name}</h3>
      <div className={styles.meta}>
        <span className={styles.professor}>{course.professor}</span>
        <span>
          {course.credits}학점 / {course.type}
        </span>
        <span className={styles.rating}>평점 {course.rating.toFixed(1)} / 5</span>
      </div>
    </button>
  );
}

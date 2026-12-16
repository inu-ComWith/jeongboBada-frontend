import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import useWheel from "../../hooks/useWheel";
import cx from "./cx";
import styles from "./FilterStepper.module.css";

const WHEEL_THRESHOLD = 10;
const WHEEL_LOCK_MS = 160; // 슬라이드 애니메이션 길이와 같게

const toLabel = (option) => (option === null ? "전체" : option);

// 학년·학점 선택: ‹ 이전 [현재] 다음 ›  (null = 전체)
// 화살표 클릭 또는 휠 스크롤로 변경
export default function FilterStepper({ label, values, value, onChange, className }) {
  const options = [null, ...values];
  const index = Math.max(0, options.indexOf(value));
  const prevOption = options[index - 1];
  const nextOption = options[index + 1];

  const [direction, setDirection] = useState("next");
  const move = (option, newDirection) => {
    setDirection(newDirection);
    onChange(option);
  };

  const stepperRef = useRef(null);
  const wheel = useRef({ delta: 0, lockedUntil: 0 });

  useWheel(stepperRef, (e) => {
    const wheelDirection = e.deltaY > 0 ? "next" : "prev";
    const option = wheelDirection === "next" ? nextOption : prevOption;
    if (option === undefined) return;

    const state = wheel.current;
    // 애니메이션이 끝나기 전에는 다음 칸으로 넘어가지 않음
    if (e.timeStamp < state.lockedUntil) return;
    if (Math.sign(state.delta) !== Math.sign(e.deltaY)) state.delta = 0;
    state.delta += e.deltaY;
    if (Math.abs(state.delta) < WHEEL_THRESHOLD) return;

    state.delta = 0;
    state.lockedUntil = e.timeStamp + WHEEL_LOCK_MS;
    move(option, wheelDirection);
  });

  return (
    <div className={cx(styles.row, className)}>
      <span className={styles.label}>{label}</span>

      <div ref={stepperRef} className={styles.stepper} role="group" aria-label={label} title="스크롤하여 변경">
        <button
          type="button"
          aria-label={`${label} 이전`}
          disabled={prevOption === undefined}
          onClick={() => move(prevOption, "prev")}
        >
          <ChevronLeft size={12} strokeWidth={2.2} />
        </button>

        <div className={styles.window}>
          <div key={index} className={cx(styles.track, direction === "next" ? styles.slideNext : styles.slidePrev)}>
            <span className={styles.side}>{prevOption !== undefined && toLabel(prevOption)}</span>
            <strong aria-live="polite">{toLabel(options[index])}</strong>
            <span className={styles.side}>{nextOption !== undefined && toLabel(nextOption)}</span>
          </div>
        </div>

        <button
          type="button"
          aria-label={`${label} 다음`}
          disabled={nextOption === undefined}
          onClick={() => move(nextOption, "next")}
        >
          <ChevronRight size={12} strokeWidth={2.2} />
        </button>
      </div>
    </div>
  );
}

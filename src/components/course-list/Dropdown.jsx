import { useEffect, useId, useRef, useState } from "react";

import cx from "./cx";
import styles from "./Dropdown.module.css";

const ALL_OPTION = { value: "", label: "전체" };
const toOption = (option) => (typeof option === "string" ? { value: option, label: option } : option);

// 누르면 바로 아래로 목록이 펼쳐지는 드롭다운
// - options: 문자열 또는 { value, label } 배열
// - includeAll: 맨 위에 "전체"(값 "") 추가
// - scrollable: 목록이 길면 높이를 제한하고 목록 안에서 스크롤
// - variant="sort": 라벨을 숨긴 작은 정렬 버튼
export default function Dropdown({
  label,
  options,
  value,
  onChange,
  includeAll = true,
  scrollable = false,
  variant = "filter",
}) {
  const items = [...(includeAll ? [ALL_OPTION] : []), ...options.map(toOption)];
  const selectedIndex = Math.max(0, items.findIndex((item) => item.value === value));

  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const rootRef = useRef(null);
  const id = useId();
  const ids = { label: `${id}-label`, button: `${id}-button`, list: `${id}-list` };
  const optionId = (index) => `${id}-option-${index}`;

  useEffect(() => {
    if (!isOpen) return;
    const closeOnOutsideClick = (e) => {
      if (!rootRef.current.contains(e.target)) setIsOpen(false);
    };
    document.addEventListener("mousedown", closeOnOutsideClick);
    return () => document.removeEventListener("mousedown", closeOnOutsideClick);
  }, [isOpen]);

  const open = () => {
    setActiveIndex(selectedIndex);
    setIsOpen(true);
  };

  const select = (item) => {
    onChange(item.value);
    setIsOpen(false);
  };

  const moveActive = (step) => {
    setActiveIndex((index) => Math.min(items.length - 1, Math.max(0, index + step)));
  };

  const handleKeyDown = (e) => {
    const isSelectKey = e.key === "Enter" || e.key === " ";

    if (!isOpen) {
      if (isSelectKey || e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        open();
      }
      return;
    }

    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      moveActive(e.key === "ArrowDown" ? 1 : -1);
    } else if (isSelectKey) {
      e.preventDefault();
      select(items[activeIndex]);
    } else if (e.key === "Escape" || e.key === "Tab") {
      setIsOpen(false);
    }
  };

  return (
    <div ref={rootRef} className={cx(styles.field, variant === "sort" && styles.sort)}>
      <span id={ids.label} className={variant === "sort" ? styles.srOnly : styles.label}>
        {label}
      </span>

      <div className={styles.box}>
        <button
          type="button"
          id={ids.button}
          className={cx(styles.button, isOpen && styles.buttonOpen)}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          aria-labelledby={`${ids.label} ${ids.button}`}
          aria-controls={ids.list}
          aria-activedescendant={isOpen ? optionId(activeIndex) : undefined}
          onClick={() => (isOpen ? setIsOpen(false) : open())}
          onKeyDown={handleKeyDown}
        >
          {items[selectedIndex].label}
        </button>

        {isOpen && (
          <ul
            id={ids.list}
            className={cx(styles.list, scrollable && styles.scrollable)}
            role="listbox"
            aria-labelledby={ids.label}
          >
            {items.map((item, index) => (
              <li
                key={item.value || "all"}
                id={optionId(index)}
                role="option"
                aria-selected={index === selectedIndex}
                className={cx(
                  styles.option,
                  index === selectedIndex && styles.optionSelected,
                  index === activeIndex && styles.optionActive,
                )}
                onMouseEnter={() => setActiveIndex(index)}
                onMouseDown={(e) => e.preventDefault()} // 버튼 포커스 유지
                onClick={() => select(item)}
              >
                {item.label}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

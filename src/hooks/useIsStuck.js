import { useEffect, useState } from "react";

// sticky 요소가 고정됐는지 확인
// sentinelRef: sticky 요소 바로 위에 둔 빈 요소. 이 요소가 top 위로 사라지면 고정된 상태
export default function useIsStuck(sentinelRef, top) {
  const [isStuck, setIsStuck] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => setIsStuck(!entry.isIntersecting && entry.boundingClientRect.top < top),
      { rootMargin: `-${top}px 0px 0px 0px` },
    );
    observer.observe(sentinelRef.current);
    return () => observer.disconnect();
  }, [sentinelRef, top]);

  return isStuck;
}

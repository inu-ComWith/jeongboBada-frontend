// 여러 className을 하나로 합쳐 주는 작은 함수
export default function cx(...classNames) {
  return classNames.filter(Boolean).join(" ");
}

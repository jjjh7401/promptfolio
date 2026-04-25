// 클래스 이름 병합 유틸리티 (shadcn/ui 호환)
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

// @MX:ANCHOR: [AUTO] cn 함수 - 프로젝트 전역에서 사용되는 클래스 병합 핵심 유틸리티
// @MX:REASON: 모든 UI 컴포넌트가 의존하는 fan_in >= 3 함수
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

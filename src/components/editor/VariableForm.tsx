'use client';

// 변수 편집 폼 컴포넌트 — AC-EDITOR-01: default 값을 초기값으로 사용
// 각 변수마다 Label + Input 쌍을 렌더링
import { useTranslations } from 'next-intl';
import { Input } from '@/components/ui/input';
import type { RaycastArg } from '@/lib/prompts/parse-raycast';

interface Props {
  /** 파싱된 Raycast argument 목록 */
  args: RaycastArg[];
  /** 현재 폼 상태값 */
  values: Record<string, string>;
  /** 값 변경 콜백 */
  onChange: (name: string, value: string) => void;
}

export function VariableForm({ args, values, onChange }: Props) {
  const t = useTranslations('detail');

  if (args.length === 0) {
    return (
      <p className="text-sm text-neutral-500 dark:text-neutral-400">
        {t('variables.empty')}
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {args.map((arg) => {
        // AC-EDITOR-01: default가 있으면 초기값으로 사용 → value로 설정
        // placeholder: default가 없을 때 변수명을 placeholder로 표시 (REQ-EDITOR-06)
        const currentValue = values[arg.name] ?? arg.default ?? '';
        const placeholder = arg.default !== undefined ? '' : arg.name;

        return (
          <div key={arg.name} className="flex flex-col gap-1.5">
            {/* 레이블: 변수명을 사용자에게 표시 */}
            <label
              htmlFor={`var-${arg.name}`}
              className="text-sm font-medium text-neutral-700 dark:text-neutral-300"
            >
              {arg.name}
            </label>
            <Input
              id={`var-${arg.name}`}
              aria-label={arg.name}
              value={currentValue}
              placeholder={placeholder}
              onChange={(e) => onChange(arg.name, e.target.value)}
              className="font-mono text-sm"
            />
          </div>
        );
      })}
    </div>
  );
}

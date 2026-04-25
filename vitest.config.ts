// Vitest 설정 파일 — Node 환경, 경로 별칭, 커버리지
import { defineConfig } from 'vitest/config';
import { resolve } from 'path';

export default defineConfig({
  test: {
    // M1은 Node 환경으로 충분 (jsdom 불필요)
    environment: 'node',
    globals: false,
    // server-only 패키지 — Next.js 서버 컴포넌트 전용 가드
    // Vitest node 환경에서는 no-op으로 대체
    alias: {
      'server-only': '/Users/studiox/Desktop/ClaudeCode/Codex-Image/src/__mocks__/server-only.ts',
    },
    include: [
      'src/**/__tests__/**/*.test.ts',
      'scripts/**/__tests__/**/*.test.ts',
    ],
    coverage: {
      provider: 'v8',
      include: [
        'src/lib/prompts/**/*.ts',
        'src/lib/store/**/*.ts',
        'src/lib/utils/uuid.ts',
        // scripts/build-prompt-index.ts는 CLI 래퍼 — 커버리지 제외 (순수 로직은 build-index.ts)
      ],
      exclude: [
        '**/__tests__/**',
        '**/node_modules/**',
      ],
      thresholds: {
        lines: 80,
      },
    },
  },
  resolve: {
    alias: {
      // @/ 경로 별칭
      '@': resolve(__dirname, './src'),
    },
  },
});

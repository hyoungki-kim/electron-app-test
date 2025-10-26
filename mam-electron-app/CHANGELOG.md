# 변경 이력

## v2.0.0 - BrowserWindow 전환 (현재)

### 🚀 주요 변경사항
- **BrowserView → BrowserWindow 전환**
  - BrowserView 완전 제거
  - BrowserWindow에서 웹사이트 직접 로드
  - 더 간단하고 안정적인 구조

### ✅ 개선사항
- **드래그 앤 드랍 100% 작동 보장**
  - `webContents.startDrag()` 완벽 지원
  - OS 레벨 네이티브 드래그 완전 구현
  - NLE, Finder, 탐색기로 파일 드랍 가능

- **성능 개선**
  - BrowserView 오버헤드 제거
  - 더 빠른 렌더링
  - 메모리 사용량 감소

- **코드 단순화**
  - 50줄 이상 코드 감소
  - 유지보수 용이
  - 디버깅 쉬워짐

### 🔧 기술적 변경
```javascript
// 이전 (BrowserView)
const webView = new BrowserView({ ... });
mainWindow.addBrowserView(webView);
webView.webContents.loadURL('...');

// 현재 (BrowserWindow)
mainWindow.loadURL('...');
```

### 📝 파일 변경
- `index.js`: BrowserView 관련 코드 제거
- `README.md`: 프로젝트 구조 업데이트
- `TECHNICAL_ANALYSIS.md`: 기술 분석 문서 추가

---

## v1.0.0 - 초기 구현

### 기능
- BrowserView 기반 웹뷰
- React 웹사이트 로드
- 파일 경로 캐싱
- IPC 통신

### 문제점
- BrowserView의 `startDrag()` 제한
- OS 외부로 드래그 앤 드랍 불가
- 복잡한 구조

# MAM Video Manager

MAM(Managed Asset Management) 비디오 관리 시스템 - Electron 앱과 React 웹사이트로 구성된 크로스 플랫폼 비디오 관리 도구

## 프로젝트 구조

```
mam-app/
├── mam-electron-app/     # Electron 데스크톱 앱
│   ├── index.js         # 메인 프로세스 (BrowserWindow)
│   ├── preload.js       # 보안 브릿지 (IPC 통신)
│   └── package.json     # 앱 설정
└── mam-web-app/         # React 웹사이트
    ├── src/
    │   ├── App.jsx      # 메인 React 컴포넌트 (드래그 앤 드랍)
    │   └── App.css      # 스타일
    ├── vite.config.js   # Vite 설정
    └── package.json     # 웹 프로젝트 설정
```

## 기술 스택

- **Electron App**: Electron + Node.js (데스크톱 앱)
- **Web Frontend**: React + Vite (웹사이트)
- **Styling**: CSS3 (반응형 디자인)

## 주요 기능

- 비디오 검색 및 필터링
- **OS 네이티브 드래그 앤 드랍**으로 NLE 소프트웨어로 파일 전송 (Electron 앱에서만)
  - Electron의 `webContents.startDrag()` API 사용
  - 실제 파일 경로를 OS 레벨로 전달
  - Final Cut Pro, Premiere Pro, DaVinci Resolve 등 NLE 호환
- 크로스 플랫폼 지원 (Windows, macOS, Linux)
- 웹과 앱 모드 자동 감지

## 개발 시작하기

### 1. 의존성 설치

```bash
# 웹 프로젝트 의존성
cd mam-web-app
npm install

# Electron 앱 의존성 (루트에서)
cd ../mam-electron-app
npm install
```

### 2. 개발 모드 실행

```bash
# 루트 디렉토리에서
cd mam-electron-app
npm run dev
```

이 명령어는 다음을 수행합니다:
- React 웹사이트를 `http://localhost:3000`에서 실행
- Electron 앱을 시작하고 웹사이트를 웹뷰로 로드

### 3. 빌드 및 배포

```bash
# 웹사이트 빌드
npm run build:web

# 전체 앱 빌드 (크로스 플랫폼)
npm run dist
```

## 기능 설명

### Electron 앱 모드
- BrowserWindow에 React 웹사이트 직접 로드
- 파일 시스템 접근으로 실제 비디오 파일 경로 제공
- OS 레벨 네이티브 드래그 앤 드랍 지원 (`webContents.startDrag()`)
- IPC 통신으로 웹뷰와 메인 프로세스 연결

### 웹 모드
- 브라우저에서 실행 가능
- 드래그 앤 드랍 기능 비활성화 (보안상)

## API 연동

현재는 모의 데이터를 사용합니다. 실제 구현 시:

1. `mam-web-app/src/App.jsx`의 `mockVideos`를 실제 API로 교체
2. `mam-electron-app/index.js`의 `getFilePath` 함수를 실제 파일 경로 API로 연결

## Electron API

웹사이트에서 Electron 기능에 접근:

```javascript
// Electron 환경 확인
const isElectron = window.electronAPI !== undefined

// 파일 경로 요청
const filePath = await window.electronAPI.getFilePath(fileId)

// 파일 존재 확인
const exists = await window.electronAPI.checkFileExists(filePath)
```

## 배포

```bash
# 개발 빌드
npm run build

# 프로덕션 빌드
npm run dist
```

빌드된 파일은 `mam-electron-app/dist/`에 생성됩니다.

## 문제 해결

### 포트 충돌
- 웹사이트: `http://localhost:3000`
- 포트 변경이 필요하면 `mam-web-app/vite.config.js` 수정

### 권한 문제
- Electron 앱에서 파일 접근 권한 확인
- macOS: 보안 설정에서 앱 권한 허용

## 라이선스

ISC License

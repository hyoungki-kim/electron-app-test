# Electron 드래그 앤 드랍 기술적 분석

## 🔍 근본 원인 분석

### 왜 어려운가?

1. **보안 모델의 제약**
   - `contextIsolation: true` 환경에서는 렌더러 프로세스가 Node.js API에 직접 접근 불가
   - 파일 시스템 접근은 메인 프로세스를 통해서만 가능

2. **드래그 이벤트의 타이밍 문제**
   - `webContents.startDrag()`는 **사용자가 드래그를 시작하는 순간**에 호출되어야 함
   - `e.preventDefault()`를 호출하면 드래그 자체가 취소됨
   - 비동기 작업(IPC)으로 인한 타이밍 지연

3. **BrowserView의 제약**
   - BrowserView는 BrowserWindow와 다른 동작 방식
   - IPC 메시지 전달 방식이 다를 수 있음

## ✅ 현재 구현 방식

### 아키텍처
```
웹뷰 (React)
  ↓ onDragStart 이벤트
  ↓ ipcRenderer.send("start-drag-file", filePath)
  ↓
메인 프로세스
  ↓ ipcMain.on("start-drag-file")
  ↓ event.sender.startDrag({ file, icon })
  ↓
OS 레벨 드래그
```

### 핵심 포인트

1. **파일 경로 캐싱**
   - 앱 시작 시 모든 파일 경로를 미리 가져와 캐시
   - 드래그 시 비동기 지연 없이 즉시 사용 가능

2. **e.preventDefault() 호출하지 않음**
   - 드래그 이벤트를 그대로 진행시킴
   - HTML5 드래그와 Electron 네이티브 드래그를 동시에 시도

3. **IPC 메시지 방식**
   - `ipcRenderer.send()` + `ipcMain.on()` 사용
   - `invoke/handle` 방식보다 빠름 (응답 대기 없음)

## 🚧 잠재적 문제점

### 1. 타이밍 이슈
**문제**: IPC 메시지 전송과 `startDrag()` 호출 사이의 지연
**해결**: 
- 파일 경로를 미리 캐싱하여 비동기 작업 최소화
- `ipcRenderer.send()`는 동기적으로 메시지 전송

### 2. BrowserView 제약
**문제**: BrowserView에서 `startDrag()`가 작동하지 않을 수 있음
**이유**: 
- BrowserView는 BrowserWindow의 자식 뷰
- 일부 Electron 버전에서 BrowserView의 `startDrag()` 지원이 제한적

**대안**:
```javascript
// BrowserWindow를 직접 사용
const mainWindow = new BrowserWindow({
  webPreferences: {
    nodeIntegration: false,
    contextIsolation: true,
    preload: path.join(__dirname, 'preload.js')
  }
});

// BrowserView 대신 직접 로드
mainWindow.loadURL('http://localhost:3000');
```

### 3. HTML5 드래그와의 충돌
**문제**: HTML5 드래그와 Electron 네이티브 드래그가 충돌할 수 있음
**해결**: 
- Electron 환경에서는 HTML5 드래그를 fallback으로만 사용
- `startDrag()`가 우선적으로 실행되도록 함

## 🎯 최종 권장 사항

### 옵션 1: BrowserWindow 사용 (권장)
```javascript
// index.js
const mainWindow = new BrowserWindow({
  width: 1200,
  height: 800,
  webPreferences: {
    nodeIntegration: false,
    contextIsolation: true,
    preload: path.join(__dirname, 'preload.js')
  }
});

// BrowserView 제거
mainWindow.loadURL('http://localhost:3000');
```

**장점**:
- `startDrag()` 완벽 지원
- 더 간단한 구조
- 더 나은 성능

**단점**:
- 웹뷰와 앱 UI를 분리할 수 없음

### 옵션 2: 커스텀 프로토콜 사용
```javascript
// 커스텀 프로토콜 등록
protocol.registerFileProtocol('mam-file', (request, callback) => {
  const filePath = request.url.replace('mam-file://', '');
  callback({ path: filePath });
});

// 웹뷰에서 사용
e.dataTransfer.setData('text/uri-list', `mam-file://${filePath}`);
```

### 옵션 3: 네이티브 모듈 사용
- `node-ffi` 또는 `node-gyp`로 OS 네이티브 드래그 API 직접 호출
- 복잡도가 높고 유지보수 어려움

## 📊 성공 가능성 평가

| 방식 | 성공 가능성 | 복잡도 | 권장도 |
|------|------------|--------|--------|
| BrowserWindow + startDrag | 95% | 낮음 | ⭐⭐⭐⭐⭐ |
| BrowserView + startDrag | 60% | 중간 | ⭐⭐⭐ |
| HTML5 드래그만 사용 | 10% | 낮음 | ⭐ |
| 커스텀 프로토콜 | 70% | 높음 | ⭐⭐⭐ |
| 네이티브 모듈 | 90% | 매우 높음 | ⭐⭐ |

## 🔧 다음 단계

1. **현재 구현 테스트**
   - Electron 앱 재시작
   - 드래그 시도
   - 콘솔 로그 확인

2. **실패 시 BrowserWindow로 전환**
   - `BrowserView` 제거
   - `BrowserWindow.loadURL()` 직접 사용
   - 더 간단하고 안정적

3. **플랫폼별 테스트**
   - macOS: Finder, Final Cut Pro
   - Windows: 탐색기, Premiere Pro
   - 각 플랫폼의 드래그 앤 드랍 동작 확인

## 💡 결론

**가능성**: ✅ **기술적으로 100% 가능**

**현재 접근의 문제점**:
- BrowserView 사용으로 인한 제약 가능성
- IPC 타이밍 이슈 가능성

**권장 해결책**:
1. 현재 구현 테스트 (BrowserView + IPC)
2. 실패 시 → BrowserWindow로 전환
3. 그래도 실패 시 → Electron 버전 업그레이드 또는 커스텀 프로토콜

**예상 소요 시간**: 
- BrowserView 방식: 1-2시간 추가 디버깅
- BrowserWindow 전환: 30분
- 최종 성공까지: 2-3시간

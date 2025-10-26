# Electron 네이티브 드래그 앤 드랍 가이드

## 🔄 변경 사항

### 문제점
HTML5 드래그 앤 드랍 API(`draggable="true"`, `onDragStart`)는 웹 브라우저 내에서만 작동하며, OS 레벨로 실제 파일을 전달할 수 없습니다.
- `dropEffect: none` - 드랍 대상이 파일을 인식하지 못함
- NLE, Finder, 탐색기로 파일 전달 불가

### 해결 방법
Electron의 `webContents.startDrag()` API를 사용하여 OS 네이티브 드래그 앤 드랍 구현

## 🚀 구현 방식

### 1. 웹뷰 (React)
**이전**: HTML5 드래그 이벤트
```jsx
<div draggable={true} onDragStart={handleDragStart}>
```

**변경 후**: 마우스 다운 이벤트
```jsx
<div onMouseDown={handleVideoMouseDown}>
```

사용자가 비디오 아이템을 클릭하면:
1. 파일 경로 요청 (IPC)
2. Electron에 네이티브 드래그 시작 요청
3. OS가 드래그 인식 → NLE/Finder로 드랍 가능

### 2. Electron 메인 프로세스
```javascript
ipcMain.handle("start-native-drag", async (event, filePath) => {
  const senderWebContents = event.sender;
  
  senderWebContents.startDrag({
    file: filePath,  // 실제 파일 경로
    icon: iconPath   // 드래그 아이콘 (선택사항)
  });
});
```

## 📝 사용 방법

### 개발 모드 실행
```bash
# 터미널 1: 웹사이트
cd mam-web-app
npm run dev

# 터미널 2: Electron 앱
cd mam-electron-app
npm run dev:electron
```

### 드래그 앤 드랍 테스트
1. Electron 앱 실행
2. 비디오 아이템 **클릭** (마우스 다운)
3. 콘솔에서 "🚀 네이티브 드래그 시작..." 확인
4. 마우스를 움직여 NLE/Finder로 드래그
5. 파일 드랍 성공!

## 🔍 디버깅 로그

### 성공 시
```
=== 마우스 다운 (드래그 준비) ===
비디오 정보: { id: 1, title: 'Sample Video 1', ... }
파일 경로 요청 중... (fileId: 1)
✅ 받은 파일 경로: /Users/whamma/Movies/demo/143652.mp4
파일 존재 여부: true
🚀 네이티브 드래그 시작...
✅ 네이티브 드래그 시작 성공!
  → 이제 파일을 NLE나 Finder로 드랍할 수 있습니다
```

### 메인 프로세스 (터미널)
```
=== [메인 프로세스] 네이티브 드래그 시작 ===
드래그할 파일: /Users/whamma/Movies/demo/143652.mp4
✅ 네이티브 드래그 시작 성공
```

## ⚠️ 주의사항

### 1. 파일 경로 설정
`mam-electron-app/index.js`의 `filePathMap`에 실제 파일 경로 설정:
```javascript
const filePathMap = {
  1: "/Users/whamma/Movies/demo/143652.mp4",  // ← 실제 파일
  2: "/path/to/video2.mp4",
  3: "/path/to/video3.mp4",
};
```

### 2. 드래그 아이콘 (선택사항)
드래그 시 표시되는 아이콘을 커스터마이징하려면:
```javascript
senderWebContents.startDrag({
  file: filePath,
  icon: "/path/to/custom-icon.png"  // PNG 이미지
});
```

### 3. 플랫폼별 차이
- **macOS**: Finder, NLE 소프트웨어로 드랍 가능
- **Windows**: 탐색기, NLE 소프트웨어로 드랍 가능
- **Linux**: 파일 관리자로 드랍 가능

## 🎯 NLE 호환성

### 테스트된 NLE
- Final Cut Pro (macOS)
- Adobe Premiere Pro (Windows/macOS)
- DaVinci Resolve (Windows/macOS/Linux)
- Avid Media Composer

### 파일 형식
NLE가 지원하는 비디오 형식인지 확인:
- `.mp4`, `.mov`, `.avi`, `.mxf` 등

## 🔧 문제 해결

### 드래그가 시작되지 않음
- 콘솔에서 "네이티브 드래그 시작" 로그 확인
- 파일 경로가 올바른지 확인
- 파일이 실제로 존재하는지 확인

### NLE가 파일을 인식하지 못함
- NLE가 해당 파일 형식을 지원하는지 확인
- 파일 권한 확인 (읽기 권한 필요)
- NLE가 외부 파일 드랍을 허용하는지 확인

### 성능 문제
- 큰 파일(4K 영상 등)은 드래그 시 약간의 지연 가능
- 파일 경로만 전달하므로 실제 파일 복사는 드랍 시 발생

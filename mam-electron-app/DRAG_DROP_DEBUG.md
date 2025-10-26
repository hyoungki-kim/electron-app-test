# 드래그 앤 드랍 디버깅 가이드

## 콘솔 로그 확인 방법

### 1. 터미널 콘솔 (메인 프로세스)
Electron 앱을 실행한 터미널에서 다음 로그를 확인할 수 있습니다:
- `[메인 프로세스] 파일 경로 요청` - IPC 통신 확인
- `[웹뷰 콘솔]` - 웹뷰의 콘솔 로그

### 2. 개발자 도구 (렌더러 프로세스)
Electron 앱이 실행되면 자동으로 개발자 도구가 열립니다:
- 웹뷰의 콘솔에서 드래그 이벤트 확인
- `=== 드래그 시작 ===` 로그 확인
- `=== 드래그 종료 ===` 로그 확인

## 로그 출력 내용

### 드래그 시작 시
```
=== 드래그 시작 ===
비디오 정보: { id: 1, title: 'Sample Video 1', ... }
Electron 환경: true
파일 경로 요청 중... (fileId: 1)
✅ 받은 파일 경로: /Users/whamma/Movies/demo/143652.mp4
파일 존재 여부: true
✅ 드래그 데이터 설정 완료
  - text/plain: /Users/whamma/Movies/demo/143652.mp4
  - application/x-file-path: /Users/whamma/Movies/demo/143652.mp4
  - text/uri-list: file:///Users/whamma/Movies/demo/143652.mp4
```

### 메인 프로세스 (터미널)
```
=== [메인 프로세스] 파일 경로 요청 ===
요청된 fileId: 1
반환할 파일 경로: /Users/whamma/Movies/demo/143652.mp4
파일 존재 여부: true

=== [메인 프로세스] 파일 존재 확인 ===
확인할 경로: /Users/whamma/Movies/demo/143652.mp4
존재 여부: true
```

### 드래그 종료 시
```
=== 드래그 종료 ===
비디오: Sample Video 1
dropEffect: none (또는 copy/move)
```

## 문제 해결

### 파일이 존재하지 않는 경우
```
❌ 파일이 존재하지 않음: /path/to/file.mp4
⚠️ 파일을 찾을 수 없습니다!
```
→ `mam-electron-app/index.js`의 `filePathMap`에서 실제 파일 경로로 수정

### Electron 환경이 아닌 경우
```
⚠️ Electron 환경에서만 드래그 앤 드랍 가능
```
→ 브라우저가 아닌 Electron 앱에서 실행해야 함

### dropEffect가 'none'인 경우
드래그는 성공했지만 드랍 대상이 파일을 받지 못함
→ NLE 소프트웨어가 파일 드랍을 지원하는지 확인
→ 파일 형식이 NLE에서 지원되는지 확인

## 테스트 방법

1. **Electron 앱 실행**
   ```bash
   cd mam-electron-app
   npm run dev:electron
   ```

2. **비디오 아이템 드래그**
   - Sample Video 1을 클릭하고 드래그
   - 개발자 도구 콘솔 확인
   - 터미널 콘솔 확인

3. **드랍 테스트**
   - Finder/탐색기로 드랍
   - NLE 소프트웨어로 드랍
   - dropEffect 값 확인

## 실제 파일 경로 설정

`mam-electron-app/index.js`의 78-82번 줄:
```javascript
const filePathMap = {
  1: "/Users/whamma/Movies/demo/143652.mp4",  // ← 실제 파일 경로
  2: "/path/to/your/video2.mp4",
  3: "/path/to/your/video3.mp4",
};
```

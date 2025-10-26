# Electron 앱 재시작 가이드

## ⚠️ 중요: 메인 프로세스 변경 시 반드시 재시작 필요

### 왜 재시작이 필요한가?
- `index.js` (메인 프로세스)의 변경사항은 **핫 리로드되지 않습니다**
- IPC 핸들러(`ipcMain.handle`)는 앱 시작 시 한 번만 등록됩니다
- 웹뷰(React)는 자동으로 리로드되지만, 메인 프로세스는 수동 재시작 필요

### 변경이 필요한 파일들
- ✅ `mam-web-app/src/App.jsx` - 자동 리로드 (HMR)
- ✅ `mam-web-app/src/App.css` - 자동 리로드 (HMR)
- ❌ `mam-electron-app/index.js` - **수동 재시작 필요**
- ❌ `mam-electron-app/preload.js` - **수동 재시작 필요**

## 🔄 재시작 방법

### 방법 1: 터미널에서 재시작 (권장)
```bash
# 1. Electron 앱이 실행 중인 터미널에서 Ctrl+C로 중지
# 2. 다시 실행
cd mam-electron-app
npm run dev:electron
```

### 방법 2: 앱 창에서 재시작
1. Electron 앱 창을 닫기 (또는 Cmd+Q / Alt+F4)
2. 터미널에서 다시 실행:
   ```bash
   npm run dev:electron
   ```

### 방법 3: 전체 재시작 (문제 해결 시)
```bash
# 모든 프로세스 중지
pkill -f "electron"
pkill -f "vite"

# 웹사이트 재시작
cd mam-web-app
npm run dev &

# Electron 앱 재시작
cd ../mam-electron-app
npm run dev:electron
```

## 🐛 "No handler registered" 오류 해결

### 오류 메시지
```
Error: No handler registered for 'start-native-drag'
```

### 원인
- `index.js`에 IPC 핸들러를 추가했지만 앱을 재시작하지 않음
- 메인 프로세스가 이전 코드로 실행 중

### 해결 방법
1. **Electron 앱 완전히 종료**
   ```bash
   # macOS/Linux
   pkill -f "electron"
   
   # Windows
   taskkill /F /IM electron.exe
   ```

2. **앱 재시작**
   ```bash
   cd mam-electron-app
   npm run dev:electron
   ```

3. **로그 확인**
   터미널에서 다음 로그가 보여야 합니다:
   ```
   Development mode: true
   [웹뷰 콘솔] === 마우스 다운 (드래그 준비) ===
   === [메인 프로세스] 네이티브 드래그 시작 ===
   ```

## 📝 체크리스트

재시작 후 확인할 사항:
- [ ] 터미널에 "Development mode: true" 로그 표시
- [ ] 웹뷰가 정상적으로 로드됨
- [ ] 개발자 도구가 자동으로 열림
- [ ] 비디오 아이템 클릭 시 "마우스 다운" 로그 표시
- [ ] "네이티브 드래그 시작" 로그 표시
- [ ] 에러 메시지 없음

## 🚀 빠른 개발 워크플로우

### 웹뷰(React) 수정 시
- 파일 저장만 하면 자동 리로드 ✅
- Electron 재시작 불필요

### 메인 프로세스 수정 시
1. 파일 저장
2. 터미널에서 `Ctrl+C`
3. `npm run dev:electron` 재실행
4. 약 5초 소요

### 팁: nodemon 사용 (자동 재시작)
```bash
# nodemon 설치
npm install --save-dev nodemon

# package.json에 추가
"dev:electron:watch": "nodemon --watch index.js --watch preload.js --exec 'NODE_ENV=development electron . --dev'"
```

그러면 `index.js` 변경 시 자동으로 재시작됩니다!

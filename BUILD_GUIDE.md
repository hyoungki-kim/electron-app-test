# MAM Electron App - 빌드 가이드

## 개요
이 문서는 MAM Video Manager Electron 앱을 macOS, Windows, Linux에서 빌드하는 방법을 설명합니다.

## 사전 요구사항

### 공통
- Node.js 18 이상
- npm 또는 yarn

### macOS 빌드
- macOS 운영체제 (Intel 또는 Apple Silicon)
- Xcode Command Line Tools

### Windows 빌드
- Windows 10 이상 또는 macOS/Linux (크로스 플랫폼 빌드 가능)
- Wine (macOS/Linux에서 Windows 빌드 시 필요)

### Linux 빌드
- Linux 운영체제 또는 macOS (크로스 플랫폼 빌드 가능)

## 빌드 명령어

### 1. 의존성 설치
```bash
# Electron 앱 의존성 설치
cd mam-electron-app
npm install

# Vue 웹 앱 의존성 설치
cd ../mam-web-app-vue
npm install
```

### 2. 개발 모드 실행
```bash
cd mam-electron-app
npm run dev
```
이 명령어는 Vue 개발 서버와 Electron 앱을 동시에 실행합니다.

### 3. 프로덕션 빌드

#### 모든 플랫폼 (현재 OS용)
```bash
cd mam-electron-app
npm run dist
```

#### macOS 전용
```bash
cd mam-electron-app
npm run dist:mac
```
**출력:**
- `dist/MAM Video Manager-{version}.dmg` - DMG 설치 파일
- `dist/MAM Video Manager-{version}-mac.zip` - ZIP 압축 파일
- Intel (x64) 및 Apple Silicon (arm64) 버전

#### Windows 전용
```bash
cd mam-electron-app
npm run dist:win
```
**출력:**
- `dist/MAM Video Manager Setup {version}.exe` - NSIS 설치 파일
- `dist/MAM Video Manager {version}.exe` - Portable 실행 파일
- 64비트 (x64) 및 32비트 (ia32) 버전

#### Linux 전용
```bash
cd mam-electron-app
npm run dist:linux
```
**출력:**
- `dist/MAM Video Manager-{version}.AppImage` - AppImage 파일
- `dist/mam-video-manager_{version}_amd64.deb` - Debian 패키지
- 64비트 (x64) 버전

## 크로스 플랫폼 빌드

### macOS에서 Windows 빌드
```bash
# Wine 설치 (Homebrew 사용)
brew install --cask wine-stable

# Windows 빌드
cd mam-electron-app
npm run dist:win
```

### macOS에서 Linux 빌드
```bash
# 추가 설정 불필요
cd mam-electron-app
npm run dist:linux
```

### Windows에서 macOS 빌드
**참고:** Windows에서 macOS 빌드는 공식적으로 지원되지 않습니다.

## 빌드 설정 커스터마이징

빌드 설정은 `mam-electron-app/package.json`의 `build` 섹션에서 수정할 수 있습니다.

### 주요 설정

#### Windows NSIS 설치 프로그램
```json
"nsis": {
  "oneClick": false,              // 사용자가 설치 경로 선택 가능
  "allowToChangeInstallationDirectory": true,
  "createDesktopShortcut": true,  // 바탕화면 바로가기 생성
  "createStartMenuShortcut": true, // 시작 메뉴 바로가기 생성
  "shortcutName": "MAM Video Manager"
}
```

#### 아이콘 설정
- macOS: `assets/icon.icns` (512x512 이상)
- Windows: `assets/icon.ico` (256x256 이상)
- Linux: `assets/icon.png` (512x512 이상)

## 트러블슈팅

### 빌드 실패 시
1. `node_modules` 삭제 후 재설치
   ```bash
   rm -rf node_modules package-lock.json
   npm install
   ```

2. 빌드 캐시 삭제
   ```bash
   rm -rf dist
   ```

3. Electron 재설치
   ```bash
   npm install electron@latest --save-dev
   ```

### Windows 빌드 오류 (macOS/Linux)
Wine이 제대로 설치되지 않았을 수 있습니다.
```bash
# macOS
brew reinstall --cask wine-stable

# Linux
sudo apt-get install wine64
```

### 코드 서명 (선택 사항)
프로덕션 배포 시 코드 서명이 권장됩니다.

#### macOS
```bash
export CSC_LINK=/path/to/certificate.p12
export CSC_KEY_PASSWORD=your_password
npm run dist:mac
```

#### Windows
```bash
export CSC_LINK=/path/to/certificate.pfx
export CSC_KEY_PASSWORD=your_password
npm run dist:win
```

## 배포

빌드된 파일은 `mam-electron-app/dist/` 디렉토리에 생성됩니다.

### 파일 크기 최적화
- 불필요한 `node_modules` 제외
- 소스맵 제거 (프로덕션)
- 압축 옵션 활성화

### 자동 업데이트 (선택 사항)
`electron-updater`를 사용하여 자동 업데이트 기능을 추가할 수 있습니다.

## 참고 자료
- [Electron Builder 공식 문서](https://www.electron.build/)
- [Electron 공식 문서](https://www.electronjs.org/)
- [Vue.js 공식 문서](https://vuejs.org/)


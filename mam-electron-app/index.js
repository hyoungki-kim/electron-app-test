const { app, BrowserWindow, ipcMain, nativeImage } = require("electron");
const path = require("path");
const fs = require("fs");

let mainWindow;

function createWindow() {
  // 메인 윈도우 생성 (BrowserView 제거, 직접 로드)
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, "preload.js"),
    },
    title: "MAM Video Manager",
    icon: path.join(__dirname, "assets", "icon.png"), // 추후 아이콘 추가
  });

  // 개발 환경에서는 로컬 웹서버, 프로덕션에서는 빌드된 파일 사용
  const isDev =
    process.env.NODE_ENV === "development" || process.argv.includes("--dev");
  console.log("Development mode:", isDev);

  if (isDev) {
    // BrowserWindow에 직접 로드
    mainWindow.loadURL("http://localhost:3000");
  } else {
    mainWindow.loadFile(path.join(__dirname, "dist/index.html"));
  }

  // 개발자 도구 (개발 환경에서만)
  if (isDev) {
    mainWindow.webContents.openDevTools();
  }

  // 콘솔 로그를 메인 프로세스로 전달
  mainWindow.webContents.on(
    "console-message",
    (event, level, message, line, sourceId) => {
      console.log(`[렌더러 콘솔] ${message}`);
    }
  );

  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}

app.whenReady().then(createWindow);

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

// IPC 핸들러 (드래그 앤 드랍 등 네이티브 기능)
ipcMain.handle("get-file-path", async (event, fileId) => {
  console.log("\n=== [메인 프로세스] 파일 경로 요청 ===");
  console.log("요청된 fileId:", fileId);

  // 실제 구현에서는 웹사이트 API에서 파일 경로 가져오기
  // 실제 파일 경로 매핑
  const filePathMap = {
    1: "/Users/whamma/Movies/demo/143652.mp4",
    2: "/Users/whamma/Movies/demo/G-DRAGON - POWER (Official Video)_20241119.mp4",
    3: "/Users/whamma/Movies/demo/KBS POC TEST_01.mxf",
    4: "/Users/whamma/Movies/demo/KBS POC_02.mp4",
    5: "/Users/whamma/Movies/demo/KBS POC_03.mp4",
    6: "/Users/whamma/Movies/demo/oasis 아퀴니스_20241119.mp4",
  };

  const filePath = filePathMap[fileId] || `/mock/path/to/video-${fileId}.mp4`;
  const resolvedPath = path.resolve(filePath);

  console.log("반환할 파일 경로:", resolvedPath);
  console.log("파일 존재 여부:", fs.existsSync(resolvedPath));

  return resolvedPath;
});

ipcMain.handle("check-file-exists", async (event, filePath) => {
  console.log("\n=== [메인 프로세스] 파일 존재 확인 ===");
  console.log("확인할 경로:", filePath);

  const exists = fs.existsSync(filePath);
  console.log("존재 여부:", exists);

  if (!exists) {
    console.warn("⚠️ 파일을 찾을 수 없습니다!");
  }

  return exists;
});

// 드래그 파일 요청 (IPC 메시지 - send 방식)
ipcMain.on("start-drag-file", (event, filePath) => {
  console.log("\n=== [메인 프로세스] 드래그 파일 요청 (IPC) ===");
  console.log("파일 경로:", filePath);

  // 파일 경로 정규화 (절대 경로로 변환)
  const absolutePath = path.isAbsolute(filePath)
    ? filePath
    : path.resolve(filePath);
  console.log("절대 경로:", absolutePath);

  if (!fs.existsSync(absolutePath)) {
    console.error("❌ 파일이 존재하지 않습니다:", absolutePath);
    console.error("   원본 경로:", filePath);
    return;
  }

  try {
    // 파일 정보 확인
    const stats = fs.statSync(absolutePath);
    console.log("파일 크기:", stats.size, "bytes");
    console.log("파일 타입:", stats.isFile() ? "파일" : "디렉토리");

    // 아이콘 생성 (빈 이미지 대신 실제 파일 아이콘 시도)
    let icon;
    try {
      // macOS에서는 파일의 실제 아이콘을 가져올 수 있음
      icon = nativeImage.createFromPath(absolutePath);
      if (icon.isEmpty()) {
        console.log("파일 아이콘을 가져올 수 없어 빈 아이콘 사용");
        icon = nativeImage.createEmpty();
      }
    } catch (e) {
      console.log("아이콘 생성 실패, 빈 아이콘 사용");
      icon = nativeImage.createEmpty();
    }

    console.log("startDrag 호출 중...");
    console.log("  - file:", absolutePath);
    console.log("  - icon:", icon.isEmpty() ? "empty" : "loaded");

    event.sender.startDrag({
      file: absolutePath,
      icon: icon,
    });

    console.log("✅ startDrag 호출 완료");
    console.log("   → 이제 Finder나 NLE로 드랍하세요");
  } catch (error) {
    console.error("❌ startDrag 실패:", error);
    console.error("에러 스택:", error.stack);
  }
});

// 파일 복사 드래그 핸들러 제거됨

// 네이티브 드래그 앤 드랍 (OS 레벨 - handle 방식, 사용 안 함)
ipcMain.handle("start-native-drag", async (event, filePath) => {
  console.log("\n=== [메인 프로세스] 네이티브 드래그 시작 ===");
  console.log("드래그할 파일:", filePath);

  if (!fs.existsSync(filePath)) {
    console.error("❌ 파일이 존재하지 않습니다:", filePath);
    return { success: false, error: "File not found" };
  }

  try {
    // 드래그를 시작한 웹뷰 찾기
    const senderWebContents = event.sender;

    console.log("startDrag 호출 중...");

    // 드래그 아이콘 생성 (빈 이미지 또는 파일 아이콘)
    // 64x64 투명 PNG 생성
    const icon = nativeImage.createEmpty();

    // 또는 실제 파일의 아이콘을 가져올 수도 있음
    // const icon = nativeImage.createFromPath(filePath);

    // Electron의 네이티브 드래그 시작
    senderWebContents.startDrag({
      file: filePath,
      icon: icon,
    });

    console.log("✅ 네이티브 드래그 시작 성공");
    return { success: true };
  } catch (error) {
    console.error("❌ 네이티브 드래그 실패:", error);
    console.error("에러 스택:", error.stack);
    return { success: false, error: error.message };
  }
});

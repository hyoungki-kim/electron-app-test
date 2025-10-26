const { contextBridge, ipcRenderer } = require("electron");

// 웹뷰와 메인 프로세스 간 안전한 통신 브릿지
contextBridge.exposeInMainWorld("electronAPI", {
  // 파일 경로 요청
  getFilePath: (fileId) => ipcRenderer.invoke("get-file-path", fileId),

  // 파일 존재 확인
  checkFileExists: (filePath) =>
    ipcRenderer.invoke("check-file-exists", filePath),

  // 드래그 파일 요청 (파일 참조 전달 - NLE용)
  startDragFile: (filePath) => {
    ipcRenderer.send("start-drag-file", filePath);
  },

  // 플랫폼 정보
  platform: process.platform,

  // 앱 버전
  appVersion: process.env.npm_package_version,
});

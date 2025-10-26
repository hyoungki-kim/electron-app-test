<template>
  <div class="app">
    <header class="app-header">
      <h1>MAM Video Manager</h1>
      <p class="subtitle">
        {{ isElectron ? "Electron 앱 모드" : "웹 브라우저 모드" }} - 비디오 검색
        및 관리
      </p>
    </header>

    <main class="app-main">
      <div class="search-section">
        <form @submit.prevent="handleSearch" class="search-form">
          <input
            type="text"
            placeholder="비디오 검색..."
            v-model="searchTerm"
            class="search-input"
          />
          <button type="submit" class="search-button" :disabled="isLoading">
            {{ isLoading ? "검색 중..." : "검색" }}
          </button>
        </form>
      </div>

      <div class="results-section">
        <h2>검색 결과 ({{ videos.length }}개)</h2>

        <div v-if="videos.length === 0" class="no-results">
          검색 결과가 없습니다.
        </div>

        <div v-else class="video-grid">
          <div
            v-for="video in videos"
            :key="video.id"
            class="video-item"
            :draggable="isDraggable(video)"
            @dragstart="handleVideoDragStart($event, video)"
          >
            <div class="video-thumbnail">
              <div class="thumbnail-placeholder">📹 {{ video.title }}</div>
            </div>
            <div class="video-info">
              <h3 class="video-title">{{ video.title }}</h3>
              <div class="video-meta">
                <span>⏱️ {{ video.duration }}</span>
                <span>📦 {{ video.size }}</span>
              </div>
              <div
                v-if="isElectron && filePathCache[video.id]"
                class="drag-hint"
              >
                드래그하여 NLE로 이동
              </div>
              <div
                v-if="!isElectron"
                class="drag-hint"
                style="background: rgba(255, 0, 0, 0.1); color: red"
              >
                ⚠️ 브라우저 모드 - Electron 앱에서 실행하세요
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from "vue";

const searchTerm = ref("");
const videos = ref([]);
const isLoading = ref(false);
const filePathCache = ref({});

// Electron 환경 감지
const isElectron = computed(() => window.electronAPI !== undefined);

// 모의 비디오 데이터
const mockVideos = [
  {
    id: 1,
    title: "143652.mp4",
    duration: "02:30",
    size: "700MB",
    path: "/Users/whamma/Movies/demo/143652.mp4",
  },
  {
    id: 2,
    title: "G-DRAGON - POWER",
    duration: "03:15",
    size: "84MB",
    path: "/Users/whamma/Movies/demo/G-DRAGON - POWER (Official Video)_20241119.mp4",
  },
  {
    id: 3,
    title: "KBS POC TEST_01.mxf",
    duration: "05:20",
    size: "144MB",
    path: "/Users/whamma/Movies/demo/KBS POC TEST_01.mxf",
  },
  {
    id: 4,
    title: "KBS POC_02.mp4",
    duration: "01:45",
    size: "59MB",
    path: "/Users/whamma/Movies/demo/KBS POC_02.mp4",
  },
  {
    id: 5,
    title: "KBS POC_03.mp4",
    duration: "01:45",
    size: "59MB",
    path: "/Users/whamma/Movies/demo/KBS POC_03.mp4",
  },
  {
    id: 6,
    title: "oasis 아퀴니스",
    duration: "01:45",
    size: "59MB",
    path: "/Users/whamma/Movies/demo/oasis 아퀴니스_20241119.mp4",
  },
];

// 검색어 변경 감지
watch(searchTerm, (newTerm) => {
  if (newTerm.trim() === "") {
    videos.value = mockVideos;
  } else {
    videos.value = mockVideos.filter((video) =>
      video.title.toLowerCase().includes(newTerm.toLowerCase())
    );
  }
});

// 파일 경로 미리 캐싱
onMounted(async () => {
  // 초기 비디오 목록 설정
  videos.value = mockVideos;

  if (!isElectron.value) return;

  const cache = {};
  for (const video of mockVideos) {
    try {
      const filePath = await window.electronAPI.getFilePath(video.id);
      cache[video.id] = filePath;
    } catch (error) {
      console.error(`파일 경로 캐싱 실패 (ID: ${video.id}):`, error);
    }
  }
  filePathCache.value = cache;
  console.log("✅ 파일 경로 캐싱 완료:", cache);
});

const handleSearch = () => {
  isLoading.value = true;
  // 모의 API 호출
  setTimeout(() => {
    isLoading.value = false;
  }, 500);
};

const isDraggable = (video) => {
  const hasFilePath = filePathCache.value[video.id] !== undefined;
  return isElectron.value && hasFilePath;
};

const handleVideoDragStart = (e, video) => {
  console.log("=== 드래그 시작 ===");
  console.log("비디오 정보:", video);

  if (!isElectron.value) {
    console.warn("⚠️ Electron 환경에서만 드래그 앤 드랍 가능");
    e.preventDefault();
    return;
  }

  // 캐시된 파일 경로 가져오기
  const filePath = filePathCache.value[video.id];

  if (!filePath) {
    console.error("❌ 파일 경로가 캐시되지 않음:", video.id);
    e.preventDefault();
    return;
  }

  console.log("✅ 캐시된 파일 경로:", filePath);
  console.log("🚀 파일 참조 드래그 시작...");

  // 파일 참조 전달 (NLE용)
  window.electronAPI.startDragFile(filePath);

  // HTML5 드래그도 설정 (fallback)
  e.dataTransfer.setData("text/plain", filePath);
  e.dataTransfer.setData("text/uri-list", `file://${filePath}`);
  e.dataTransfer.effectAllowed = "copy";

  console.log("✅ 드래그 준비 완료");
};
</script>

<style scoped>
* {
  box-sizing: border-box;
}

.app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.app-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 1.5rem 2rem;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.app-header h1 {
  margin: 0;
  font-size: 1.8rem;
  font-weight: 600;
}

.subtitle {
  margin: 0.5rem 0 0 0;
  opacity: 0.9;
  font-size: 0.9rem;
}

.app-main {
  flex: 1;
  padding: 2rem;
  max-width: 1200px;
  margin: 0 auto;
  width: 100%;
}

.search-section {
  margin-bottom: 2rem;
}

.search-form {
  display: flex;
  gap: 1rem;
  max-width: 600px;
  margin: 0 auto;
}

.search-input {
  flex: 1;
  padding: 0.75rem 1rem;
  border: 2px solid #e1e5e9;
  border-radius: 8px;
  font-size: 1rem;
  transition: border-color 0.3s;
}

.search-input:focus {
  outline: none;
  border-color: #667eea;
}

.search-button {
  padding: 0.75rem 1.5rem;
  background: #667eea;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  cursor: pointer;
  transition: background 0.3s;
}

.search-button:hover:not(:disabled) {
  background: #5a6fd8;
}

.search-button:disabled {
  background: #ccc;
  cursor: not-allowed;
}

.results-section h2 {
  text-align: center;
  margin-bottom: 1.5rem;
  color: #333;
}

.video-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 1.5rem;
}

.video-item {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transition: transform 0.3s, box-shadow 0.3s;
  cursor: pointer;
  user-select: none;
  position: relative;
  z-index: 1;
}

.video-item[draggable="true"] {
  cursor: grab;
}

.video-item[draggable="true"]:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.15);
}

.video-item[draggable="true"]:active {
  cursor: grabbing;
  transform: scale(0.98);
}

.video-thumbnail {
  height: 160px;
  background: linear-gradient(45deg, #f0f0f0, #e0e0e0);
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}

.thumbnail-placeholder {
  font-size: 3rem;
  color: #666;
}

.video-info {
  padding: 1rem;
}

.video-title {
  margin: 0 0 0.5rem 0;
  font-size: 1.1rem;
  font-weight: 600;
  color: #333;
}

.video-meta {
  display: flex;
  gap: 1rem;
  font-size: 0.85rem;
  color: #666;
  margin-bottom: 0.5rem;
}

.drag-hint {
  font-size: 0.75rem;
  color: #667eea;
  font-style: italic;
  text-align: center;
  padding: 0.25rem;
  background: rgba(102, 126, 234, 0.1);
  border-radius: 4px;
  margin-top: 0.5rem;
}

.no-results {
  text-align: center;
  padding: 3rem;
  color: #666;
  font-size: 1.1rem;
}

@media (max-width: 768px) {
  .app-main {
    padding: 1rem;
  }

  .search-form {
    flex-direction: column;
  }

  .video-grid {
    grid-template-columns: 1fr;
  }
}
</style>

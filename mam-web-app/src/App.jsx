import { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [searchTerm, setSearchTerm] = useState('')
  const [videos, setVideos] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [filePathCache, setFilePathCache] = useState({})

  // Electron 환경 감지
  const isElectron = window.electronAPI !== undefined

  // 모의 비디오 데이터 (실제로는 API에서 가져옴)
  const mockVideos = [
    { id: 1, title: '143652.mp4', duration: '02:30', size: '700MB', path: '/Users/whamma/Movies/demo/143652.mp4' },
    { id: 2, title: 'G-DRAGON - POWER', duration: '03:15', size: '84MB', path: '/Users/whamma/Movies/demo/G-DRAGON - POWER (Official Video)_20241119.mp4' },
    { id: 3, title: 'KBS POC TEST_01.mxf', duration: '05:20', size: '144MB', path: '/Users/whamma/Movies/demo/KBS POC TEST_01.mxf' },
    { id: 4, title: 'KBS POC_02.mp4', duration: '01:45', size: '59MB', path: '/Users/whamma/Movies/demo/KBS POC_02.mp4' },
    { id: 5, title: 'KBS POC_03.mp4', duration: '01:45', size: '59MB', path: '/Users/whamma/Movies/demo/KBS POC_03.mp4' },
    { id: 6, title: 'oasis 아퀴니스', duration: '01:45', size: '59MB', path: '/Users/whamma/Movies/demo/oasis 아퀴니스_20241119.mp4' },
  ]

  useEffect(() => {
    if (searchTerm.trim() === '') {
      setVideos(mockVideos)
    } else {
      const filtered = mockVideos.filter(video =>
        video.title.toLowerCase().includes(searchTerm.toLowerCase())
      )
      setVideos(filtered)
    }
  }, [searchTerm])

  // 파일 경로 미리 캐싱
  useEffect(() => {
    if (!isElectron) return

    const cacheFilePaths = async () => {
      const cache = {}
      for (const video of mockVideos) {
        try {
          const filePath = await window.electronAPI.getFilePath(video.id)
          cache[video.id] = filePath
        } catch (error) {
          console.error(`파일 경로 캐싱 실패 (ID: ${video.id}):`, error)
        }
      }
      setFilePathCache(cache)
      console.log('✅ 파일 경로 캐싱 완료:', cache)
    }

    cacheFilePaths()
  }, [isElectron])

  const handleSearch = (e) => {
    e.preventDefault()
    setIsLoading(true)
    // 모의 API 호출
    setTimeout(() => {
      setIsLoading(false)
    }, 500)
  }

  const handleVideoDragStart = (e, video) => {
    console.log('=== 드래그 시작 ===')
    console.log('비디오 정보:', video)

    if (!isElectron) {
      console.warn('⚠️ Electron 환경에서만 드래그 앤 드랍 가능')
      e.preventDefault()
      return
    }

    // 캐시된 파일 경로 가져오기
    const filePath = filePathCache[video.id]
    
    if (!filePath) {
      console.error('❌ 파일 경로가 캐시되지 않음:', video.id)
      e.preventDefault()
      return
    }

    console.log('✅ 캐시된 파일 경로:', filePath)
    console.log('🚀 파일 참조 드래그 시작...')
    
    // 파일 참조 전달 (NLE용)
    window.electronAPI.startDragFile(filePath)
    
    // HTML5 드래그도 설정 (fallback)
    e.dataTransfer.setData('text/plain', filePath)
    e.dataTransfer.setData('text/uri-list', `file://${filePath}`)
    e.dataTransfer.effectAllowed = 'copy'
    
    console.log('✅ 드래그 준비 완료')
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>MAM Video Manager</h1>
        <p className="subtitle">
          {isElectron ? 'Electron 앱 모드' : '웹 브라우저 모드'} - 비디오 검색 및 관리
        </p>
      </header>

      <main className="app-main">
        <div className="search-section">
          <form onSubmit={handleSearch} className="search-form">
            <input
              type="text"
              placeholder="비디오 검색..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
            <button type="submit" className="search-button" disabled={isLoading}>
              {isLoading ? '검색 중...' : '검색'}
            </button>
          </form>
        </div>

        <div className="results-section">
          <h2>검색 결과 ({videos.length}개)</h2>

          {videos.length === 0 ? (
            <div className="no-results">
              검색 결과가 없습니다.
            </div>
          ) : (
            <div className="video-grid">
              {videos.map(video => {
                const hasFilePath = filePathCache[video.id] !== undefined
                const isDraggable = isElectron && hasFilePath
                
                return (
                  <div
                    key={video.id}
                    className="video-item"
                    draggable={isDraggable ? 'true' : 'false'}
                    onDragStart={(e) => handleVideoDragStart(e, video)}
                  >
                    <div className="video-thumbnail">
                      <div className="thumbnail-placeholder">
                        📹 {video.title}
                      </div>
                    </div>
                    <div className="video-info">
                      <h3 className="video-title">{video.title}</h3>
                      <div className="video-meta">
                        <span>⏱️ {video.duration}</span>
                        <span>📦 {video.size}</span>
                      </div>
                      {isElectron && filePathCache[video.id] && (
                        <div className="drag-hint">
                          드래그하여 NLE로 이동
                        </div>
                      )}
                      {!isElectron && (
                        <div className="drag-hint" style={{background: 'rgba(255,0,0,0.1)', color: 'red'}}>
                          ⚠️ 브라우저 모드 - Electron 앱에서 실행하세요
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

export default App

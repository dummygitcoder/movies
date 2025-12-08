import { useEffect, useRef } from 'react';

function VideoPlayer({ src, is360 = false, onReady }) {
  const videoRef = useRef(null);
  const playerRef = useRef(null);

  useEffect(() => {
    if (!videoRef.current || !window.videojs) return;

    // Initialize player
    const player = window.videojs(videoRef.current, {
      controls: true,
      responsive: true,
      fluid: true,
      playbackRates: [0.5, 1, 1.25, 1.5, 2],
    });

    // Enable VR mode if needed
    if (is360 && window.videojs && window.videojs.getPlugin) {
      try {
        player.vr({ projection: '360' });
      } catch (error) {
        console.warn('VR plugin not available:', error);
      }
    }

    playerRef.current = player;

    // Set source when ready
    player.ready(() => {
      if (src) {
        player.src({ src, type: 'video/mp4' });
      }
      if (onReady) onReady(player);
    });

    // Cleanup
    return () => {
      if (playerRef.current) {
        playerRef.current.dispose();
      }
    };
  }, [is360, onReady]);

  useEffect(() => {
    if (playerRef.current && src) {
      playerRef.current.src({ src, type: 'video/mp4' });
    }
  }, [src]);

  return (
    <div className="video-player-container">
      <video
        ref={videoRef}
        className="video-js vjs-default-skin"
        playsInline
      />
    </div>
  );
}

export default VideoPlayer;


import React, { useEffect, useRef } from 'react';

function VideoPlayer({ src, is360 = false }) {
  const videoRef = useRef(null);
  const playerRef = useRef(null);

  useEffect(() => {
    let checkInterval;
    
    function initializePlayer() {
      if (!videoRef.current || !window.videojs) return;

      // Dispose existing player if any
      if (playerRef.current) {
        playerRef.current.dispose();
        playerRef.current = null;
      }

      const videojs = window.videojs;
      const player = videojs(videoRef.current, {
        controls: true,
        responsive: true,
        fluid: true,
        playbackRates: [0.5, 1, 1.25, 1.5, 2],
        html5: {
          vhs: {
            overrideNative: true
          },
          nativeVideoTracks: false,
          nativeAudioTracks: false,
          nativeTextTracks: false
        }
      });
      
      // Set source when player is ready
      player.ready(() => {
        console.log('Player ready, setting source:', src);
        if (src) {
          player.src({
            type: 'video/mp4',
            src: src
          });
        }
      });
      
      // Add error handling
      player.on('error', (error) => {
        const errorDetails = player.error();
        console.error('Video player error:', error);
        console.error('Video source:', src);
        console.error('Error code:', errorDetails?.code);
        console.error('Error message:', errorDetails?.message);
      });
      
      player.on('loadstart', () => {
        console.log('Video loading started:', src);
      });
      
      player.on('canplay', () => {
        console.log('Video can play:', src);
      });
      
      player.on('loadedmetadata', () => {
        console.log('Video metadata loaded, duration:', player.duration());
      });

      // Initialize VR plugin if 360 video
      if (is360) {
        player.ready(() => {
          if (player.vr) {
            player.vr({
              projection: '360',
              forceCardboard: false,
            });
          } else {
            console.warn('VR plugin not loaded. Make sure videojs-vr is included.');
          }
        });
      }

      playerRef.current = player;
    }

    if (!window.videojs) {
      // Wait for videojs to load from CDN
      checkInterval = setInterval(() => {
        if (window.videojs) {
          clearInterval(checkInterval);
          initializePlayer();
        }
      }, 100);
    } else {
      initializePlayer();
    }

    return () => {
      if (checkInterval) {
        clearInterval(checkInterval);
      }
      if (playerRef.current) {
        playerRef.current.dispose();
        playerRef.current = null;
      }
    };
  }, [src, is360]);

  return (
    <div data-vjs-player style={{ width: '100%', maxWidth: '100%' }}>
      <video
        ref={videoRef}
        className="video-js vjs-big-play-centered vjs-default-skin"
        playsInline
        preload="auto"
      />
    </div>
  );
}

export default VideoPlayer;


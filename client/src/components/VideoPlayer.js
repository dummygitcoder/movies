import React, { useEffect, useRef } from 'react';

function VideoPlayer({ src, is360 = false }) {
  const videoRef = useRef(null);
  const playerRef = useRef(null);

  useEffect(() => {
    let checkInterval;
    let mounted = true;
    
    function initializePlayer() {
      // Check if element is in DOM
      if (!videoRef.current || !window.videojs) return;
      if (!document.body.contains(videoRef.current)) {
        console.warn('Video element not in DOM yet, waiting...');
        return;
      }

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

    // Wait for DOM to be ready and videojs to load
    const initTimeout = setTimeout(() => {
      if (!window.videojs) {
        // Wait for videojs to load from CDN
        checkInterval = setInterval(() => {
          if (window.videojs && videoRef.current && document.body.contains(videoRef.current)) {
            clearInterval(checkInterval);
            initializePlayer();
          }
        }, 100);
      } else {
        // Check if element is in DOM before initializing
        if (videoRef.current && document.body.contains(videoRef.current)) {
          initializePlayer();
        } else {
          // Retry after a short delay
          setTimeout(() => {
            if (videoRef.current && document.body.contains(videoRef.current)) {
              initializePlayer();
            }
          }, 200);
        }
      }
    }, 50);

    return () => {
      clearTimeout(initTimeout);
      if (checkInterval) {
        clearInterval(checkInterval);
      }
      if (playerRef.current) {
        playerRef.current.dispose();
        playerRef.current = null;
      }
    };

    return () => {
      mounted = false;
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


import React, { useState, useRef, useCallback } from 'react';
import './CassettePlayer.css';

type PlayerState = 'stop' | 'play' | 'record' | 'fastforward' | 'rewind';

const CassettePlayer: React.FC = () => {
  const [playerState, setPlayerState] = useState<PlayerState>('stop');
  const [isAtBeginning, setIsAtBeginning] = useState(true);
  const [isHoldingPlay, setIsHoldingPlay] = useState(false);
  
  const stopClickTimer = useRef<NodeJS.Timeout | null>(null);
  const stopClickCount = useRef(0);
  const playHoldTimer = useRef<NodeJS.Timeout | null>(null);

  // Create rewind sound effect
  const playRewindSound = useCallback(() => {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    // Create a descending rewind sound
    oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(200, audioContext.currentTime + 0.6);
    
    gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.6);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.6);
  }, []);

  const handleStopClick = useCallback(() => {
    stopClickCount.current += 1;
    
    if (stopClickCount.current === 1) {
      // First click - stop playback
      if (playerState !== 'stop') {
        setPlayerState('stop');
        setIsAtBeginning(false); // Not at beginning, just stopped
      }
      
      // Wait for potential second click
      stopClickTimer.current = setTimeout(() => {
        stopClickCount.current = 0;
      }, 400); // 400ms window for double click
      
    } else if (stopClickCount.current === 2) {
      // Second click - rewind to beginning
      setPlayerState('rewind');
      setIsAtBeginning(true);
      
      // Play rewind sound
      playRewindSound();
      
      // Show rewind animation briefly, then stop
      setTimeout(() => {
        setPlayerState('stop');
      }, 800);
      
      // Clear timer and reset
      if (stopClickTimer.current) {
        clearTimeout(stopClickTimer.current);
      }
      stopClickCount.current = 0;
    }
  }, [playerState, playRewindSound]);

  const handlePlayMouseDown = useCallback(() => {
    if (playerState !== 'record') {
      setPlayerState('play');
      
      // Start hold timer for fast forward
      playHoldTimer.current = setTimeout(() => {
        setIsHoldingPlay(true);
        setPlayerState('fastforward');
      }, 500); // Hold for 500ms to trigger fast forward
    }
  }, [playerState]);

  const handlePlayMouseUp = useCallback(() => {
    // Clear hold timer
    if (playHoldTimer.current) {
      clearTimeout(playHoldTimer.current);
    }
    
    // If was holding for fast forward, go back to normal play
    if (isHoldingPlay) {
      setIsHoldingPlay(false);
      setPlayerState('play');
    }
  }, [isHoldingPlay]);

  const handleRecordClick = useCallback(() => {
    if (playerState === 'record') {
      setPlayerState('stop');
    } else {
      setPlayerState('record');
      setIsAtBeginning(false);
    }
  }, [playerState]);

  return (
    <div className="cassette-player">
      <div className="cassette-body">
        {/* Speaker grille */}
        <div className="speaker-grille">
          {Array.from({ length: 84 }).map((_, i) => (
            <div key={i} className="speaker-dot" />
          ))}
        </div>

        {/* Cassette window */}
        <div className="cassette-window">
          <div className="cassette-compartment">
            {/* Tape wheels */}
            <div className="tape-wheels">
              <div className={`wheel left-wheel ${playerState}`}>
                <div className="wheel-inner">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <div key={i} className="wheel-spoke" />
                  ))}
                </div>
              </div>
              
              <div className="tape-label">
                <div className="brand-text">CLEAR VOICE</div>
                <div className="brand-text red">PLUS</div>
                <div className="model-text">MICROCASSETTE</div>
                <div className="model-text">CORDER M-470</div>
              </div>

              <div className={`wheel right-wheel ${playerState}`}>
                <div className="wheel-inner">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <div key={i} className="wheel-spoke" />
                  ))}
                </div>
              </div>
            </div>

            {/* Tape */}
            <div className="tape-strip" />
          </div>
        </div>

      {/* Control buttons - vertical stack on right */}
      <div className="control-panel">
        <button 
          className={`control-btn play ${(playerState === 'play' || playerState === 'fastforward') ? 'active' : ''} ${isHoldingPlay ? 'holding' : ''}`}
          onMouseDown={handlePlayMouseDown}
          onMouseUp={handlePlayMouseUp}
          onTouchStart={handlePlayMouseDown}
          onTouchEnd={handlePlayMouseUp}
        >
          <div className="play-icon">{isHoldingPlay ? '⏩' : '▶'}</div>
        </button>

        <button 
          className={`control-btn stop ${playerState === 'stop' ? 'active' : ''}`}
          onClick={handleStopClick}
        >
          <div className="stop-icon">⏹</div>
        </button>

        <button 
          className={`control-btn record ${playerState === 'record' ? 'active' : ''}`}
          onClick={handleRecordClick}
        >
          <div className="record-icon">⏺</div>
        </button>

        <button 
          className={`control-btn delete`}
          onClick={() => console.log('Delete clicked')}
        >
          <div className="delete-icon">🗑</div>
        </button>

        <button 
          className={`control-btn save`}
          onClick={() => console.log('Save to database clicked')}
        >
          <div className="save-icon">💾</div>
        </button>
      </div>
      </div>

      {/* Status indicator */}
      <div className="status-display">
        {playerState === 'stop' && isAtBeginning && 'READY'}
        {playerState === 'stop' && !isAtBeginning && 'STOPPED'}
        {playerState === 'play' && !isHoldingPlay && 'PLAYING'}
        {playerState === 'play' && isHoldingPlay && 'FAST FORWARD'}
        {playerState === 'fastforward' && 'CHIPMUNK MODE'}
        {playerState === 'rewind' && 'REWINDING'}
        {playerState === 'record' && 'RECORDING'}
      </div>
    </div>
  );
};

export default CassettePlayer;
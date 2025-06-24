"use client"
import { useState, useRef } from 'react';
import { FaPlay, FaPause } from 'react-icons/fa';

const VoiceMessage = ({ src, userProfilePicture, replyIcon, isReply = false }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef(null);

  const togglePlayback = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  const handleEnded = () => setIsPlaying(false);

  const barCount = 35;
  const waveform = Array.from({ length: barCount }, (_, i) => (
    <div
      key={i}
      className={`w-[2px] rounded-full bg-white inline-block mx-[1px]`}
      style={{ height: `${5 + Math.random() * 25}px` }}
    />
  ));

  return (
    <div className={`flex items-center gap-3 p-3 rounded-lg bg-[#0D0D0D] w-[250px] mb-2 mx-2 relative`}>
        {!isReply && replyIcon()}
        <button onClick={togglePlayback} className="text-white">{isPlaying ? <FaPause /> : <FaPlay />}</button>
        <div className="flex items-end h-10 overflow-hidden">{waveform}</div>
        <audio ref={audioRef} src={src} onEnded={handleEnded} preload="metadata" className="hidden"/>
        <img src={userProfilePicture} alt="User profile" className='sm:w-8 w-6 sm:h-8 h-6 rounded-full border-2 border-[#2B2B2B]' />
    </div>
  );
};

export default VoiceMessage;
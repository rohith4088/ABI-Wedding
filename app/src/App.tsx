import { useState, useRef, useEffect } from 'react';
import { motion, useScroll, useTransform, AnimatePresence, useMotionValueEvent } from 'framer-motion';
import { Calendar, MapPin, Clock, Volume2, VolumeX, CalendarPlus, ChevronDown } from 'lucide-react';
import './App.css';

function App() {
  const [isVideoLoaded, setIsVideoLoaded] = useState(false);
  const [hasEntered, setHasEntered] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const targetDate = new Date("2026-09-19T18:00:00").getTime();
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0
  });

  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date().getTime();
      const difference = targetDate - now;

      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
          minutes: Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60)),
          seconds: Math.floor((difference % (1000 * 60)) / 1000)
        });
      } else {
        clearInterval(interval);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Fallback for mobile: iOS Safari sometimes refuses to load video data until user interaction.
  // This ensures the button appears after 2.5 seconds regardless.
  useEffect(() => {
    const timer = setTimeout(() => setIsVideoLoaded(true), 2500);
    return () => clearTimeout(timer);
  }, []);

  // Auto-scroll to details after 5 seconds of entering
  useEffect(() => {
    if (hasEntered) {
      const timer = setTimeout(() => {
        // Only auto-scroll if they are still at the top
        if (window.scrollY < 100) {
          document.getElementById('details')?.scrollIntoView({ behavior: 'smooth' });
        }
      }, 10000);
      return () => clearTimeout(timer);
    }
  }, [hasEntered]);

  const { scrollYProgress } = useScroll();
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '50%']);
  
  // Fade volume from 1 to 0 as user scrolls down the first 30% of the page
  const volumeRange = useTransform(scrollYProgress, [0, 0.3], [1, 0]);
  
  useMotionValueEvent(volumeRange, "change", (latest) => {
    if (videoRef.current && !isMuted) {
      videoRef.current.volume = latest;
    }
  });

  const handleEnter = () => {
    setHasEntered(true);
    if (videoRef.current) {
      videoRef.current.muted = false;
      videoRef.current.play().catch(e => console.error("Autoplay failed:", e));
      videoRef.current.volume = volumeRange.get();
    }
  };

  // Handle unmuting the video
  const toggleMute = () => {
    if (videoRef.current) {
      const nextMuted = !isMuted;
      videoRef.current.muted = nextMuted;
      // Reset volume to current scroll position volume when unmuting
      if (!nextMuted) {
        videoRef.current.volume = volumeRange.get();
      }
      setIsMuted(nextMuted);
    }
  };

  const images = [
    { src: '/YCM02648.jpg', class: 'img-1' },
    { src: '/YCM02891.jpg', class: 'img-2' },
    { src: '/YCM02972.jpg', class: 'img-3' },
    { src: '/YCM03698.jpg', class: 'img-4' },
    { src: '/YCM03704.jpg', class: 'img-5' },
  ];

  const fadeInUp: any = {
    hidden: { opacity: 0, y: 40 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: "easeOut" } }
  };

  const calendarUrl = "https://calendar.google.com/calendar/render?action=TEMPLATE&text=Abijeet+%26+Parvathy's+Wedding+Reception&dates=20260919T130000Z/20260919T180000Z&details=Join+us+in+celebrating+the+wedding+reception+of+Abijeet+and+Parvathy.&location=Aayana+Greens,+Bengaluru";

  return (
    <div className="app-container">
      {/* Loading Screen / Enter Button */}
      <AnimatePresence>
        {!hasEntered && (
          <motion.div 
            className="loader-screen"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2, ease: "easeInOut" }}
          >
            {!isVideoLoaded ? (
              <motion.div 
                className="loader-monogram"
                animate={{ opacity: [0.4, 1, 0.4] }}
                transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
              >
                A & P
              </motion.div>
            ) : (
              <motion.button
                className="enter-btn glass-panel"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
                onClick={handleEnter}
              >
                Tap to Open Invitation
              </motion.button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Navigation */}
      <motion.nav 
        className="floating-nav glass-panel"
        initial={{ opacity: 0, y: -20, x: "-50%" }}
        animate={{ opacity: hasEntered ? 1 : 0, y: hasEntered ? 0 : -20, x: "-50%" }}
        transition={{ duration: 1, delay: 1 }}
      >
        <a href="#home">Home</a>
        <a href="#details">Details</a>
        <a href="#gallery">Gallery</a>
      </motion.nav>

      {/* Hero Section */}
      <section className="hero" id="home">
        <motion.div className="hero-overlay-bg" style={{ y }} />
        <video 
          ref={videoRef}
          className="hero-video" 
          preload="auto"
          autoPlay={false} 
          loop 
          muted={!hasEntered || isMuted}
          playsInline
          onCanPlayThrough={() => setIsVideoLoaded(true)}
          // Fallback if event doesn't fire fast enough
          onLoadedData={() => setTimeout(() => setIsVideoLoaded(true), 1000)}
        >
          <source src="/background.mp4" type="video/mp4" />
        </video>
        
        <div className="hero-overlay"></div>
        
        {/* Audio Toggle Button */}
        <button className="audio-btn glass-panel" onClick={toggleMute} aria-label="Toggle Audio">
          {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
        </button>

        <motion.div 
          className="hero-content"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.5, ease: "easeOut", delay: 0.5 }}
        >
          <h2 className="hero-subtitle">You are invited to the wedding reception of</h2>
          <h1 className="hero-title">Abijeet<br/>&<br/>Parvathy</h1>
          <div className="hero-date">19 . 09 . 2026</div>
        </motion.div>

        {/* Scroll Indicator */}
        <motion.div 
          className="scroll-indicator"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, y: [0, 10, 0] }}
          transition={{ 
            opacity: { delay: 2.5, duration: 1 },
            y: { repeat: Infinity, duration: 2, ease: "easeInOut" } 
          }}
        >
          <ChevronDown size={32} />
        </motion.div>
      </section>

      {/* Countdown Section */}
      <section className="countdown-section">
        <motion.div 
          className="countdown-grid"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeInUp}
        >
          <div className="countdown-item">
            <span className="countdown-value">{timeLeft.days}</span>
            <span className="countdown-label">Days</span>
          </div>
          <div className="countdown-item">
            <span className="countdown-value">{timeLeft.hours}</span>
            <span className="countdown-label">Hours</span>
          </div>
          <div className="countdown-item">
            <span className="countdown-value">{timeLeft.minutes}</span>
            <span className="countdown-label">Mins</span>
          </div>
          <div className="countdown-item">
            <span className="countdown-value">{timeLeft.seconds}</span>
            <span className="countdown-label">Secs</span>
          </div>
        </motion.div>
      </section>

      {/* Details Section */}
      <section className="section" id="details">
        <motion.div 
          className="section-header"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={fadeInUp}
        >
          <h3 className="section-subtitle">The Details</h3>
          <h2 className="section-title">When & Where</h2>
          <div className="divider"></div>
        </motion.div>

        <div className="details-grid">
          <motion.div 
            className="details-card glass-panel"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            variants={fadeInUp}
          >
            <div className="detail-item">
              <Calendar className="detail-icon" size={32} />
              <h3 className="detail-title">Saturday</h3>
              <p className="detail-text">19th September, 2026</p>
              <a href={calendarUrl} target="_blank" rel="noopener noreferrer" className="calendar-btn">
                <CalendarPlus size={18} />
                <span>Add to Calendar</span>
              </a>
            </div>
            
            <div className="detail-item">
              <Clock className="detail-icon" size={32} />
              <h3 className="detail-title">Evening</h3>
              <p className="detail-text">Reception starts at 6:00 PM</p>
            </div>

            <div className="detail-item">
              <MapPin className="detail-icon" size={32} />
              <h3 className="detail-title">Aayana Greens</h3>
              <p className="detail-text">Sy No. 41/1/42 <br/>Rajanukunte, Bengaluru, Karnataka 562163</p>
            </div>
          </motion.div>

          <motion.div 
            className="map-container"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            variants={fadeInUp}
          >
            <iframe 
              src="https://maps.google.com/maps?q=AAYANA+GREENS,+Bengaluru,+Karnataka&t=&z=14&ie=UTF8&iwloc=&output=embed" 
              allowFullScreen 
              loading="lazy" 
              referrerPolicy="no-referrer-when-downgrade"
              title="Venue Location"
            ></iframe>
          </motion.div>
        </div>
      </section>

      {/* Gallery Section */}
      <section className="section" id="gallery">
        <motion.div 
          className="section-header"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={fadeInUp}
        >
          <h3 className="section-subtitle">Moments</h3>
          <h2 className="section-title">A Glimpse</h2>
          <div className="divider"></div>
        </motion.div>

        <div className="gallery-grid">
          {images.map((img, index) => (
            <motion.div 
              key={index} 
              className={`gallery-item ${img.class}`}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
            >
              <img src={img.src} alt="Couple" loading="lazy" />
            </motion.div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeInUp}
        >
          <h2 className="footer-names">Abijeet & Parvathy</h2>
          <p className="footer-thanks">We look forward to celebrating with you.</p>
        </motion.div>
      </footer>
    </div>
  );
}

export default App;

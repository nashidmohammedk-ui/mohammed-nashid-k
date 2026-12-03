/**
 * Mohammed Nashid K — Portfolio JavaScript Application
 * Aesthetic: White & Electric Sky-Blue Theme with Ambient Light Orbs
 * Direct match to media_1793634915878_b8f8a12e.png
 * Enhanced with GSAP & ScrollTrigger Cinematic Motion Suite from Reference Video
 */

// Idempotency guard: prevent duplicate initialization if loaded multiple times
if (window.__NASHID_PORTFOLIO_INIT__) {
  // Already initialized
} else {
  window.__NASHID_PORTFOLIO_INIT__ = true;

  document.addEventListener('DOMContentLoaded', () => {

    const hasGSAP = typeof gsap !== 'undefined';
    const hasScrollTrigger = typeof ScrollTrigger !== 'undefined';
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (hasGSAP && hasScrollTrigger) {
      gsap.registerPlugin(ScrollTrigger);
      if (typeof ScrollToPlugin !== 'undefined') {
        gsap.registerPlugin(ScrollToPlugin);
      }
      document.documentElement.classList.add('gsap-active');
    }

    // =========================================================================
    // 1. TACTILE AUDIO SYNTHESIZER (Web Audio API)
    // =========================================================================
    let audioCtx = null;
    let soundEnabled = false;

    const soundToggleBtn = document.getElementById('soundToggleBtn');
    const soundIconOn = document.getElementById('soundIconOn');
    const soundIconOff = document.getElementById('soundIconOff');

    function initAudio() {
      if (!audioCtx) {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (AudioContext) {
          audioCtx = new AudioContext();
        }
      }
      if (audioCtx && audioCtx.state === 'suspended') {
        audioCtx.resume();
      }
    }

    function playClickSound(freq = 720, type = 'sine', duration = 0.035) {
      if (!soundEnabled) return;
      try {
        initAudio();
        if (!audioCtx) return;

        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(140, audioCtx.currentTime + duration);

        gain.gain.setValueAtTime(0.06, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);

        osc.connect(gain);
        gain.connect(audioCtx.destination);

        osc.start();
        osc.stop(audioCtx.currentTime + duration);
      } catch (e) {
        // Audio not permitted without interaction
      }
    }

    if (soundToggleBtn) {
      soundToggleBtn.addEventListener('click', () => {
        soundEnabled = !soundEnabled;
        if (soundEnabled) {
          soundIconOn.style.display = 'block';
          soundIconOff.style.display = 'none';
          playClickSound(800, 'sine', 0.05);
        } else {
          soundIconOn.style.display = 'none';
          soundIconOff.style.display = 'block';
        }
      });
    }

    // Bind subtle click sound to interactive elements
    document.querySelectorAll('button, a, .filter-pill-btn, .toolkit-chip-item').forEach(el => {
      el.addEventListener('click', () => {
        playClickSound(580, 'triangle', 0.03);
      });
    });

    // =========================================================================
    // 2. SLIDE-OUT NAVIGATION DRAWER
    // =========================================================================
    const drawerOpenBtn = document.getElementById('drawerOpenBtn');
    const drawerCloseBtn = document.getElementById('drawerCloseBtn');
    const navDrawerBackdrop = document.getElementById('navDrawerBackdrop');
    const drawerNavLinks = document.querySelectorAll('.drawer-nav-item a');

    function openNavDrawer() {
      if (navDrawerBackdrop) {
        navDrawerBackdrop.classList.add('open');
        document.body.style.overflow = 'hidden';
        playClickSound(650, 'sine', 0.04);
        if (hasGSAP) {
          gsap.from('.drawer-nav-item', {
            x: 40,
            opacity: 0,
            stagger: 0.06,
            duration: 0.4,
            ease: 'power2.out'
          });
        }
      }
    }

    function closeNavDrawer() {
      if (navDrawerBackdrop) {
        navDrawerBackdrop.classList.remove('open');
        document.body.style.overflow = '';
        playClickSound(450, 'sine', 0.03);
      }
    }

    if (drawerOpenBtn) {
      drawerOpenBtn.addEventListener('click', openNavDrawer);
    }

    if (drawerCloseBtn) {
      drawerCloseBtn.addEventListener('click', closeNavDrawer);
    }

    if (navDrawerBackdrop) {
      navDrawerBackdrop.addEventListener('click', (e) => {
        if (e.target === navDrawerBackdrop) {
          closeNavDrawer();
        }
      });
    }

    drawerNavLinks.forEach(link => {
      link.addEventListener('click', closeNavDrawer);
    });

    // =========================================================================
    // 2B. TOP NAVBAR ACTIVE LINK SCROLLSPY & SMOOTH SCROLL
    // =========================================================================
    const navPillLinks = document.querySelectorAll('.nav-link-item, .nav-pill-link');
    const pageSections = document.querySelectorAll('header.hero-wrapper[id], section[id]');

    function updateActiveNavLink() {
      const scrollPos = window.scrollY + 140;
      pageSections.forEach(section => {
        const wrapper = (section.parentElement && section.parentElement.classList.contains('pin-spacer'))
          ? section.parentElement
          : section;
        const top = wrapper.offsetTop;
        const height = wrapper.offsetHeight;
        const id = section.getAttribute('id');
        if (scrollPos >= top && scrollPos < top + height) {
          navPillLinks.forEach(link => {
            if (link.getAttribute('href') === `#${id}`) {
              link.classList.add('active');
            } else {
              link.classList.remove('active');
            }
          });
        }
      });
    }

    window.addEventListener('scroll', updateActiveNavLink, { passive: true });
    updateActiveNavLink();

    // Smooth navigation anchor scrolling with GSAP ScrollTo
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', (e) => {
        const targetId = anchor.getAttribute('href');
        if (targetId === '#') return;
        const targetEl = document.querySelector(targetId);
        if (targetEl) {
          e.preventDefault();
          const pinWrapper = (targetEl.parentElement && targetEl.parentElement.classList.contains('pin-spacer'))
            ? targetEl.parentElement
            : targetEl;
          const targetY = Math.max(0, pinWrapper.getBoundingClientRect().top + window.scrollY - 72);
          if (hasGSAP && typeof ScrollToPlugin !== 'undefined') {
            gsap.to(window, {
              duration: 1,
              scrollTo: { y: targetY, autoKill: false },
              ease: 'power3.inOut'
            });
          } else {
            window.scrollTo({ top: targetY, behavior: 'smooth' });
          }
        }
      });
    });

    // =========================================================================
    // 3. SERVICE DELIVERABLES ACCORDION
    // =========================================================================
    const expandBtns = document.querySelectorAll('.service-expand-trigger');
    expandBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const targetId = btn.getAttribute('data-target');
        const panel = document.getElementById(targetId);
        if (panel) {
          const isOpen = panel.classList.contains('open');
          panel.classList.toggle('open');
          const textSpan = btn.querySelector('span');
          if (textSpan) {
            textSpan.textContent = isOpen ? 'View Deliverables' : 'Hide Deliverables';
          }
          if (hasGSAP && !isOpen) {
            gsap.from(panel.querySelectorAll('li'), {
              y: 10,
              opacity: 0,
              stagger: 0.05,
              duration: 0.35,
              ease: 'power2.out'
            });
          }
        }
      });
    });

    // =========================================================================
    // 4. FEATURED PROJECTS FILTERING (ALTERNATING CHAIN ROWS)
    // =========================================================================
    const filterBtns = document.querySelectorAll('.filter-pill-btn');
    const projectRows = document.querySelectorAll('.project-chain-row');

    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const filterValue = btn.getAttribute('data-filter');

        projectRows.forEach(row => {
          const category = row.getAttribute('data-category');
          if (filterValue === 'all' || category === filterValue) {
            row.style.display = '';
            if (hasGSAP) {
              gsap.fromTo(row, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.45, ease: 'power3.out' });
            } else {
              row.style.opacity = '1';
            }
          } else {
            if (hasGSAP) {
              gsap.to(row, { opacity: 0, y: 12, duration: 0.25, onComplete: () => { row.style.display = 'none'; } });
            } else {
              row.style.display = 'none';
            }
          }
        });

        setTimeout(() => {
          if (typeof window.drawProjectsSpiderWeb === 'function') {
            window.drawProjectsSpiderWeb();
          }
          if (hasScrollTrigger) {
            ScrollTrigger.refresh();
          }
        }, 280);
      });
    });

    // =========================================================================
    // 5. PROMPT & CONCEPT INSPECTOR MODAL
    // =========================================================================
    const projectData = {
      porsche: {
        title: 'Porsche 911 — Cinematic AI Commercial',
        badge: 'AI CINEMATIC VIDEO • 4K RENDER',
        desc: 'High-octane luxury automotive commercial engineered for fluid camera sweeps, photorealistic paint reflections, and dynamic cinematic lighting.',
        prompt: '/imagine prompt: Hyper-realistic cinematic commercial shot of a glossy metallic slate grey Porsche 911 speeding on a mountain coastal highway at dusk, golden hour sun reflections on curved metal, cinematic 35mm anamorphic lens, motion blur background, 8k resolution, photorealistic render --ar 16:9 --style raw --v 6.0',
        engine: 'Kling AI + Midjourney v6',
        ar: '16:9 Cinema 4K',
        video: 'assets/project-porsche.mp4',
        img: 'assets/project-velocity.svg'
      },
      mkframes: {
        title: 'M.K Art & Frames — Commercial Showcase',
        badge: 'COMMERCIAL REEL • 4K ULTRA HD',
        desc: 'Commercial architectural visualization and dynamic brand showcase crafted for M.K Art & Frames, highlighting bespoke frame galleries, luxury showroom interiors, and artisanal craftsmanship.',
        prompt: '/imagine prompt: Ultra-realistic architectural commercial showcase of M.K Art & Frames showroom, elegant contemporary gallery interiors with warm ambient track lighting, bespoke handcrafted picture frames lining luxury textured accent walls, smooth cinematic tracking shot, 8k, photorealistic architectural digest style --ar 9:16 --v 6.0',
        engine: 'Kling AI + Topaz Video AI',
        ar: '9:16 Vertical Reel (4K)',
        video: 'assets/project-mk-frames.mp4',
        img: 'assets/project-cyberpunk.svg'
      },
      cocowhite: {
        title: 'CoCoWhite — Touch of Purity Commercial',
        badge: 'BRAND CAMPAIGN • 9:16 4K REEL',
        desc: 'A multi-scene cinematic brand commercial for CoCoWhite premium tissues ("Touch of Purity — A Little Essential. Everywhere."). Follows dynamic everyday lifestyle vignettes including toddler finger-painting, fine dining hospitality, corporate workspace cleanup, gym fitness recovery, and gentle baby nursery care.',
        prompt: '/imagine prompt: Cinematic commercial lifestyle campaign for CoCoWhite premium tissues, vibrant purple and azure blue gradient box, seamless transitions between diverse daily moments: messy colorful kid finger-painting, elegant restaurant candlelit dining, spilled coffee in sunny modern office, sweaty athletic woman in fitness gym, mother gently dabbing newborn baby with ultra-soft white tissue, macro hero packshot on dewy reflective surface with condensation droplets, shot on ARRI Alexa Mini, 8k resolution, cinematic lighting --ar 9:16 --v 6.0',
        engine: 'Minimax Hailuo AI + Kling AI + Premiere Pro',
        ar: '9:16 Vertical Reel (4K)',
        video: 'assets/project-cocowhite.mp4?v=2',
        img: 'assets/project-cocowhite.jpg'
      },
      myjuice: {
        title: 'My Juice Cocktail — Seedance AI Commercial',
        badge: 'SEEDANCE AI VIDEO • 16:9 BEVERAGE COMMERCIAL',
        desc: 'High-speed commercial campaign created with Seedance AI for My Juice Cocktail. Features macro slow-motion splashes of cubed mango, green grapes, almonds, pistachios, and saffron strands paired with thick, silky smoothie pours into branded glassware.',
        prompt: '/seedance prompt: High-speed macro commercial for My Juice Cocktail, warm golden bokeh café backdrop. Sequence of 4 signature blends: exploded mid-air tropical fruit cubes and crystal ice splash, creamy milk explosion with flying almonds & cashews, vibrant pistachio milk wave, and golden saffron-cashew burst, each cutting to thick velvety smoothie pours into branded glass tumblers --ar 16:9 --model seedance',
        engine: 'Seedance AI + Sound Design',
        ar: '16:9 Widescreen HD',
        video: 'assets/project-my-juice-cocktail.mp4',
        img: 'assets/project-perfume.svg'
      },
      cyberpunk: {
        title: 'Cyberpunk Neon Noir — Cinematic AI Commercial',
        badge: 'AI CINEMATIC VIDEO • 4K RENDER',
        desc: 'An evocative glimpse into a high-density neo-Tokyo rainscape. Engineered for fluid camera tracking, realistic neon precipitation reflections, and photorealistic skin subsurface scattering on futuristic cyborg characters.',
        prompt: '/imagine prompt: Cinematic medium wide shot of a futuristic street in Neo-Tokyo, pouring rain, glowing neon kanji signs reflected in puddles, cinematic red and cyan rim lighting, volumetric steam, anamorphic lens flare, 35mm film grain, 8k resolution, directed by Denis Villeneuve --ar 16:9 --style raw --v 6.0',
        engine: 'Midjourney v6 + Kling AI Camera Motion',
        ar: '16:9 Cinema Wide',
        img: 'assets/project-cyberpunk.svg'
      },
      perfume: {
        title: 'Aura Luxury Perfume — Brand Commercial',
        badge: 'COMMERCIAL • PRODUCT VISUALIZATION',
        desc: 'Created for a luxury fragrance brand. Showcasing fluid dynamics of amber perfume, crystalline glass refraction, floating gold dust particles, and soft moody studio lighting.',
        prompt: '/imagine prompt: Commercial product photography of a luxury minimalist perfume bottle with gold cap, rich amber liquid inside, sitting on black marble reflection pool, soft golden volumetric light beam, floating golden dust particles, cinematic chiaroscuro lighting, shot on Hasselblad H6D-100c --ar 16:9 --v 6.0',
        engine: 'Midjourney v6 + Runway Gen-3 Alpha',
        ar: '16:9 4K Commercial',
        img: 'assets/project-perfume.svg'
      },
      kerala: {
        title: 'Kerala Chronicles: Myth & Motion',
        badge: 'CULTURAL NARRATIVE • VISUAL ART',
        desc: 'Reimagining the sacred heritage of Kerala’s Theyyam and Kathakali rituals. Generated with authentic ceremonial costumes, vivid crimson firelight, sacred face paint geometry, and organic atmospheric haze.',
        prompt: '/imagine prompt: Hyper-detailed portrait of a sacred Theyyam ritual dancer in Kerala India, ornate towering crimson headdress with gold ornaments, intense gaze, intricate facial patterns, surrounded by temple oil torch flames and smoke, dramatic midnight lighting, cultural authenticity, cinematic realism --ar 16:9 --v 6.0',
        engine: 'AI Motion Synthesis + DaVinci Resolve',
        ar: '16:9 Cultural Epic',
        img: 'assets/project-kerala.svg'
      },
      architect: {
        title: "The Architect's Dream — Spatial Visuals",
        badge: 'SPATIAL COMPOSITION • ARCHITECTURE',
        desc: 'A prompt engineering masterclass in brutalist cantilever architecture, water reflections, volumetric sunset rays, and dramatic architectural human scale.',
        prompt: '/imagine prompt: Monumental brutalist concrete modern museum cantilevered over an expansive calm reflecting pool, golden hour twilight sky, sharp geometrical shadows, floor-to-ceiling glass pavilions, solitary silhouette figure walking on terrace, architectural digest editorial --ar 16:9 --v 6.0',
        engine: 'Midjourney v6 Spatial Prompting',
        ar: '16:9 Architectural',
        img: 'assets/project-architect.svg'
      },
      velocity: {
        title: 'Velocity X: Apex Motion — Automotive Reel',
        badge: 'SHORT-FORM REELS • FAST-PACED EDIT',
        desc: 'High-octane automotive reel formatted for social media and commercial teasers. Features motion-blurred speed streaks, headlight flare, and custom sound design.',
        prompt: '/imagine prompt: Sleek matte black prototype hypercar speeding through a rainy coastal mountain tunnel at midnight, glowing red taillight streak trail, wet asphalt reflections, dynamic low camera angle tracking shot, cinematic motion blur, shutter angle 180 --ar 16:9 --v 6.0',
        engine: 'Kling AI + Adobe Premiere Pro',
        ar: '16:9 & 9:16 Social Reel',
        img: 'assets/project-velocity.svg'
      },
      chrono: {
        title: 'Chrono Voyagers — Sci-Fi Narrative Short',
        badge: 'SCI-FI NARRATIVE • WORLD-BUILDING',
        desc: 'An original cinematic sci-fi narrative concept exploring human explorers venturing into interdimensional portals. Maintained strict character visual continuity across scene cuts.',
        prompt: '/imagine prompt: Cinematic wide shot of an astronaut floating in zero gravity approaching a colossal glowing ultraviolet portal in deep space, cosmic nebula background, detailed spacesuit textures, gold reflective helmet visor, interstellar cinematic awe --ar 16:9 --v 6.0',
        engine: 'Midjourney v6 + Luma Dream Machine',
        ar: '16:9 Cinema Scope',
        img: 'assets/project-chrono.svg'
      }
    };

    const modal = document.getElementById('projectModal');
    const modalCloseBtn = document.getElementById('modalCloseBtn');
    const modalImg = document.getElementById('modalProjectImg');
    const modalVideo = document.getElementById('modalProjectVideo');
    const modalBadge = document.getElementById('modalProjectBadge');
    const modalTitle = document.getElementById('modalProjectTitle');
    const modalDesc = document.getElementById('modalProjectDesc');
    const modalPrompt = document.getElementById('modalProjectPrompt');
    const modalEngine = document.getElementById('modalProjectEngine');
    const modalAR = document.getElementById('modalProjectAR');
    const copyPromptBtn = document.getElementById('copyPromptBtn');

    function openProjectModal(projectId) {
      const data = projectData[projectId];
      if (!data) return;

      if (data.video && modalVideo) {
        modalVideo.src = data.video;
        modalVideo.style.display = 'block';
        modalImg.style.display = 'none';
        modalVideo.play().catch(() => {});
      } else {
        if (modalVideo) {
          modalVideo.pause();
          modalVideo.style.display = 'none';
        }
        modalImg.style.display = 'block';
        modalImg.src = data.img;
      }

      modalBadge.textContent = data.badge;
      modalTitle.textContent = data.title;
      modalDesc.textContent = data.desc;
      modalPrompt.textContent = data.prompt;
      modalEngine.textContent = data.engine;
      modalAR.textContent = data.ar;

      modal.classList.add('open');
      document.body.style.overflow = 'hidden';
      playClickSound(750, 'sine', 0.05);

      if (hasGSAP) {
        gsap.fromTo('.project-modal-box', { scale: 0.9, opacity: 0, y: 30 }, { scale: 1, opacity: 1, y: 0, duration: 0.45, ease: 'back.out(1.4)' });
      }
    }

    function closeProjectModal() {
      modal.classList.remove('open');
      document.body.style.overflow = '';
      if (modalVideo) {
        modalVideo.pause();
        modalVideo.currentTime = 0;
      }
      playClickSound(450, 'sine', 0.04);
    }

    document.querySelectorAll('.themed-project-card').forEach(card => {
      card.addEventListener('click', () => {
        const projId = card.getAttribute('data-id');
        openProjectModal(projId);
      });
    });

    document.querySelectorAll('.btn-open-prompt-modal').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const projId = btn.getAttribute('data-project');
        openProjectModal(projId);
      });
    });

    if (modalCloseBtn) {
      modalCloseBtn.addEventListener('click', closeProjectModal);
    }

    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) {
          closeProjectModal();
        }
      });
    }

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('open')) {
        closeProjectModal();
      }
    });

    // Copy Prompt to Clipboard
    if (copyPromptBtn) {
      copyPromptBtn.addEventListener('click', () => {
        navigator.clipboard.writeText(modalPrompt.textContent).then(() => {
          const originalText = copyPromptBtn.textContent;
          copyPromptBtn.textContent = 'Copied!';
          playClickSound(950, 'sine', 0.04);
          setTimeout(() => {
            copyPromptBtn.textContent = originalText;
          }, 1800);
        });
      });
    }

    // =========================================================================
    // 6. RESUME MODAL HANDLER
    // =========================================================================
    const resumeModal = document.getElementById('resumeModal');
    const viewResumeBtn = document.getElementById('viewResumeBtn');
    const resumeCloseBtn = document.getElementById('resumeCloseBtn');
    const printResumeBtn = document.getElementById('printResumeBtn');
    const resumeHireBtn = document.getElementById('resumeHireBtn');

    function openResumeModal() {
      if (resumeModal) {
        resumeModal.classList.add('open');
        document.body.style.overflow = 'hidden';
        playClickSound(750, 'sine', 0.05);
        if (hasGSAP) {
          gsap.fromTo('.resume-modal-box', { scale: 0.92, opacity: 0, y: 25 }, { scale: 1, opacity: 1, y: 0, duration: 0.45, ease: 'back.out(1.4)' });
        }
      }
    }

    function closeResumeModal() {
      if (resumeModal) {
        resumeModal.classList.remove('open');
        document.body.style.overflow = '';
        playClickSound(450, 'sine', 0.04);
      }
    }

    if (viewResumeBtn) {
      viewResumeBtn.addEventListener('click', openResumeModal);
    }

    if (resumeCloseBtn) {
      resumeCloseBtn.addEventListener('click', closeResumeModal);
    }

    if (resumeModal) {
      resumeModal.addEventListener('click', (e) => {
        if (e.target === resumeModal) {
          closeResumeModal();
        }
      });
    }

    if (printResumeBtn) {
      printResumeBtn.addEventListener('click', () => {
        window.print();
      });
    }

    if (resumeHireBtn) {
      resumeHireBtn.addEventListener('click', closeResumeModal);
    }

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && resumeModal && resumeModal.classList.contains('open')) {
        closeResumeModal();
      }
    });

    // =========================================================================
    // 7. COPY EMAIL UTILITY
    // =========================================================================
    const copyEmailBtn = document.getElementById('copyEmailBtn');
    const emailDisplay = document.getElementById('emailDisplay');
    if (copyEmailBtn && emailDisplay) {
      copyEmailBtn.addEventListener('click', () => {
        navigator.clipboard.writeText(emailDisplay.textContent.trim()).then(() => {
          playClickSound(900, 'sine', 0.05);
          const originalSvg = copyEmailBtn.innerHTML;
          copyEmailBtn.innerHTML = '<span style="font-family:var(--font-mono); font-size:0.75rem; color:var(--blue-vibrant); font-weight:bold;">Copied!</span>';
          setTimeout(() => {
            copyEmailBtn.innerHTML = originalSvg;
          }, 2000);
        });
      });
    }

    // =========================================================================
    // 8. INTERACTIVE CONTACT FORM SUBMISSION
    // =========================================================================
    const contactForm = document.getElementById('contactForm');
    const formFeedback = document.getElementById('formFeedback');

    if (contactForm) {
      contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('userName').value.trim();
        const email = document.getElementById('userEmail').value.trim();
        const service = document.getElementById('projectType').value;
        const message = document.getElementById('userMessage').value.trim();

        if (!name || !email || !message) return;

        playClickSound(900, 'triangle', 0.08);

        const inquiry = { name, email, service, message, date: new Date().toISOString() };
        const inquiries = JSON.parse(localStorage.getItem('nashid_inquiries') || '[]');
        inquiries.push(inquiry);
        localStorage.setItem('nashid_inquiries', JSON.stringify(inquiries));

        formFeedback.className = 'form-status-alert success';
        formFeedback.innerHTML = `✓ Thank you, <strong>${name}</strong>! Your creative brief for <strong>${service}</strong> has been received. Mohammed Nashid will review your project and get in touch with you at <strong>${email}</strong> shortly.`;

        if (hasGSAP) {
          gsap.fromTo(formFeedback, { opacity: 0, y: 15 }, { opacity: 1, y: 0, duration: 0.5, ease: 'back.out(1.5)' });
        }

        contactForm.reset();
      });
    }

    // =========================================================================
    // 9. HERO SECTION CINEMATIC ENTRANCE (REPLAYS ON SCROLL BACK TO TOP)
    // =========================================================================
    let heroReplayTL = null;

    function triggerHeroEntrance() {
      document.body.classList.add('preloader-done');

      // Prepare tagline word masks
      const tagline = document.querySelector('.hero-tagline-phrase');
      if (tagline && !tagline.querySelector('.word-mask')) {
        const words = tagline.textContent.trim().split(/\s+/);
        tagline.innerHTML = words.map(w => `<span class="word-mask"><span class="word-reveal">${w}</span></span>`).join(' ');
      }

      if (hasGSAP && !prefersReducedMotion) {
        // Navbar slides down cleanly on initial load and stays fixed & visible
        gsap.fromTo('#mainNavbar', { y: -80, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: 'power4.out' });

        heroReplayTL = gsap.timeline({ defaults: { ease: 'power4.out' }, paused: true });

        // Hero Brand left
        heroReplayTL.fromTo('.hero-brand-left', { x: -40, opacity: 0 }, { x: 0, opacity: 1, duration: 0.85 }, 0.05);

        // Stacked PORTFOLIO Graphic wipe
        heroReplayTL.fromTo('.hero-portfolio-logo-img', { clipPath: 'inset(100% 0% 0% 0%)', y: 35, opacity: 0 }, { clipPath: 'inset(0% 0% 0% 0%)', y: 0, opacity: 1, duration: 1.05 }, 0.15);

        // Tagline Word-by-Word Reveal
        const taglineWords = document.querySelectorAll('.hero-tagline-phrase .word-reveal');
        if (taglineWords.length > 0) {
          heroReplayTL.fromTo(taglineWords, { y: '120%', opacity: 0 }, { y: '0%', opacity: 1, stagger: 0.08, duration: 0.9 }, 0.28);
        } else {
          heroReplayTL.fromTo('.hero-tagline-phrase', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.85 }, 0.28);
        }

        // Year Callout
        heroReplayTL.fromTo('.spaced-year-callout', { x: -30, opacity: 0 }, { x: 0, opacity: 1, duration: 0.75 }, 0.42);

        // Hero Portrait Reveal (Crystal Clear, Zero Blur)
        heroReplayTL.fromTo('.hero-portrait-theme-img',
          { clipPath: 'inset(100% 0% 0% 0%)', opacity: 0 },
          { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1, duration: 1.05, ease: 'power3.out' },
          0.15
        );

        // Play immediately on load
        heroReplayTL.play(0);

        // Replay Hero entrance whenever user scrolls back up into #home
        const homeSection = document.getElementById('home');
        if (homeSection && hasScrollTrigger) {
          ScrollTrigger.create({
            trigger: homeSection,
            start: 'top 85%',
            end: 'bottom 25%',
            onEnterBack: () => heroReplayTL.restart(true)
          });

          ScrollTrigger.create({
            trigger: homeSection,
            start: 'top bottom',
            end: 'bottom top',
            onLeave: () => heroReplayTL.pause(0)
          });
        }

      } else {
        const heroCol = document.querySelector('.hero-portrait-col');
        if (heroCol) heroCol.classList.add('floating');
      }
    }

    // Immediately trigger hero entrance
    triggerHeroEntrance();

    // =========================================================================
    // 10. SCROLL PROGRESS BAR & FLOATING CONTROLS
    // =========================================================================
    const scrollProgressBar = document.getElementById('scrollProgressBar');
    const backToTopBtn = document.getElementById('backToTopBtn');

    window.addEventListener('scroll', () => {
      const scrollY = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;

      if (scrollProgressBar && docHeight > 0) {
        const progressPercent = Math.min(100, Math.max(0, (scrollY / docHeight) * 100));
        scrollProgressBar.style.width = `${progressPercent}%`;
      }

      if (backToTopBtn) {
        if (scrollY > 420) {
          backToTopBtn.classList.add('visible');
        } else {
          backToTopBtn.classList.remove('visible');
        }
      }
    }, { passive: true });

    if (backToTopBtn) {
      backToTopBtn.addEventListener('click', () => {
        if (hasGSAP && typeof ScrollToPlugin !== 'undefined') {
          gsap.to(window, { duration: 1.1, scrollTo: { y: 0 }, ease: 'power3.inOut' });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        playClickSound(650, 'sine', 0.04);
      });
    }

    // =========================================================================
    // 11. AMBIENT BACKGROUND LUMINOUS BLUE DOTS (HI-DPI BOKEH PARTICLES)
    // Rich visible electric sky-blue glowing dots with outer aura & mouse gleam
    // =========================================================================
    const canvas = document.getElementById('ambientMotionCanvas');
    if (canvas && !prefersReducedMotion) {
      const ctx = canvas.getContext('2d');
      let width = 0;
      let height = 0;
      let dpr = Math.min(window.devicePixelRatio || 1, 2);
      let particles = [];
      let mouseX = -1000;
      let mouseY = -1000;
      let animFrameId = null;

      function resizeCanvas() {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      resizeCanvas();
      window.addEventListener('resize', resizeCanvas, { passive: true });

      window.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
      }, { passive: true });

      window.addEventListener('mouseleave', () => {
        mouseX = -1000;
        mouseY = -1000;
      });

      const particleCount = window.innerWidth < 768 ? 10 : 20;
      const bluePalette = [
        '2, 132, 199',   // Crisp cobalt sky blue (#0284C7)
        '14, 165, 233',  // Vibrant electric sky blue (#0EA5E9)
        '56, 189, 248'   // Luminous bright cyan blue (#38BDF8)
      ];

      for (let i = 0; i < particleCount; i++) {
        const isForeground = i % 3 === 0;

        const radius = isForeground
          ? Math.random() * 0.8 + 1.9   // 1.9px - 2.7px refined accent dots
          : Math.random() * 0.6 + 1.1;  // 1.1px - 1.7px delicate micro dots

        const baseAlpha = isForeground
          ? Math.random() * 0.18 + 0.52 // 0.52 - 0.70
          : Math.random() * 0.16 + 0.34; // 0.34 - 0.50

        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          radius,
          baseAlpha,
          speedY: Math.random() * 0.42 + 0.2,
          swayAmp: Math.random() * 0.38 + 0.16,
          driftSpeed: Math.random() * 0.016 + 0.008,
          phase: Math.random() * Math.PI * 2,
          color: bluePalette[i % bluePalette.length]
        });
      }

      function renderParticles() {
        ctx.clearRect(0, 0, width, height);

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.y -= p.speedY;
          p.x += Math.sin(p.phase) * p.swayAmp;
          p.phase += p.driftSpeed;

          let boostAlpha = 0;
          let scaleBoost = 1;

          // Mouse proximity subtle gleam & gentle deflection
          const dx = p.x - mouseX;
          const dy = p.y - mouseY;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 120 && dist > 0) {
            const force = (120 - dist) / 120;
            p.x += (dx / dist) * force * 1.2;
            p.y += (dy / dist) * force * 1.2;
            boostAlpha = force * 0.2;
            scaleBoost = 1 + force * 0.18;
          }

          if (p.y < -15) {
            p.y = height + 15;
            p.x = Math.random() * width;
          }
          if (p.x < -15) p.x = width + 15;
          if (p.x > width + 15) p.x = -15;

          const alphaPulse = p.baseAlpha + Math.sin(p.phase * 1.5) * 0.12 + boostAlpha;
          const alpha = Math.max(0.22, Math.min(0.86, alphaPulse));
          const r = p.radius * scaleBoost;
          const auraRadius = r * 2.5;

          // Soft compact sky-blue aura
          const halo = ctx.createRadialGradient(p.x, p.y, r * 0.15, p.x, p.y, auraRadius);
          halo.addColorStop(0, `rgba(${p.color}, ${alpha * 0.55})`);
          halo.addColorStop(0.55, `rgba(${p.color}, ${alpha * 0.18})`);
          halo.addColorStop(1, `rgba(${p.color}, 0)`);
          ctx.beginPath();
          ctx.arc(p.x, p.y, auraRadius, 0, Math.PI * 2);
          ctx.fillStyle = halo;
          ctx.fill();

          // Crisp small blue dot
          ctx.beginPath();
          ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${p.color}, ${alpha})`;
          ctx.fill();
        }

        if (!document.hidden) {
          animFrameId = requestAnimationFrame(renderParticles);
        }
      }

      animFrameId = requestAnimationFrame(renderParticles);

      document.addEventListener('visibilitychange', () => {
        if (!document.hidden && !animFrameId) {
          animFrameId = requestAnimationFrame(renderParticles);
        } else if (document.hidden && animFrameId) {
          cancelAnimationFrame(animFrameId);
          animFrameId = null;
        }
      });
    }

    // =========================================================================
    // 12. BI-DIRECTIONAL GSAP SCROLLTRIGGER REVEAL SYSTEM
    // Replays cleanly BOTH scrolling down AND scrolling back up; resets only off-screen
    // =========================================================================
    if (hasGSAP && hasScrollTrigger && !prefersReducedMotion) {

      function createBidirectionalTimeline(triggerEl, options = {}) {
        const tl = gsap.timeline({
          paused: true,
          defaults: { ease: 'power3.out' },
          ...(options.tlVars || {})
        });

        const playStart = options.start || 'top 86%';
        const playEnd = options.end || 'bottom 14%';

        ScrollTrigger.create({
          trigger: triggerEl,
          start: playStart,
          end: playEnd,
          onEnter: () => {
            tl.restart(true);
            if (options.onPlay) options.onPlay();
          },
          onEnterBack: () => {
            tl.restart(true);
            if (options.onPlay) options.onPlay();
          }
        });

        // Only reset silently once 100% outside viewport (never hides visible elements)
        ScrollTrigger.create({
          trigger: triggerEl,
          start: 'top bottom',
          end: 'bottom top',
          onLeave: () => {
            tl.pause(0);
            if (options.onReset) options.onReset();
          },
          onLeaveBack: () => {
            tl.pause(0);
            if (options.onReset) options.onReset();
          }
        });

        return tl;
      }

      // A. Section Header Blocks & Word-Masked Titles (excluding #about which has its own unified suite)
      document.querySelectorAll('.section-header-block').forEach(block => {
        if (block.closest('#about')) return;

        const tag = block.querySelector('.brand-accent-tag');
        const microTag = block.querySelector('.section-micro-tag');
        const title = block.querySelector('.section-title-large');
        const subtitle = block.querySelector('.section-subtitle-text');

        if (title && !title.querySelector('.word-mask')) {
          const words = title.textContent.trim().split(/\s+/);
          title.innerHTML = words.map(w => `<span class="word-mask"><span class="word-reveal">${w}</span></span>`).join(' ');
        }
        const words = title ? title.querySelectorAll('.word-reveal') : null;

        const headerTL = createBidirectionalTimeline(block, { start: 'top 88%', end: 'bottom 12%' });

        if (tag) {
          headerTL.fromTo(tag, { scale: 0.75, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.55, ease: 'back.out(2)' }, 0);
        }
        if (microTag) {
          headerTL.fromTo(microTag, { x: -25, opacity: 0 }, { x: 0, opacity: 1, duration: 0.65 }, 0.05);
        }
        if (words && words.length > 0) {
          headerTL.fromTo(words, { y: '115%', opacity: 0 }, { y: '0%', opacity: 1, stagger: 0.05, duration: 0.8, ease: 'power4.out' }, 0.1);
        }
        if (subtitle) {
          headerTL.fromTo(subtitle, { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.75 }, 0.22);
        }
      });

      // =========================================================================
      // B. SECTION 02 ABOUT ME — EDITORIAL MOTION SUITE (BI-DIRECTIONAL)
      // Top-to-bottom line wipe, upward text reveal, staggered row-by-row 2x2 grid
      // =========================================================================
      const aboutSection = document.getElementById('about');
      if (aboutSection) {
        const aboutLine = aboutSection.querySelector('.about-editorial-line');
        const aboutTag = aboutSection.querySelector('.section-micro-tag');
        const aboutTitle = aboutSection.querySelector('.section-title-large');
        const aboutParas = aboutSection.querySelectorAll('.about-narrative-text p');
        const row1Cards = aboutSection.querySelectorAll('.about-pillar-card[data-pillar-row="1"]');
        const row2Cards = aboutSection.querySelectorAll('.about-pillar-card[data-pillar-row="2"]');

        if (aboutTitle && !aboutTitle.querySelector('.word-mask')) {
          const words = aboutTitle.textContent.trim().split(/\s+/);
          aboutTitle.innerHTML = words.map(w => `<span class="word-mask"><span class="word-reveal">${w}</span></span>`).join(' ');
        }
        const aboutWords = aboutTitle ? aboutTitle.querySelectorAll('.word-reveal') : null;

        const aboutTL = createBidirectionalTimeline(aboutSection, { start: 'top 80%', end: 'bottom 20%' });

        if (aboutLine) {
          aboutTL.fromTo(aboutLine, { scaleY: 0 }, { scaleY: 1, duration: 1.05, ease: 'power2.inOut' }, 0);
        }
        if (aboutTag) {
          aboutTL.fromTo(aboutTag, { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: 0.65 }, 0.08);
        }
        if (aboutWords && aboutWords.length > 0) {
          aboutTL.fromTo(aboutWords, { y: '115%', opacity: 0 }, { y: '0%', opacity: 1, stagger: 0.08, duration: 0.78 }, 0.16);
        } else if (aboutTitle) {
          aboutTL.fromTo(aboutTitle, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.78 }, 0.16);
        }
        if (aboutParas.length > 0) {
          aboutTL.fromTo(aboutParas, { y: 25, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.1, duration: 0.75 }, 0.28);
        }
        if (row1Cards.length > 0) {
          aboutTL.fromTo(row1Cards, { y: 45, opacity: 0, scale: 0.95 }, { y: 0, opacity: 1, scale: 1, stagger: 0.1, duration: 0.8 }, 0.34);
        }
        if (row2Cards.length > 0) {
          aboutTL.fromTo(row2Cards, { y: 45, opacity: 0, scale: 0.95 }, { y: 0, opacity: 1, scale: 1, stagger: 0.1, duration: 0.8 }, 0.52);
        }
      }

      // =========================================================================
      // C. SECTION 03 SERVICES CARDS (.themed-service-card — BI-DIRECTIONAL)
      // =========================================================================
      const servicesGrid = document.querySelector('.services-cards-grid');
      const serviceCards = document.querySelectorAll('.themed-service-card');
      if (servicesGrid && serviceCards.length > 0) {
        const servicesTL = createBidirectionalTimeline(servicesGrid, { start: 'top 84%', end: 'bottom 16%' });
        servicesTL.fromTo(serviceCards,
          { y: 55, opacity: 0, scale: 0.94 },
          { y: 0, opacity: 1, scale: 1, stagger: 0.1, duration: 0.85 },
          0
        );
      }

      // =========================================================================
      // D. SECTION 04 PROCESS STEPS & TYPEWRITER (BI-DIRECTIONAL)
      // =========================================================================
      const processGrid = document.querySelector('.process-steps-grid');
      const processCards = document.querySelectorAll('.process-card-v2');
      let activeTypingTimer = null;

      function runProcessTypewriter(card) {
        const textEl = card ? card.querySelector('.process-typed-text') : null;
        if (!textEl || !textEl.dataset.text) return;
        if (activeTypingTimer) clearInterval(activeTypingTimer);
        const targetText = textEl.dataset.text;
        textEl.textContent = '';
        textEl.classList.add('typing');
        let i = 0;
        activeTypingTimer = setInterval(() => {
          textEl.textContent = targetText.slice(0, ++i);
          if (i >= targetText.length) {
            clearInterval(activeTypingTimer);
            activeTypingTimer = null;
            textEl.classList.remove('typing');
          }
        }, 45);
      }

      if (processGrid && processCards.length > 0) {
        const processTL = createBidirectionalTimeline(processGrid, {
          start: 'top 84%',
          end: 'bottom 16%',
          onPlay: () => {
            const activeCard = processGrid.querySelector('.process-card-v2.active') || processCards[0];
            runProcessTypewriter(activeCard);
          },
          onReset: () => {
            if (activeTypingTimer) {
              clearInterval(activeTypingTimer);
              activeTypingTimer = null;
            }
            const activeEl = processGrid.querySelector('.process-card-v2.active .process-typed-text');
            if (activeEl) {
              activeEl.textContent = '';
              activeEl.classList.remove('typing');
            }
          }
        });

        processTL.fromTo(processCards,
          { y: 50, opacity: 0, scale: 0.94 },
          { y: 0, opacity: 1, scale: 1, stagger: 0.12, duration: 0.85 },
          0
        );

        processCards.forEach(card => {
          card.addEventListener('click', () => {
            if (card.classList.contains('active')) return;

            processCards.forEach(c => {
              c.classList.remove('active');
              const bar = c.querySelector('.process-card-bar');
              if (bar) bar.setAttribute('aria-expanded', 'false');
              const chev = c.querySelector('.process-chevron');
              if (chev) {
                chev.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="6 9 12 15 18 9"></polyline></svg>';
              }
            });

            card.classList.add('active');
            const bar = card.querySelector('.process-card-bar');
            if (bar) bar.setAttribute('aria-expanded', 'true');
            const chev = card.querySelector('.process-chevron');
            if (chev) {
              chev.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="18 15 12 9 6 15"></polyline></svg>';
            }

            runProcessTypewriter(card);
            playClickSound(650, 'sine', 0.04);
          });
        });
      }

      // =========================================================================
      // E. SECTION 05 FEATURED PROJECTS — VERTICAL ALTERNATING SPIDER-WEB CHAIN
      // Project 1 Right -> Project 2 Left -> Project 3 Right -> Project 4 Left
      // Dynamic SVG spider-webs + gliding electric-blue Spider-Man + bi-directional reveal
      // =========================================================================
      const projectsChainWrapper = document.getElementById('projectsChainWrapper');
      const projectsWebSvg = document.getElementById('projectsWebSvg');
      const chainSpidermanRunner = document.getElementById('chainSpidermanRunner');
      const chainRows = document.querySelectorAll('.project-chain-row');

      function svgEl(tag, attrs = {}) {
        const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
        Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
        return el;
      }

      function addRadialCobweb(parent, cx, cy, maxR, spokes, rings, baseAlpha = 0.55) {
        const g = svgEl('g', { opacity: baseAlpha });
        const step = (Math.PI * 2) / spokes;
        const ptsByRing = Array.from({ length: rings }, () => []);

        for (let s = 0; s < spokes; s++) {
          const angle = s * step - Math.PI / 2;
          const x2 = cx + Math.cos(angle) * maxR;
          const y2 = cy + Math.sin(angle) * maxR;
          g.appendChild(svgEl('line', {
            x1: cx.toFixed(1), y1: cy.toFixed(1),
            x2: x2.toFixed(1), y2: y2.toFixed(1),
            stroke: '#0284C7',
            'stroke-width': '1.05',
            'stroke-linecap': 'round'
          }));

          for (let rIdx = 0; rIdx < rings; rIdx++) {
            const rr = maxR * ((rIdx + 1) / (rings + 0.35));
            ptsByRing[rIdx].push({
              x: cx + Math.cos(angle) * rr,
              y: cy + Math.sin(angle) * rr
            });
          }
        }

        for (let rIdx = 0; rIdx < rings; rIdx++) {
          const ringPts = ptsByRing[rIdx];
          for (let s = 0; s < spokes; s++) {
            const p1 = ringPts[s];
            const p2 = ringPts[(s + 1) % spokes];
            const mx = (p1.x + p2.x) / 2;
            const my = (p1.y + p2.y) / 2;
            // Pull control point slightly toward center for authentic sagging web arc
            const ctrlX = mx + (cx - mx) * 0.24;
            const ctrlY = my + (cy - my) * 0.24;
            g.appendChild(svgEl('path', {
              d: `M ${p1.x.toFixed(1)} ${p1.y.toFixed(1)} Q ${ctrlX.toFixed(1)} ${ctrlY.toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`,
              fill: 'none',
              stroke: rIdx === rings - 1 ? '#0EA5E9' : '#38BDF8',
              'stroke-width': '0.95'
            }));
          }
        }
        parent.appendChild(g);
      }

      function addCardFanCobweb(parent, ax, ay, towardsNx, towardsNy, radius) {
        const g = svgEl('g', { opacity: '0.52' });
        const baseAngle = Math.atan2(towardsNy - ay, towardsNx - ax);
        const spread = 0.72; // ~82 deg fan opening toward spine
        const spokeCount = 5;
        const ringFracs = [0.42, 0.72, 0.96];
        const ringPoints = ringFracs.map(() => []);

        for (let i = 0; i < spokeCount; i++) {
          const t = spokeCount === 1 ? 0 : (i / (spokeCount - 1)) * 2 - 1;
          const a = baseAngle + t * spread;
          const sx = ax + Math.cos(a) * radius;
          const sy = ay + Math.sin(a) * radius;
          g.appendChild(svgEl('line', {
            x1: ax.toFixed(1), y1: ay.toFixed(1),
            x2: sx.toFixed(1), y2: sy.toFixed(1),
            stroke: '#0284C7',
            'stroke-width': '1'
          }));
          ringFracs.forEach((f, rIdx) => {
            ringPoints[rIdx].push({
              x: ax + Math.cos(a) * (radius * f),
              y: ay + Math.sin(a) * (radius * f)
            });
          });
        }

        ringPoints.forEach((pts) => {
          for (let i = 0; i < pts.length - 1; i++) {
            const p1 = pts[i];
            const p2 = pts[i + 1];
            const mx = (p1.x + p2.x) / 2;
            const my = (p1.y + p2.y) / 2;
            const cx = mx + (ax - mx) * 0.22;
            const cy = my + (ay - my) * 0.22;
            g.appendChild(svgEl('path', {
              d: `M ${p1.x.toFixed(1)} ${p1.y.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`,
              fill: 'none',
              stroke: '#38BDF8',
              'stroke-width': '0.9'
            }));
          }
        });
        parent.appendChild(g);
      }

      function getLayoutCenter(el, root, hasCenterTranslateY = false) {
        let x = el.offsetWidth / 2;
        let y = hasCenterTranslateY ? 0 : el.offsetHeight / 2;
        let cur = el;
        while (cur && cur !== root) {
          x += cur.offsetLeft;
          y += cur.offsetTop;
          cur = cur.offsetParent;
        }
        return { x, y };
      }

      function drawProjectsSpiderWeb() {
        if (!projectsChainWrapper || !projectsWebSvg) return;
        const w = projectsChainWrapper.offsetWidth;
        const h = projectsChainWrapper.offsetHeight;
        if (w <= 0 || h <= 0) return;

        projectsWebSvg.setAttribute('viewBox', `0 0 ${w.toFixed(1)} ${h.toFixed(1)}`);
        projectsWebSvg.innerHTML = '';

        const defs = svgEl('defs');
        const glow = svgEl('filter', { id: 'webSilkGlow', x: '-20%', y: '-20%', width: '140%', height: '140%' });
        glow.appendChild(svgEl('feDropShadow', {
          dx: '0', dy: '2', stdDeviation: '2.5', 'flood-color': 'rgba(14, 165, 233, 0.28)'
        }));
        defs.appendChild(glow);
        projectsWebSvg.appendChild(defs);

        const visibleRows = Array.from(chainRows).filter(r => r.style.display !== 'none');
        if (visibleRows.length === 0) return;

        const isMobile = window.innerWidth <= 768;
        const points = visibleRows.map(row => {
          const node = row.querySelector('.chain-web-node');
          const anchor = row.querySelector('.card-web-anchor');
          const nPt = getLayoutCenter(node, projectsChainWrapper, false);
          const aPt = getLayoutCenter(anchor, projectsChainWrapper, true);
          return {
            nx: nPt.x,
            ny: nPt.y,
            ax: aPt.x,
            ay: aPt.y
          };
        });

        const spineX = points[0].nx;
        const topY = 4;
        const bottomY = h - 6;

        // 1. Top & Bottom Anchor Cobwebs + Vertical Central Silk Spine
        addRadialCobweb(projectsWebSvg, spineX, topY + 10, isMobile ? 16 : 24, 7, 2, 0.45);
        addRadialCobweb(projectsWebSvg, spineX, bottomY - 8, isMobile ? 16 : 24, 7, 2, 0.45);

        // Primary Silk Line
        projectsWebSvg.appendChild(svgEl('line', {
          x1: spineX.toFixed(1), y1: topY.toFixed(1),
          x2: spineX.toFixed(1), y2: bottomY.toFixed(1),
          stroke: '#0284C7',
          'stroke-width': '2',
          opacity: '0.78',
          filter: 'url(#webSilkGlow)'
        }));

        // Secondary delicate wavy silk strand around spine
        let waveD = `M ${spineX.toFixed(1)} ${topY.toFixed(1)}`;
        const segH = 42;
        for (let y = topY + segH, idx = 0; y <= bottomY; y += segH, idx++) {
          const sway = (idx % 2 === 0 ? 1 : -1) * (isMobile ? 4.5 : 7.5);
          waveD += ` Q ${(spineX + sway).toFixed(1)} ${(y - segH / 2).toFixed(1)} ${spineX.toFixed(1)} ${y.toFixed(1)}`;
        }
        projectsWebSvg.appendChild(svgEl('path', {
          d: waveD,
          fill: 'none',
          stroke: '#38BDF8',
          'stroke-width': '1',
          opacity: '0.52'
        }));

        // 2. Per-Row Radial Web Hubs + Curved Silk Bridge + Fan Anchor Web + Chain Link Diagonal
        points.forEach((p, idx) => {
          addRadialCobweb(projectsWebSvg, p.nx, p.ny, isMobile ? 22 : 34, 8, 3, 0.62);

          const midX = (p.nx + p.ax) / 2;
          const midY = (p.ny + p.ay) / 2;

          // Tight primary silk link
          projectsWebSvg.appendChild(svgEl('path', {
            d: `M ${p.nx.toFixed(1)} ${p.ny.toFixed(1)} Q ${midX.toFixed(1)} ${(midY - 5).toFixed(1)} ${p.ax.toFixed(1)} ${p.ay.toFixed(1)}`,
            fill: 'none',
            stroke: '#0284C7',
            'stroke-width': '1.9',
            opacity: '0.82',
            filter: 'url(#webSilkGlow)'
          }));

          // Lower sagging silk filament
          projectsWebSvg.appendChild(svgEl('path', {
            d: `M ${p.nx.toFixed(1)} ${(p.ny + 3).toFixed(1)} Q ${midX.toFixed(1)} ${(midY + 13).toFixed(1)} ${p.ax.toFixed(1)} ${(p.ay + 4).toFixed(1)}`,
            fill: 'none',
            stroke: '#38BDF8',
            'stroke-width': '1.1',
            opacity: '0.68'
          }));

          // Vertical silk rungs between top & bottom tether strands
          [0.32, 0.56, 0.78].forEach(t => {
            const rx = p.nx + (p.ax - p.nx) * t;
            const topYpt = p.ny + (p.ay - p.ny) * t - 2.5 * Math.sin(t * Math.PI);
            const botYpt = p.ny + 3 + (p.ay - p.ny + 1) * t + 7 * Math.sin(t * Math.PI);
            projectsWebSvg.appendChild(svgEl('line', {
              x1: rx.toFixed(1), y1: topYpt.toFixed(1),
              x2: rx.toFixed(1), y2: botYpt.toFixed(1),
              stroke: '#38BDF8',
              'stroke-width': '0.9',
              opacity: '0.58'
            }));
          });

          // Corner fan web gripping the project card
          addCardFanCobweb(projectsWebSvg, p.ax, p.ay, p.nx, p.ny, isMobile ? 22 : 30);

          // Subtle diagonal alternating chain filament to next node
          if (idx < points.length - 1) {
            const next = points[idx + 1];
            const ctrlX = (p.ax + next.nx) / 2;
            const ctrlY = (p.ay + next.ny) / 2 - 14;
            projectsWebSvg.appendChild(svgEl('path', {
              d: `M ${p.ax.toFixed(1)} ${p.ay.toFixed(1)} Q ${ctrlX.toFixed(1)} ${ctrlY.toFixed(1)} ${next.nx.toFixed(1)} ${next.ny.toFixed(1)}`,
              fill: 'none',
              stroke: '#0EA5E9',
              'stroke-width': '1',
              'stroke-dasharray': '4 4',
              opacity: '0.35'
            }));
          }
        });
      }

      window.drawProjectsSpiderWeb = drawProjectsSpiderWeb;

      if (projectsChainWrapper && chainRows.length > 0) {
        drawProjectsSpiderWeb();
        if (document.fonts && document.fonts.ready) {
          document.fonts.ready.then(drawProjectsSpiderWeb);
        }
        window.addEventListener('resize', drawProjectsSpiderWeb, { passive: true });
        setTimeout(drawProjectsSpiderWeb, 350);

        // Small Electric-Blue Spider-Man descending smoothly along the central silk thread
        if (chainSpidermanRunner) {
          gsap.fromTo(chainSpidermanRunner,
            { y: 4 },
            {
              y: () => Math.max(40, projectsChainWrapper.offsetHeight - chainSpidermanRunner.offsetHeight - 10),
              ease: 'none',
              scrollTrigger: {
                trigger: projectsChainWrapper,
                start: 'top 64%',
                end: 'bottom 58%',
                scrub: 0.65,
                invalidateOnRefresh: true
              }
            }
          );
        }

        // Bi-directional alternating reveal per row (Right -> Left -> Right -> Left)
        chainRows.forEach(row => {
          const side = row.getAttribute('data-side');
          const cardCol = row.querySelector('.chain-card-col');
          const nodeEl = row.querySelector('.chain-web-node');
          const calloutEl = row.querySelector('.chain-step-callout');
          const fromX = side === 'left' ? -56 : 56;

          const rowTL = createBidirectionalTimeline(row, {
            start: 'top 86%',
            end: 'bottom 14%'
          });

          if (nodeEl) {
            rowTL.fromTo(nodeEl,
              { scale: 0.35, opacity: 0 },
              { scale: 1, opacity: 1, duration: 0.55, ease: 'back.out(2)' },
              0
            );
          }
          if (cardCol) {
            rowTL.fromTo(cardCol,
              { x: fromX, y: 22, opacity: 0, scale: 0.96 },
              { x: 0, y: 0, opacity: 1, scale: 1, duration: 0.8, ease: 'power3.out' },
              0.08
            );
          }
          if (calloutEl) {
            rowTL.fromTo(calloutEl,
              { x: -fromX * 0.45, opacity: 0 },
              { x: 0, opacity: 1, duration: 0.65, ease: 'power3.out' },
              0.16
            );
          }
        });
      }

      // =========================================================================
      // F. SECTION 06 CONTACT & FOOTER (BI-DIRECTIONAL)
      // =========================================================================
      const contactLayout = document.querySelector('.contact-two-col-layout');
      const contactMeta = document.querySelector('.contact-meta-group');
      const contactFormCard = document.querySelector('.contact-inquiry-box');
      if (contactLayout) {
        const contactTL = createBidirectionalTimeline(contactLayout, { start: 'top 84%', end: 'bottom 16%' });
        if (contactMeta) {
          contactTL.fromTo(contactMeta, { x: -45, opacity: 0 }, { x: 0, opacity: 1, duration: 0.85 }, 0);
        }
        if (contactFormCard) {
          contactTL.fromTo(contactFormCard, { x: 45, opacity: 0 }, { x: 0, opacity: 1, duration: 0.85 }, 0.12);
        }
      }

      const footerRow = document.querySelector('.footer-row');
      if (footerRow) {
        const footerTL = createBidirectionalTimeline(footerRow, { start: 'top 95%', end: 'bottom top' });
        footerTL.fromTo(footerRow, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.75 }, 0);
      }

      // I. Subtle Parallax Movement for Ambient Orbs & Arcs
      gsap.to('.hero-ambient-orb-bl', {
        scrollTrigger: { trigger: 'body', start: 'top top', end: 'bottom bottom', scrub: 1 },
        y: 220,
        ease: 'none'
      });

      gsap.to('.hero-ambient-orb-tr', {
        scrollTrigger: { trigger: 'body', start: 'top top', end: 'bottom bottom', scrub: 1.5 },
        y: 320,
        ease: 'none'
      });

      gsap.to('.hero-orbit-arcs-bg', {
        scrollTrigger: { trigger: 'body', start: 'top top', end: 'bottom top', scrub: 0.6 },
        rotation: 180,
        ease: 'none'
      });

      gsap.to('.about-ambient-orb', {
        scrollTrigger: { trigger: '#about', start: 'top bottom', end: 'bottom top', scrub: 1 },
        y: 140,
        ease: 'none'
      });

    } else {
      // Fallback: reveal immediately if GSAP or reduced motion
      document.querySelectorAll('.reveal-on-scroll').forEach(el => el.classList.add('is-revealed'));
    }

    // =========================================================================
    // 13. DYNAMIC ANIMATED METRIC COUNTERS (VIDEO 00:08)
    // Counts numbers from 0 up to target when scrolled into view
    // =========================================================================
    function animateCounterElement(counter) {
      if (counter.getAttribute('data-animated') === 'true') return;
      const text = counter.textContent.trim();
      const match = text.match(/^(\D*)(\d+)(\D*)$/);
      if (match) {
        counter.setAttribute('data-animated', 'true');
        const prefix = match[1] || '';
        const targetNum = parseInt(match[2], 10);
        const suffix = match[3] || '';

        if (hasGSAP && !prefersReducedMotion) {
          let countObj = { val: 0 };
          gsap.to(countObj, {
            val: targetNum,
            duration: 1.4,
            ease: 'power3.out',
            onUpdate: () => {
              counter.textContent = `${prefix}${Math.round(countObj.val)}${suffix}`;
            },
            onComplete: () => {
              counter.textContent = text;
            }
          });
        }
      }
    }

    if (hasScrollTrigger) {
      document.querySelectorAll('.t-metric-val, .about-metric-number, .resume-stat-pill, .resume-metric-highlight .num').forEach(c => {
        ScrollTrigger.create({
          trigger: c,
          start: 'top 88%',
          onEnter: () => animateCounterElement(c),
          once: true
        });
      });
    }

    // =========================================================================
    // 14. INTERACTIVE 3D TILT WITH DYNAMIC SPECULAR GLARE (STEP 3.C - VIDEO 00:13 - 00:19)
    // Applies 3D perspective tilt and moving light sheen to cards on hover
    // =========================================================================
    const isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);

    if (!isTouchDevice && !prefersReducedMotion) {
      const tiltCards = document.querySelectorAll(
        '.themed-service-card, .about-pillar-card, .process-card-v2, .chain-project-card'
      );

      tiltCards.forEach(card => {
        card.classList.add('tilt-card-target');

        let glare = card.querySelector('.card-specular-glare');
        if (!glare) {
          glare = document.createElement('div');
          glare.className = 'card-specular-glare';
          card.appendChild(glare);
        }

        card.addEventListener('mousemove', (e) => {
          const rect = card.getBoundingClientRect();
          const x = e.clientX - rect.left;
          const y = e.clientY - rect.top;
          const centerX = rect.width / 2;
          const centerY = rect.height / 2;

          const maxTilt = 7.0; // Noticeable tilt
          const rotateX = -((y - centerY) / centerY) * maxTilt;
          const rotateY = ((x - centerX) / centerX) * maxTilt;

          if (hasGSAP) {
            gsap.to(card, {
              rotateX: rotateX,
              rotateY: rotateY,
              y: -8,
              transformPerspective: 1000,
              duration: 0.25,
              ease: 'power1.out'
            });
          } else {
            card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-8px) scale3d(1.02, 1.02, 1.02)`;
          }

          glare.style.background = `radial-gradient(circle 320px at ${x}px ${y}px, rgba(56, 189, 248, 0.25), transparent 75%)`;
          glare.style.opacity = '1';
        });

        card.addEventListener('mouseleave', () => {
          if (hasGSAP) {
            gsap.to(card, {
              rotateX: 0,
              rotateY: 0,
              y: 0,
              duration: 0.55,
              ease: 'power3.out'
            });
          } else {
            card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0) scale3d(1, 1, 1)';
          }
          glare.style.opacity = '0';
        });
      });
    }

  });
}

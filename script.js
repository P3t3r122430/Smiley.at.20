/* ============================================================
   Yvonne — Luxury Birthday Site — interactions
   ============================================================ */
;(() => {
  "use strict"

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  const $ = (sel, ctx = document) => ctx.querySelector(sel)
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel))

  /* ---------------------------------------------------------
     Placeholder fallback helper
     Real photos live at assets/images/photoN.jpg. Until they
     exist, we cycle through generated placeholders so the site
     is complete right now. Dropping real files in overrides them.
     --------------------------------------------------------- */
  const PLACEHOLDERS = [
    "assets/images/placeholders/ph1.png",
    "assets/images/placeholders/ph2.png",
    "assets/images/placeholders/ph3.png",
    "assets/images/placeholders/ph4.png",
    "assets/images/placeholders/ph5.png",
    "assets/images/placeholders/ph6.png",
  ]
  const TOTAL_PHOTOS = 54
  const placeholderFor = (i) => PLACEHOLDERS[i % PLACEHOLDERS.length]

  /* ---------------------------------------------------------
     Scroll progress bar
     --------------------------------------------------------- */
  const scrollBar = $("#scroll-bar")
  const onScroll = () => {
    const h = document.documentElement
    const max = h.scrollHeight - h.clientHeight
    const pct = max > 0 ? (h.scrollTop / max) * 100 : 0
    if (scrollBar) scrollBar.style.width = pct + "%"
  }
  window.addEventListener("scroll", onScroll, { passive: true })
  onScroll()

  /* ---------------------------------------------------------
     Reveal on scroll
     --------------------------------------------------------- */
  const revealEls = $$("[data-reveal]")
  if ("IntersectionObserver" in window && !prefersReduced) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in-view")
            io.unobserve(e.target)
          }
        })
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" },
    )
    revealEls.forEach((el) => io.observe(el))
  } else {
    revealEls.forEach((el) => el.classList.add("in-view"))
  }

  /* ---------------------------------------------------------
     Typewriter — May 22 message
     --------------------------------------------------------- */
  const twEl = $("#typewriter")
  const caret = $("#type-caret")
  if (twEl) {
    const fullText = twEl.getAttribute("data-text") || ""
    twEl.textContent = ""
    let started = false

    const runTypewriter = () => {
      if (started) return
      started = true
      if (prefersReduced) {
        twEl.textContent = fullText
        if (caret) caret.classList.add("done")
        return
      }
      let i = 0
      const step = () => {
        if (i <= fullText.length) {
          twEl.textContent = fullText.slice(0, i)
          i++
          const ch = fullText[i - 2]
          const delay = ch === "," ? 90 : ch === "." ? 260 : ch === "\n" ? 120 : 26
          setTimeout(step, delay)
        } else if (caret) {
          caret.classList.add("done")
        }
      }
      step()
    }

    if ("IntersectionObserver" in window) {
      const twIO = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            if (e.isIntersecting) {
              runTypewriter()
              twIO.disconnect()
            }
          })
        },
        { threshold: 0.4 },
      )
      twIO.observe(twEl)
    } else {
      runTypewriter()
    }
  }

  /* ---------------------------------------------------------
     20 Reasons I Love You
     --------------------------------------------------------- */
  const reasons = [
    "Because your smile lights up every room you walk into.",
    "Because you make ordinary moments feel extraordinary.",
    "Because of the way you laugh at your own jokes.",
    "Because you're honest, even when it's hard.",
    "Because you had the courage to tell me how you felt.",
    "Because talking to you never feels like effort.",
    "Because you see the good in people, always.",
    "Because your kindness is completely effortless.",
    "Because you make me want to be a better person.",
    "Because of the little things you don't even notice you do.",
    "Because you feel like home.",
    "Because you're my favorite hello and hardest goodbye.",
    "Because you're strong in ways you don't give yourself credit for.",
    "Because your happiness is contagious.",
    "Because you listen like every word matters.",
    "Because dreaming about the future is better with you in it.",
    "Because you turned a single message into my favorite story.",
    "Because you make 'us' feel so easy.",
    "Because I fall for you a little more every single day.",
    "Because you're Yvonne, and there is nobody else like you.",
  ]
  const reasonsGrid = $("#reasons-grid")
  if (reasonsGrid) {
    const frag = document.createDocumentFragment()
    reasons.forEach((text, idx) => {
      const num = idx + 1
      const card = document.createElement("article")
      card.className = "reason-card" + (num === 20 ? " reason-final" : "")
      card.setAttribute("data-reveal", "")
      card.innerHTML =
        '<span class="reason-num">' +
        String(num).padStart(2, "0") +
        '</span><p class="reason-text">' +
        text +
        "</p>"
      frag.appendChild(card)
    })
    reasonsGrid.appendChild(frag)
    // observe the freshly-created cards for reveal
    if ("IntersectionObserver" in window && !prefersReduced) {
      const rio = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            if (e.isIntersecting) {
              e.target.classList.add("in-view")
              rio.unobserve(e.target)
            }
          })
        },
        { threshold: 0.1 },
      )
      $$(".reason-card", reasonsGrid).forEach((el) => rio.observe(el))
    } else {
      $$(".reason-card", reasonsGrid).forEach((el) => el.classList.add("in-view"))
    }
  }

  /* ---------------------------------------------------------
     Gallery — 54 photos, lazy loaded, with fallbacks
     --------------------------------------------------------- */
  const galleryGrid = $("#gallery-grid")
  const gallerySources = []
  if (galleryGrid) {
    const frag = document.createDocumentFragment()
    for (let i = 1; i <= TOTAL_PHOTOS; i++) {
      const real = "assets/images/photo" + i + ".jpg"
      const fallback = placeholderFor(i - 1)
      gallerySources.push({ real, fallback })

      const fig = document.createElement("figure")
      fig.className = "gallery-item"
      fig.setAttribute("role", "listitem")
      fig.dataset.index = String(i - 1)

      const img = document.createElement("img")
      img.alt = "Memory " + i + " with Yvonne"
      img.loading = "lazy"
      img.decoding = "async"
      img.dataset.src = real
      img.dataset.fallback = fallback
      // start with fallback so preview is immediately populated
      img.src = fallback
      // when real photo exists it will replace on load attempt
      img.addEventListener("error", function handleErr() {
        if (this.src.indexOf(this.dataset.fallback) === -1) {
          this.src = this.dataset.fallback
        }
      })

      fig.appendChild(img)
      fig.addEventListener("click", () => openLightbox(i - 1))
      frag.appendChild(fig)
    }
    galleryGrid.appendChild(frag)

    // Attempt to upgrade to real photos when they scroll into view.
    if ("IntersectionObserver" in window) {
      const gio = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            if (!e.isIntersecting) return
            const fig = e.target
            const img = fig.querySelector("img")
            const test = new Image()
            test.onload = () => {
              // Only swap in the real photo if it actually decoded with size.
              if (test.naturalWidth > 1 && test.naturalHeight > 1) {
                img.src = img.dataset.src
              }
              fig.classList.add("lazy-loaded")
            }
            test.onerror = () => {
              fig.classList.add("lazy-loaded")
            }
            test.src = img.dataset.src
            gio.unobserve(fig)
          })
        },
        { rootMargin: "200px" },
      )
      $$(".gallery-item", galleryGrid).forEach((el) => gio.observe(el))
    }
  }

  /* ---------------------------------------------------------
     Lightbox
     --------------------------------------------------------- */
  const lightbox = $("#lightbox")
  const lbImg = $("#lightbox-img")
  const lbCounter = $("#lightbox-counter")
  let lbIndex = 0

  function currentSrc(i) {
    const el = galleryGrid && galleryGrid.querySelector('[data-index="' + i + '"] img')
    return el ? el.src : gallerySources[i].fallback
  }

  function openLightbox(i) {
    if (!lightbox) return
    lbIndex = i
    lbImg.src = currentSrc(i)
    lbImg.alt = "Memory " + (i + 1) + " with Yvonne"
    lbCounter.textContent = i + 1 + " / " + TOTAL_PHOTOS
    lightbox.hidden = false
    document.body.style.overflow = "hidden"
    $("#lightbox-close").focus()
  }
  function closeLightbox() {
    if (!lightbox) return
    lightbox.hidden = true
    document.body.style.overflow = ""
  }
  function navLightbox(dir) {
    lbIndex = (lbIndex + dir + TOTAL_PHOTOS) % TOTAL_PHOTOS
    lbImg.src = currentSrc(lbIndex)
    lbImg.alt = "Memory " + (lbIndex + 1) + " with Yvonne"
    lbCounter.textContent = lbIndex + 1 + " / " + TOTAL_PHOTOS
  }
  if (lightbox) {
    $("#lightbox-close").addEventListener("click", closeLightbox)
    $("#lightbox-prev").addEventListener("click", () => navLightbox(-1))
    $("#lightbox-next").addEventListener("click", () => navLightbox(1))
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox()
    })
    document.addEventListener("keydown", (e) => {
      if (lightbox.hidden) return
      if (e.key === "Escape") closeLightbox()
      else if (e.key === "ArrowLeft") navLightbox(-1)
      else if (e.key === "ArrowRight") navLightbox(1)
    })
  }

  /* ---------------------------------------------------------
     Confetti + hearts (single canvas, particle system)
     --------------------------------------------------------- */
  const canvas = $("#confetti-canvas")
  const ctx = canvas ? canvas.getContext("2d") : null
  let particles = []
  let rafId = null
  const COLORS = ["#d9b382", "#f0d3a8", "#e6a5a0", "#f3ece2", "#c8987a"]

  function sizeCanvas() {
    if (!canvas) return
    canvas.width = window.innerWidth
    canvas.height = window.innerHeight
  }
  sizeCanvas()
  window.addEventListener("resize", sizeCanvas)

  function heartPath(c, x, y, s) {
    c.beginPath()
    c.moveTo(x, y + s * 0.3)
    c.bezierCurveTo(x, y, x - s * 0.5, y, x - s * 0.5, y + s * 0.3)
    c.bezierCurveTo(x - s * 0.5, y + s * 0.6, x, y + s * 0.85, x, y + s)
    c.bezierCurveTo(x, y + s * 0.85, x + s * 0.5, y + s * 0.6, x + s * 0.5, y + s * 0.3)
    c.bezierCurveTo(x + s * 0.5, y, x, y, x, y + s * 0.3)
    c.closePath()
  }

  function spawnConfetti(count) {
    for (let i = 0; i < count; i++) {
      particles.push({
        type: "confetti",
        x: Math.random() * canvas.width,
        y: -20 - Math.random() * canvas.height * 0.3,
        w: 6 + Math.random() * 6,
        h: 8 + Math.random() * 8,
        color: COLORS[(Math.random() * COLORS.length) | 0],
        vx: -1.5 + Math.random() * 3,
        vy: 2 + Math.random() * 3.5,
        rot: Math.random() * Math.PI,
        vr: -0.2 + Math.random() * 0.4,
        life: 1,
      })
    }
    startLoop()
  }

  function spawnHearts(count) {
    for (let i = 0; i < count; i++) {
      particles.push({
        type: "heart",
        x: canvas.width / 2 + (-120 + Math.random() * 240),
        y: canvas.height + 20,
        s: 14 + Math.random() * 20,
        color: Math.random() > 0.5 ? "#e6a5a0" : "#d9b382",
        vx: -0.6 + Math.random() * 1.2,
        vy: -(2 + Math.random() * 3),
        rot: -0.3 + Math.random() * 0.6,
        sway: Math.random() * Math.PI * 2,
        life: 1,
      })
    }
    startLoop()
  }

  function loop() {
    if (!ctx) return
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    particles.forEach((p) => {
      if (p.type === "confetti") {
        p.x += p.vx
        p.y += p.vy
        p.vy += 0.03
        p.rot += p.vr
        ctx.save()
        ctx.translate(p.x, p.y)
        ctx.rotate(p.rot)
        ctx.fillStyle = p.color
        ctx.globalAlpha = Math.max(0, p.life)
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h)
        ctx.restore()
        if (p.y > canvas.height + 30) p.life = 0
      } else {
        p.sway += 0.05
        p.x += p.vx + Math.sin(p.sway) * 0.6
        p.y += p.vy
        p.life -= 0.006
        ctx.save()
        ctx.translate(p.x, p.y)
        ctx.rotate(p.rot)
        ctx.fillStyle = p.color
        ctx.globalAlpha = Math.max(0, p.life)
        ctx.shadowColor = p.color
        ctx.shadowBlur = 12
        heartPath(ctx, 0, -p.s / 2, p.s)
        ctx.fill()
        ctx.restore()
        if (p.y < -40 || p.life <= 0) p.life = 0
      }
    })
    particles = particles.filter((p) => p.life > 0)
    if (particles.length > 0) {
      rafId = requestAnimationFrame(loop)
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      rafId = null
    }
  }
  function startLoop() {
    if (!rafId && !prefersReduced) rafId = requestAnimationFrame(loop)
    else if (prefersReduced && ctx) {
      // draw one static frame
      loop()
      cancelAnimationFrame(rafId)
      rafId = null
    }
  }

  /* ---------------------------------------------------------
     Make a wish — cake candles
     --------------------------------------------------------- */
  const cake = $("#cake")
  const wishHint = $("#wish-hint")
  const liveRegion = $("#live-region")
  let candlesOut = false
  if (cake) {
    const blowOut = () => {
      if (candlesOut) return
      candlesOut = true
      $$(".candle", cake).forEach((c, idx) => {
        setTimeout(() => c.classList.add("out"), idx * 120)
      })
      setTimeout(() => {
        if (wishHint) wishHint.textContent = "Your wish is on its way \u2764\ufe0f"
        spawnConfetti(120)
        if (liveRegion) liveRegion.textContent = "Candles blown out. Happy birthday, Smiley!"
      }, 700)
    }
    cake.addEventListener("click", blowOut)
    cake.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault()
        blowOut()
      }
    })
  }

  /* ---------------------------------------------------------
     Final surprise — gift button
     --------------------------------------------------------- */
  const giftBtn = $("#gift-btn")
  const finalMsg = $("#final-message")
  if (giftBtn && finalMsg) {
    giftBtn.addEventListener("click", () => {
      giftBtn.classList.add("opened")
      finalMsg.hidden = false
      spawnConfetti(160)
      spawnHearts(40)
      // a second wave of hearts for effect
      setTimeout(() => spawnHearts(30), 700)
      setTimeout(() => spawnConfetti(80), 900)
      finalMsg.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth", block: "center" })
    })
  }

  /* ---------------------------------------------------------
     Background music toggle
     --------------------------------------------------------- */
  const musicBtn = $("#music-toggle")
  const audio = $("#bg-music")
  if (musicBtn && audio) {
    musicBtn.addEventListener("click", () => {
      if (audio.paused) {
        audio.play().then(
          () => {
            musicBtn.setAttribute("aria-pressed", "true")
            musicBtn.title = "Pause music"
          },
          () => {
            // no source / autoplay blocked — keep silent gracefully
            musicBtn.setAttribute("aria-pressed", "false")
          },
        )
      } else {
        audio.pause()
        musicBtn.setAttribute("aria-pressed", "false")
        musicBtn.title = "Play music"
      }
    })
  }
})()
/* ============================================================
   YVONNE BIRTHDAY SITE — CINEMATIC INTERACTION PATCH
   Add before final closing })()
   ============================================================ */


/* ---------------------------------------------------------
   Countdown to Birthday
   --------------------------------------------------------- */

const birthdayDate = new Date("July 22, 2026 00:00:00").getTime()

function updateCountdown(){

  const now = new Date().getTime()
  const distance = birthdayDate - now

  if(distance <= 0) return

  const days = Math.floor(distance / (1000 * 60 * 60 * 24))
  const hours = Math.floor(
    (distance % (1000 * 60 * 60 * 24)) /
    (1000 * 60 * 60)
  )

  const minutes = Math.floor(
    (distance % (1000 * 60 * 60)) /
    (1000 * 60)
  )

  const seconds = Math.floor(
    (distance % (1000 * 60)) /
    1000
  )


  const d = document.querySelector("#days")
  const h = document.querySelector("#hours")
  const m = document.querySelector("#minutes")
  const s = document.querySelector("#seconds")


  if(d) d.textContent = days
  if(h) h.textContent = hours
  if(m) m.textContent = minutes
  if(s) s.textContent = seconds

}

setInterval(updateCountdown,1000)
updateCountdown()



/* ---------------------------------------------------------
   Floating hearts on click
   --------------------------------------------------------- */

document.addEventListener("click",(e)=>{

  if(e.target.closest("button")) return


  const heart=document.createElement("span")

  heart.innerHTML="❤"

  heart.style.position="fixed"
  heart.style.left=e.clientX+"px"
  heart.style.top=e.clientY+"px"
  heart.style.pointerEvents="none"
  heart.style.zIndex="999"
  heart.style.fontSize=
    (14 + Math.random()*18)+"px"
  heart.style.color=
    Math.random()>0.5
    ? "#e6a5a0"
    : "#d9b382"


  document.body.appendChild(heart)


  heart.animate(
    [
      {
        transform:"translateY(0) scale(1)",
        opacity:1
      },
      {
        transform:"translateY(-120px) scale(1.6)",
        opacity:0
      }
    ],
    {
      duration:1200,
      easing:"ease-out"
    }
  )


  setTimeout(()=>{
    heart.remove()
  },1200)

})



/* ---------------------------------------------------------
   Hero parallax effect
   --------------------------------------------------------- */

const heroPhoto=document.querySelector(".hero-photo")

window.addEventListener("scroll",()=>{

  if(!heroPhoto) return

  const offset =
    window.scrollY * 0.08

  heroPhoto.style.transform =
    `scale(1.05) translateY(${offset}px)`

})



/* ---------------------------------------------------------
   Secret message reveal
   --------------------------------------------------------- */

const hiddenMessage =
document.querySelector(".secret-message")


if(hiddenMessage){

 document.addEventListener("keydown",(e)=>{

   if(
    e.key.toLowerCase()==="s" &&
    e.shiftKey
   ){

    hiddenMessage.classList.toggle("show")

   }

 })

}



/* ---------------------------------------------------------
   Image loading cinematic effect
   --------------------------------------------------------- */

document.querySelectorAll("img")
.forEach(img=>{

 img.addEventListener("load",()=>{

   img.classList.add("image-ready")

 })

})



/* ---------------------------------------------------------
   Auto pause videos when leaving screen
   --------------------------------------------------------- */

const videos =
document.querySelectorAll("video")


if("IntersectionObserver" in window){

 const videoObserver =
 new IntersectionObserver(entries=>{

 entries.forEach(entry=>{

   const video=entry.target

   if(!entry.isIntersecting){
      video.pause()
   }

 })

 })

 videos.forEach(video=>{
   videoObserver.observe(video)
 })

}



/* ---------------------------------------------------------
   Birthday opening sequence
   --------------------------------------------------------- */

window.addEventListener("load",()=>{

 document.body.classList.add("loaded")


 setTimeout(()=>{

   if(typeof spawnHearts==="function"){
      spawnHearts(25)
   }

 },2500)

})
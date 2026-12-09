/* Menu (show/hidden) */
const navMenu = document.getElementById("nav-menu"),
  navToggle = document.getElementById("nav-toggle"),
  navClose = document.getElementById("nav-close")

/* Menu (show) */
if (navToggle) {
  navToggle.addEventListener("click", () => {
    navMenu.classList.add("show-menu")
  })
}

/* Menu (hidden) */
if (navClose) {
  navClose.addEventListener("click", () => {
    navMenu.classList.remove("show-menu")
  })
}

/* Mobile menu */
const navLink = document.querySelectorAll(".nav-link")

function linkAction() {
  const navMenu = document.getElementById("nav-menu")
  navMenu.classList.remove("show-menu")
}
navLink.forEach((n) => n.addEventListener("click", linkAction))



const startOnePassAutoScroll = (carousel, duration = 18000, delay = 2000) => {
  if (!carousel) return
  const maxScroll = carousel.scrollWidth - carousel.clientWidth
  if (maxScroll <= 0) return

  let startTime = null
  let rafId = null
  let isAutoScrolling = true

  const stop = () => {
    isAutoScrolling = false
  }

  const animate = (timestamp) => {
    if (!startTime) startTime = timestamp
    const elapsed = timestamp - startTime
    const progress = Math.min(elapsed / duration, 1)
    carousel.scrollLeft = Math.round(maxScroll * progress)

    if (progress < 1 && isAutoScrolling) {
      rafId = requestAnimationFrame(animate)
    }
  }

  setTimeout(() => {
    rafId = requestAnimationFrame(animate)
  }, delay)

  return stop
}

/* Make a carousel easy to navigate with the mouse:
   - click-and-drag to scroll (matches the grab cursor on cards)
   - vertical mouse wheel scrolls the row horizontally, releasing to the
     page once the row reaches either end
   Touch devices keep their native horizontal scrolling. */
const enableCarouselNav = (carousel, onInteract) => {
  if (!carousel) return

  let isDown = false
  let startX = 0
  let startScroll = 0
  let moved = false

  carousel.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return
    isDown = true
    moved = false
    startX = e.clientX
    startScroll = carousel.scrollLeft
    carousel.classList.add("is-dragging")
    if (onInteract) onInteract()
  })

  carousel.addEventListener("pointermove", (e) => {
    if (!isDown) return
    const dx = e.clientX - startX
    if (Math.abs(dx) > 4) moved = true
    carousel.scrollLeft = startScroll - dx
  })

  const endDrag = () => {
    if (!isDown) return
    isDown = false
    carousel.classList.remove("is-dragging")
  }
  carousel.addEventListener("pointerup", endDrag)
  carousel.addEventListener("pointerleave", endDrag)
  carousel.addEventListener("pointercancel", endDrag)

  // Swallow the click that fires right after a real drag so card links
  // aren't triggered accidentally
  carousel.addEventListener("click", (e) => {
    if (moved) {
      e.preventDefault()
      e.stopPropagation()
      moved = false
    }
  }, true)

  // Stop the browser's native image/link drag ghost while dragging
  carousel.addEventListener("dragstart", (e) => e.preventDefault())

  carousel.addEventListener("wheel", (e) => {
    if (e.deltaY === 0) return
    const atStart = carousel.scrollLeft <= 0
    const atEnd = carousel.scrollLeft + carousel.clientWidth >= carousel.scrollWidth - 1
    if ((e.deltaY > 0 && atEnd) || (e.deltaY < 0 && atStart)) return
    carousel.scrollLeft += e.deltaY
    e.preventDefault()
    if (onInteract) onInteract()
  }, { passive: false })
}

/* Auto-tag events as Past / Upcoming */
document.querySelectorAll(".event-card[data-event-date]").forEach(card => {
  const raw = card.getAttribute("data-event-date")
  if (!raw) return
  const [year, month, day] = raw.split("-").map(Number)
  const now = new Date()
  // With a day (YYYY-MM-DD) the event ends at the end of that day; otherwise the last day of the month
  const eventEnd = day ? new Date(year, month - 1, day, 23, 59, 59) : new Date(year, month, 0, 23, 59, 59)
  const isPast = now > eventEnd
  const badge = document.createElement("span")
  badge.className = isPast ? "event-status event-status-past" : "event-status event-status-upcoming"
  badge.textContent = isPast ? "Past" : "Upcoming"
  card.querySelector(".event-card-header").appendChild(badge)
})

/* Events Carousel Navigation */
const eventsPrevBtn = document.getElementById("eventsPrevBtn")
const eventsNextBtn = document.getElementById("eventsNextBtn")
const eventsCarousel = document.querySelector(".events-carousel")
const eventsSlider = document.querySelector(".events-slider")

if (eventsPrevBtn && eventsNextBtn && eventsCarousel && eventsSlider) {
  const eventCardWidth = 360
  const eventGap = 32
  const eventScrollAmount = eventCardWidth + eventGap

  const stopAutoScroll = startOnePassAutoScroll(eventsCarousel)
  enableCarouselNav(eventsCarousel, stopAutoScroll)

  eventsPrevBtn.addEventListener("click", () => {
    stopAutoScroll()
    eventsCarousel.scrollBy({ left: -eventScrollAmount, behavior: "smooth" })
  })

  eventsNextBtn.addEventListener("click", () => {
    stopAutoScroll()
    eventsCarousel.scrollBy({ left: eventScrollAmount, behavior: "smooth" })
  })
}

/* Videos Carousel Navigation (autoplay + infinite reset) */
const videosPrevBtn = document.getElementById("videosPrevBtn")
const videosNextBtn = document.getElementById("videosNextBtn")
const videosCarousel = document.querySelector(".videos-carousel")
const videosSlider = document.querySelector(".videos-slider")

if (videosPrevBtn && videosNextBtn && videosCarousel && videosSlider) {
  const videoCardWidth = 360
  const videoGap = 32
  const videoScrollAmount = videoCardWidth + videoGap

  let autoIntervalId = null

  const startAuto = (interval = 3500) => {
    if (autoIntervalId) clearInterval(autoIntervalId)
    autoIntervalId = setInterval(() => {
      // If we're at (or near) the end of the duplicated slider, jump back to start
      if (videosCarousel.scrollLeft + videosCarousel.clientWidth >= videosSlider.scrollWidth - 10) {
        videosCarousel.scrollLeft = 0
      } else {
        videosCarousel.scrollBy({ left: videoScrollAmount, behavior: "smooth" })
      }
    }, interval)
  }

  const stopAuto = () => {
    if (autoIntervalId) {
      clearInterval(autoIntervalId)
      autoIntervalId = null
    }
  }

  videosPrevBtn.addEventListener("click", () => {
    stopAuto()
    videosCarousel.scrollBy({ left: -videoScrollAmount, behavior: "smooth" })
  })

  videosNextBtn.addEventListener("click", () => {
    stopAuto()
    videosCarousel.scrollBy({ left: videoScrollAmount, behavior: "smooth" })
  })

  videosCarousel.addEventListener("mouseenter", stopAuto)
  videosCarousel.addEventListener("mouseleave", () => startAuto(3500))

  enableCarouselNav(videosCarousel, stopAuto)

  // Start autoplay
  startAuto(3500)
}

/* Video play button — embed YouTube iframe on click */
document.querySelectorAll(".video-play-btn").forEach(btn => {
  btn.addEventListener("click", (e) => {
    e.preventDefault()
    const videoId = btn.getAttribute("data-video-id")
    if (!videoId) return
    const thumbnail = btn.closest(".video-card-thumbnail")
    thumbnail.classList.add("playing")
    thumbnail.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + encodeURIComponent(videoId) + '?autoplay=1&rel=0" allow="autoplay; encrypted-media" allowfullscreen title="YouTube video"></iframe>'
  })
})

/* Certifications Carousel Navigation */
const certsPrevBtn = document.getElementById("certsPrevBtn")
const certsNextBtn = document.getElementById("certsNextBtn")
const certsCarousel = document.querySelector(".certs-carousel")
const certsSlider = document.querySelector(".certs-slider")

if (certsPrevBtn && certsNextBtn && certsCarousel && certsSlider) {
  const certCardWidth = 300
  const certGap = 32
  const certScrollAmount = certCardWidth + certGap

  const stopAutoScroll = startOnePassAutoScroll(certsCarousel, 16000)
  enableCarouselNav(certsCarousel, stopAutoScroll)

  certsPrevBtn.addEventListener("click", () => {
    stopAutoScroll()
    certsCarousel.scrollBy({ left: -certScrollAmount, behavior: "smooth" })
  })

  certsNextBtn.addEventListener("click", () => {
    stopAutoScroll()
    certsCarousel.scrollBy({ left: certScrollAmount, behavior: "smooth" })
  })
}

/* Hobbies Carousel Navigation */
const hobbiesPrevBtn = document.getElementById("hobbiesPrevBtn")
const hobbiesNextBtn = document.getElementById("hobbiesNextBtn")
const hobbiesCarousel = document.querySelector(".hobbies-carousel")
const hobbiesSlider = document.querySelector(".hobbies-slider")

if (hobbiesPrevBtn && hobbiesNextBtn && hobbiesCarousel && hobbiesSlider) {
  const hobbyCardWidth = 360
  const hobbyGap = 32
  const hobbyScrollAmount = hobbyCardWidth + hobbyGap

  const stopAutoScroll = startOnePassAutoScroll(hobbiesCarousel, 18000)
  enableCarouselNav(hobbiesCarousel, stopAutoScroll)

  hobbiesPrevBtn.addEventListener("click", () => {
    stopAutoScroll()
    hobbiesCarousel.scrollBy({ left: -hobbyScrollAmount, behavior: "smooth" })
  })

  hobbiesNextBtn.addEventListener("click", () => {
    stopAutoScroll()
    hobbiesCarousel.scrollBy({ left: hobbyScrollAmount, behavior: "smooth" })
  })
}

/* Community grid — staggered reveal when scrolled into view */
const communityGrid = document.getElementById("community-grid")
if (communityGrid) {
  const chips = communityGrid.querySelectorAll(".community-chip")
  if ("IntersectionObserver" in window) {
    const communityObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return
        const chip = entry.target
        const idx = Array.prototype.indexOf.call(chips, chip)
        chip.style.transitionDelay = (idx * 80) + "ms"
        chip.classList.add("is-visible")
        observer.unobserve(chip)
      })
    }, { threshold: 0.2 })
    chips.forEach(chip => communityObserver.observe(chip))
  } else {
    chips.forEach(chip => chip.classList.add("is-visible"))
  }
}

/* Scroll sections (active link) */
const sections = document.querySelectorAll("section[id]")

function scrollActive() {
  const scrollY = window.pageYOffset

  sections.forEach((current) => {
    const sectionHeight = current.offsetHeight
    const sectionTop = current.offsetTop - 50
    const sectionId = current.getAttribute("id")

    if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
      document
        .querySelector(".nav-menu a[href*=" + sectionId + "]")
        .classList.add("active-link")
    } else {
      document
        .querySelector(".nav-menu a[href*=" + sectionId + "]")
        .classList.remove("active-link")
    }
  })
}
window.addEventListener("scroll", scrollActive)

/* Background header */
function scrollHeader() {
  const nav = document.getElementById("header")

  if (this.scrollY >= 80) nav.classList.add("scroll-header")
  else nav.classList.remove("scroll-header")
}
window.addEventListener("scroll", scrollHeader)

/* Show scroll to top */
function scrollUp() {
  const scrollUp = document.getElementById("scroll-up")

  if (this.scrollY >= 560) scrollUp.classList.add("show-scroll")
  else scrollUp.classList.remove("show-scroll")
}
window.addEventListener("scroll", scrollUp)

/* Dark/Light mode */
const themeButton = document.getElementById("theme-button")
const darkTheme = "dark-theme"
const iconTheme = "fa-sun"

const selectedTheme = localStorage.getItem("selected-theme")
const selectedIcon = localStorage.getItem("selected-icon")

const getCurrentTheme = () =>
  document.body.classList.contains(darkTheme) ? "dark" : "light"
const getCurrentIcon = () =>
  themeButton.classList.contains(iconTheme) ? "fa-moon" : "fa-sun"

if (selectedTheme) {
  document.body.classList[selectedTheme === "dark" ? "add" : "remove"](darkTheme)
  themeButton.classList[selectedIcon === "fa-moon" ? "add" : "remove"](iconTheme)
}

themeButton.addEventListener("click", () => {
  document.body.classList.toggle(darkTheme)
  themeButton.classList.toggle(iconTheme)

  localStorage.setItem("selected-theme", getCurrentTheme())
  localStorage.setItem("selected-icon", getCurrentIcon())
})

/* Mail integration */
document.addEventListener("DOMContentLoaded", function () {
  // Fetch Medium articles immediately (independent of emailjs)
  fetchMediumArticles()

  // Initialize emailjs separately so a failure doesn't block articles
  try {
    emailjs.init("A_K7ptC5vuZYam6qG")
  } catch (e) {
    console.warn('emailjs init failed:', e)
  }
})

/* Toast notifications (multilingual, based on the contact message's language) */
const toastMessages = {
  en: {
    success: { title: "Message sent!", text: "Thanks for reaching out — I'll get back to you soon." },
    error: { title: "Something went wrong", text: "Your message couldn't be sent. Please try again or email me directly." }
  },
  fr: {
    success: { title: "Message envoyé !", text: "Merci de m'avoir contacté, je vous répondrai bientôt." },
    error: { title: "Une erreur est survenue", text: "Votre message n'a pas pu être envoyé. Réessayez ou écrivez-moi directement." }
  },
  nl: {
    success: { title: "Bericht verzonden!", text: "Bedankt voor je bericht, ik neem snel contact met je op." },
    error: { title: "Er is iets misgegaan", text: "Je bericht kon niet worden verzonden. Probeer het opnieuw of mail me rechtstreeks." }
  },
  es: {
    success: { title: "¡Mensaje enviado!", text: "Gracias por escribirme, te responderé pronto." },
    error: { title: "Algo salió mal", text: "Tu mensaje no se pudo enviar. Inténtalo de nuevo o escríbeme directamente." }
  },
  de: {
    success: { title: "Nachricht gesendet!", text: "Danke für deine Nachricht, ich melde mich bald bei dir." },
    error: { title: "Etwas ist schiefgelaufen", text: "Deine Nachricht konnte nicht gesendet werden. Versuche es erneut oder schreib mir direkt." }
  },
  ar: {
    success: { title: "تم إرسال الرسالة!", text: "شكراً لتواصلك معي، سأرد عليك قريباً." },
    error: { title: "حدث خطأ ما", text: "تعذر إرسال رسالتك. حاول مرة أخرى أو راسلني مباشرة." }
  }
}

const languageKeywords = {
  fr: ["bonjour", "salut", "merci", "etre", "avec", "pour", "vous", "tres", "cordialement", "sincerement", "projet", "interesse", "interessee", "disponible", "entreprise", "equipe", "aussi", "alors", "donc", "mais", "nous", "votre", "notre", "serait", "voudrais", "pouvez", "contacter", "je suis"],
  nl: ["hallo", "dag", "alstublieft", "graag", "groet", "groeten", "bedankt", "dank", "bedrijf", "geinteresseerd", "beschikbaar", "vriendelijke", "mogelijkheid", "zou", "kunt", "ik ben"],
  es: ["hola", "gracias", "saludos", "cordialmente", "atentamente", "interesado", "interesada", "disponible", "empresa", "proyecto", "quisiera", "gustaria", "podria", "contactar", "equipo", "tambien", "pero", "usted"],
  de: ["hallo", "danke", "bitte", "freundlichen", "gruessen", "grussen", "projekt", "interessiert", "verfuegbar", "unternehmen", "kontaktieren", "gerne", "herzlich", "auch", "aber", "koennen", "moechte", "ich bin"]
}

function stripDiacritics(text) {
  return text.normalize("NFD").replace(/[̀-ͯ]/g, "")
}

function detectMessageLanguage(text) {
  if (!text) return "en"
  const trimmed = text.trim()
  if (/[؀-ۿ]/.test(trimmed)) return "ar"

  const lowerRaw = trimmed.toLowerCase()
  const lowerAscii = stripDiacritics(lowerRaw)

  const scores = { fr: 0, nl: 0, es: 0, de: 0 }

  if (/[éèêëàâùûôçœ]/.test(lowerRaw)) scores.fr += 2
  if (/[ëïĳ]/.test(lowerRaw)) scores.nl += 1
  if (/[ñáíóú¿¡]/.test(lowerRaw)) scores.es += 2
  if (/[äöüß]/.test(lowerRaw)) scores.de += 2

  Object.keys(languageKeywords).forEach((lang) => {
    languageKeywords[lang].forEach((word) => {
      const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
      const pattern = new RegExp("\\b" + escaped + "\\b", "i")
      if (pattern.test(lowerAscii)) scores[lang] += 1
    })
  })

  let bestLang = "en"
  let bestScore = 0
  Object.keys(scores).forEach((lang) => {
    if (scores[lang] > bestScore) {
      bestScore = scores[lang]
      bestLang = lang
    }
  })

  return bestLang
}

function getToastContainer() {
  let container = document.querySelector(".toast-container")
  if (!container) {
    container = document.createElement("div")
    container.className = "toast-container"
    document.body.appendChild(container)
  }
  return container
}

function showToast(type, lang) {
  const dict = toastMessages[lang] || toastMessages.en
  const content = dict[type] || toastMessages.en[type]

  const toast = document.createElement("div")
  toast.className = "toast" + (type === "error" ? " toast-error" : "")
  if (lang === "ar") toast.dir = "rtl"

  const icon = document.createElement("i")
  icon.className = "toast-icon fas " + (type === "error" ? "fa-exclamation-circle" : "fa-check-circle")

  const body = document.createElement("div")
  body.className = "toast-content"

  const title = document.createElement("p")
  title.className = "toast-title"
  title.textContent = content.title

  const text = document.createElement("p")
  text.className = "toast-text"
  text.textContent = content.text

  body.appendChild(title)
  body.appendChild(text)

  const closeBtn = document.createElement("button")
  closeBtn.className = "toast-close"
  closeBtn.setAttribute("aria-label", "Close notification")
  const closeIcon = document.createElement("i")
  closeIcon.className = "fas fa-times"
  closeBtn.appendChild(closeIcon)

  toast.appendChild(icon)
  toast.appendChild(body)
  toast.appendChild(closeBtn)

  const container = getToastContainer()
  container.appendChild(toast)

  requestAnimationFrame(() => toast.classList.add("toast-show"))

  const dismiss = () => {
    toast.classList.remove("toast-show")
    setTimeout(() => toast.remove(), 300)
  }

  const autoDismiss = setTimeout(dismiss, 6000)
  closeBtn.addEventListener("click", () => {
    clearTimeout(autoDismiss)
    dismiss()
  })
}

document.getElementById('contact-form').addEventListener('submit', function (event) {
  event.preventDefault()

  const messageField = document.getElementById('message')
  const lang = detectMessageLanguage(messageField ? messageField.value : '')
  const form = this

  emailjs.sendForm('service_k16cehm', 'template_cq4lg79', this)
    .then(function (response) {
      console.log('Success!', response.status, response.text)
      showToast('success', lang)
      form.reset()
    }, function (error) {
      console.log('Failed...', error)
      showToast('error', lang)
    })
})

/* Sample articles fallback */
const sampleArticles = [
  {
    title: "Building Scalable Backend Systems with Python",
    link: "https://medium.com/@badrvkacimi",
    pubDate: new Date(2024, 10, 15).toISOString(),
    author: 'Badr Kacimi'
  },
  {
    title: "Financial Data Processing in Banking Systems",
    link: "https://medium.com/@badrvkacimi",
    pubDate: new Date(2024, 10, 8).toISOString(),
    author: 'Badr Kacimi'
  },
  {
    title: "Microservices Architecture Best Practices",
    link: "https://medium.com/@badrvkacimi",
    pubDate: new Date(2024, 9, 25).toISOString(),
    author: 'Badr Kacimi'
  },
  {
    title: "Trade Finance Solutions for Modern Commerce",
    link: "https://medium.com/@badrvkacimi",
    pubDate: new Date(2024, 9, 18).toISOString(),
    author: 'Badr Kacimi'
  },
  {
    title: "API Design Patterns and Best Practices",
    link: "https://medium.com/@badrvkacimi",
    pubDate: new Date(2024, 9, 10).toISOString(),
    author: 'Badr Kacimi'
  },
  {
    title: "Cloud Infrastructure Optimization Strategies",
    link: "https://medium.com/@badrvkacimi",
    pubDate: new Date(2024, 8, 28).toISOString(),
    author: 'Badr Kacimi'
  }
]

/* Fetch Medium Articles from RSS Feed */
function fetchMediumArticles() {
  const mediumFeedElement = document.getElementById('medium-feed')
  if (!mediumFeedElement) return

  const rssUrl = 'https://api.rss2json.com/v1/api.json?rss_url=' + encodeURIComponent('https://medium.com/feed/@badrkacimi')

  fetch(rssUrl)
    .then(function(response) { return response.json() })
    .then(function(data) {
      if (data.status === 'ok' && data.items && data.items.length > 0) {
        const articles = data.items.map(function(item) {
          // Extract thumbnail: try thumbnail field first, then parse first <img> from description/content
          var thumb = item.thumbnail || ''
          if (!thumb && item.description) {
            var imgMatch = item.description.match(/<img[^>]+src=["']([^"']+)["']/)
            if (imgMatch) thumb = imgMatch[1]
          }
          if (!thumb && item.content) {
            var contentMatch = item.content.match(/<img[^>]+src=["']([^"']+)["']/)
            if (contentMatch) thumb = contentMatch[1]
          }
          // Extract a short description text (strip HTML)
          var descText = ''
          if (item.description) {
            descText = item.description.replace(/<[^>]*>/g, '').trim().substring(0, 120)
            if (item.description.replace(/<[^>]*>/g, '').trim().length > 120) descText += '...'
          }
          return {
            title: item.title,
            link: item.link,
            pubDate: item.pubDate,
            thumbnail: thumb,
            excerpt: descText,
            author: item.author || 'Badr Kacimi'
          }
        })
        displayArticles(articles, mediumFeedElement)
      } else {
        displayArticles(sampleArticles, mediumFeedElement)
      }
    })
    .catch(function() {
      displayArticles(sampleArticles, mediumFeedElement)
    })
}

function displayArticles(articles, container) {
  container.innerHTML = ''

  if (!articles || articles.length === 0) {
    container.innerHTML = '<p style="text-align: center; padding: 20px;">No articles available.</p>'
    return
  }

  // Show only the last 5 articles
  var latestArticles = articles.slice(0, 5)

  latestArticles.forEach(function(article) {
    var card = createMediumArticleCard(article)
    container.appendChild(card)
  })
}

function createMediumArticleCard(article) {
  var card = document.createElement('div')
  card.className = 'medium-article-card'
  
  // Extract/construct article data
  var title = (article.title || 'Untitled Article').replace(/<[^>]*>/g, '').substring(0, 75)
  var link = article.link || article.url || 'https://medium.com/@badrvkacimi'
  var pubDate = article.pubDate || article.createdAt || new Date().toISOString()
  
  // Use thumbnail from Medium or fallback to placeholder
  var imageUrl = article.thumbnail || ''
  if (!imageUrl) {
    var colors = ['FF6B6B', '4ECDC4', '45B7D1', 'FFA07A', '98D8C8', 'F7DC6F']
    var randomColor = colors[Math.floor(Math.random() * colors.length)]
    imageUrl = 'https://placehold.co/600x400/' + randomColor + '/FFFFFF?text=Article'
  }
  
  // Format date
  var formattedDate = new Date(pubDate).toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'short',
    day: 'numeric'
  })

  // Build card using DOM APIs to prevent XSS
  var imgWrapper = document.createElement('div')
  imgWrapper.className = 'medium-article-image'
  var img = document.createElement('img')
  img.src = imageUrl
  img.alt = title
  img.loading = 'lazy'
  imgWrapper.appendChild(img)

  // Create article header similar to event cards
  var header = document.createElement('div')
  header.className = 'article-card-header'
  
  var authorBadge = document.createElement('span')
  authorBadge.className = 'article-author-badge'
  var authorIcon = document.createElement('i')
  authorIcon.className = 'fas fa-user'
  authorBadge.appendChild(authorIcon)
  authorBadge.appendChild(document.createTextNode(' ' + (article.author || 'Badr Kacimi')))
  
  var dateBadge = document.createElement('span')
  dateBadge.className = 'article-date-badge'
  var calIcon = document.createElement('i')
  calIcon.className = 'fas fa-calendar-alt'
  dateBadge.appendChild(calIcon)
  dateBadge.appendChild(document.createTextNode(' ' + formattedDate))
  
  header.appendChild(authorBadge)
  header.appendChild(dateBadge)

  var content = document.createElement('div')
  content.className = 'medium-article-content'

  var h3 = document.createElement('h3')
  h3.className = 'medium-article-title'
  h3.textContent = title

  // Add excerpt if available
  var excerpt = article.excerpt || ''
  if (excerpt) {
    var excerptEl = document.createElement('p')
    excerptEl.className = 'medium-article-excerpt'
    excerptEl.textContent = excerpt
    content.appendChild(h3)
    content.appendChild(excerptEl)
  } else {
    content.appendChild(h3)
  }

  var a = document.createElement('a')
  a.href = link
  a.target = '_blank'
  a.rel = 'noopener noreferrer'
  a.className = 'medium-article-link'
  a.textContent = 'Read More '
  var arrowIcon = document.createElement('i')
  arrowIcon.className = 'fas fa-arrow-right'
  a.appendChild(arrowIcon)

  content.appendChild(a)

  card.appendChild(imgWrapper)
  card.appendChild(header)
  card.appendChild(content)
  
  return card
}

// Removed duplicate call - fetchMediumArticles is called from DOMContentLoaded handler above

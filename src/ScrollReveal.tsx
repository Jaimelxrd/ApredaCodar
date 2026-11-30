import { useEffect, useRef, type ReactNode } from 'react'

const homeTargets = '.hero-copy,.hero-visual,.intro-grid>*,.image-carousel-heading,.image-carousel-slide,.section-heading,.course-card,.feature-grid>*,.center-heading,.step,.cta-inner>*'

export default function ScrollReveal({ children, className = 'home-scroll-reveal', selector = homeTargets }: { children: ReactNode; className?: string; selector?: string }) {
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const node = root.current
    if (!node || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return

    const observed = new WeakSet<Element>()
    let order = 0
    const revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return
      entry.target.classList.add('is-visible')
      revealObserver.unobserve(entry.target)
    }), { threshold: 0.12, rootMargin: '0px 0px -36px 0px' })

    const observeTargets = () => node.querySelectorAll<HTMLElement>(selector).forEach(element => {
      if (observed.has(element)) return
      observed.add(element)
      element.classList.add('scroll-reveal')
      element.style.setProperty('--reveal-delay', `${(order++ % 4) * 75}ms`)
      revealObserver.observe(element)
    })

    observeTargets()
    const mutations = new MutationObserver(observeTargets)
    mutations.observe(node, { childList: true, subtree: true })
    return () => { mutations.disconnect(); revealObserver.disconnect() }
  }, [selector])

  return <div className={className} ref={root}>{children}</div>
}

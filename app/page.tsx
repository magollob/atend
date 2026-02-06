"use client"

import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { ChevronDown } from "lucide-react"
import Image from "next/image"

export default function LandingPage() {
  const [isVisible, setIsVisible] = useState(false)
  const [visitCount, setVisitCount] = useState(10)
  const [showWristImage, setShowWristImage] = useState(false)
  const [selectedModel, setSelectedModel] = useState<string | null>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const calculateVisits = () => {
      const now = new Date()
      const hours = now.getHours()
      const minutes = now.getMinutes()

      let minutesSinceStart: number

      if (hours >= 1) {
        minutesSinceStart = (hours - 1) * 60 + minutes
      } else {
        minutesSinceStart = 23 * 60 + minutes
      }

      const totalMinutes = 23 * 60 + 30 // 1410 minutes

      if (hours === 0 && minutes > 30) {
        return 500
      }

      const progress = Math.min(minutesSinceStart / totalMinutes, 1)
      const visits = Math.floor(10 + 490 * progress)

      const randomVariation = Math.floor(Math.random() * 5)
      return Math.min(visits + randomVariation, 500)
    }

    setVisitCount(calculateVisits())

    const interval = setInterval(() => {
      setVisitCount(calculateVisits())
    }, 60000)

    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const setCanvasDimensions = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight * 3
    }

    setCanvasDimensions()
    window.addEventListener("resize", setCanvasDimensions)

    interface Particle {
      x: number
      y: number
      radius: number
      vx: number
      vy: number
      alpha: number
      targetAlpha: number
    }

    const particles: Particle[] = []
    const isMobile = window.innerWidth < 768
    const particleCount = isMobile ? 120 : 80

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        radius: isMobile ? Math.random() * 2 + 0.5 : Math.random() * 3 + 1,
        vx: (Math.random() - 0.5) * (isMobile ? 0.8 : 0.5),
        vy: (Math.random() - 0.5) * (isMobile ? 0.8 : 0.5),
        alpha: Math.random() * 0.5 + 0.2,
        targetAlpha: Math.random() * 0.5 + 0.2,
      })
    }

    const animate = () => {
      if (!ctx || !canvas) return

      ctx.fillStyle = "#000000"
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      particles.forEach((particle) => {
        particle.x += particle.vx
        particle.y += particle.vy

        if (particle.x < 0) particle.x = canvas.width
        if (particle.x > canvas.width) particle.x = 0
        if (particle.y < 0) particle.y = canvas.height
        if (particle.y > canvas.height) particle.y = 0

        if (Math.random() > 0.99) {
          particle.targetAlpha = Math.random() * 0.5 + 0.2
        }
        particle.alpha += (particle.targetAlpha - particle.alpha) * 0.02

        const gradient = ctx.createRadialGradient(
          particle.x,
          particle.y,
          0,
          particle.x,
          particle.y,
          particle.radius * 4,
        )
        gradient.addColorStop(0, `rgba(249, 115, 22, ${particle.alpha})`)
        gradient.addColorStop(0.5, `rgba(249, 115, 22, ${particle.alpha * 0.3})`)
        gradient.addColorStop(1, "rgba(249, 115, 22, 0)")

        ctx.beginPath()
        ctx.arc(particle.x, particle.y, particle.radius * 4, 0, Math.PI * 2)
        ctx.fillStyle = gradient
        ctx.fill()

        ctx.beginPath()
        ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(255, 180, 100, ${particle.alpha})`
        ctx.fill()
      })

      const connectionDistance = isMobile ? 80 : 150
      ctx.strokeStyle = "rgba(249, 115, 22, 0.1)"
      ctx.lineWidth = 0.5
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x
          const dy = particles[i].y - particles[j].y
          const distance = Math.sqrt(dx * dx + dy * dy)

          if (distance < connectionDistance) {
            ctx.beginPath()
            ctx.moveTo(particles[i].x, particles[i].y)
            ctx.lineTo(particles[j].x, particles[j].y)
            ctx.globalAlpha = (1 - distance / connectionDistance) * 0.3
            ctx.stroke()
            ctx.globalAlpha = 1
          }
        }
      }

      requestAnimationFrame(animate)
    }

    animate()

    return () => {
      window.removeEventListener("resize", setCanvasDimensions)
    }
  }, [])

  useEffect(() => {
    setIsVisible(true)
  }, [])

  useEffect(() => {
    const interval = setInterval(() => {
      setShowWristImage((prev) => !prev)
    }, 4000)
    return () => clearInterval(interval)
  }, [])

  const models = [
    { id: "ultra", label: "Series 11 Ultra (49mm)" },
    { id: "pro", label: "Series 11 Pro (47mm)" },
    { id: "mini", label: "S11 Pro Mini (42mm)" },
  ]

  const handleWhatsAppClick = () => {
    if (!selectedModel) return
    const modelName = models.find((m) => m.id === selectedModel)?.label || ""
    const message = encodeURIComponent(`Olá, eu gostaria de saber mais informações e os valores do ${modelName}.`)
    const whatsappNumber = "5521980202797"
    window.open(`https://wa.me/${whatsappNumber}?text=${message}`, "_blank")
  }

  const scrollToContent = () => {
    window.scrollTo({ top: window.innerHeight, behavior: "smooth" })
  }

  return (
    <div className="min-h-screen bg-black relative overflow-hidden">
      {/* Canvas Background - Fixo na tela */}
      <canvas ref={canvasRef} className="fixed inset-0 z-0" />

      <div className="fixed bottom-4 left-4 z-50 bg-gray-900/80 backdrop-blur-md border border-orange-500/30 rounded-xl px-4 py-2 shadow-lg">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-gray-300 text-xs md:text-sm">
            <span className="text-orange-400 font-bold">{visitCount}</span> visitas hoje
          </span>
        </div>
      </div>

      <section className="relative z-10 min-h-screen flex flex-col items-center justify-start px-4 pt-8 pb-8 md:pt-12 md:pb-12">
        <div className="mb-4 md:mb-6">
          <Image
            src="/images/logo11.png"
            alt="Smart Ilha Logo"
            width={200}
            height={80}
            className="h-14 md:h-20 w-auto"
          />
        </div>

        <div className="text-center mb-4 md:mb-6">
          <h1 className="text-2xl md:text-4xl lg:text-5xl font-bold text-orange-500 mb-1 tracking-tight">
            SEU SMARTWATCH
          </h1>
          <h2 className="text-xl md:text-3xl lg:text-4xl font-bold text-white tracking-tight">
            IDEAL ESTÁ A UM CLIQUE!
          </h2>
        </div>

        <button
          onClick={scrollToContent}
          className="animate-bounce text-orange-500 hover:text-orange-400 transition-colors mb-6 md:mb-8"
        >
          <ChevronDown className="w-8 h-8 md:w-12 md:h-12" />
        </button>

        {/* Modelos Disponiveis */}
        <div
          className={`w-full max-w-md md:max-w-5xl transition-all duration-1000 mb-6 md:mb-10 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"}`}
        >
          <div className="text-center mb-6 md:mb-10">
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-white mb-2 md:mb-3 tracking-tight">
              Conheça Nossos <span className="text-orange-400">Modelos</span>
            </h2>
            <p className="text-gray-300 text-base md:text-lg max-w-2xl mx-auto">
              Encontre o smartwatch perfeito para o seu estilo e pulso
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
            {/* Series 11 Ultra */}
            <div className="bg-gray-900/70 backdrop-blur-md border border-orange-500/20 rounded-2xl overflow-hidden hover:border-orange-500/50 transition-all duration-300 group">
              <div className="relative aspect-[5/6] overflow-hidden">
                <Image
                  src="/images/series11ultra.jpeg"
                  alt="Smartwatch Series 11 Ultra 49mm"
                  fill
                  className={`object-cover transition-opacity duration-1000 ease-in-out ${showWristImage ? "opacity-0" : "opacity-100"}`}
                />
                <Image
                  src="/images/pulsoseries11ultra.jpg"
                  alt="Series 11 Ultra no pulso"
                  fill
                  className={`object-cover transition-opacity duration-1000 ease-in-out ${showWristImage ? "opacity-100" : "opacity-0"}`}
                />
              </div>
              <div className="p-4 md:p-5">
                <div className="flex items-center gap-2 mb-2">
                  <span className="bg-orange-500 text-white text-xs font-bold px-2 py-0.5 rounded-md">49mm</span>
                  <span className="text-orange-400 text-xs font-semibold">MAIOR TELA</span>
                </div>
                <h3 className="text-lg md:text-xl font-bold text-white mb-1">Series 11 Ultra</h3>
                <p className="text-gray-400 text-sm leading-relaxed">
                  Design robusto, ideal para pulsos mais largos. A maior tela da linha para quem quer visibilidade maxima.
                </p>
              </div>
            </div>

            {/* Series 11 Pro */}
            <div className="bg-gray-900/70 backdrop-blur-md border border-orange-500/20 rounded-2xl overflow-hidden hover:border-orange-500/50 transition-all duration-300 group">
              <div className="relative aspect-[5/6] overflow-hidden">
                <Image
                  src="/images/s11pro.jpeg"
                  alt="Smartwatch Series 11 Pro 47mm"
                  fill
                  className={`object-cover transition-opacity duration-1000 ease-in-out ${showWristImage ? "opacity-0" : "opacity-100"}`}
                />
                <Image
                  src="/images/pulsoseries11pro.jpg"
                  alt="Series 11 Pro no pulso"
                  fill
                  className={`object-cover transition-opacity duration-1000 ease-in-out ${showWristImage ? "opacity-100" : "opacity-0"}`}
                />
              </div>
              <div className="p-4 md:p-5">
                <div className="flex items-center gap-2 mb-2">
                  <span className="bg-orange-500 text-white text-xs font-bold px-2 py-0.5 rounded-md">47mm</span>
                  <span className="text-orange-400 text-xs font-semibold">BORDA INFINITA</span>
                </div>
                <h3 className="text-lg md:text-xl font-bold text-white mb-1">Series 11 Pro</h3>
                <p className="text-gray-400 text-sm leading-relaxed">
                  Tela borda infinita com design classico. Ideal para pulsos medianos e largos.
                </p>
              </div>
            </div>

            {/* S11 Pro Mini */}
            <div className="bg-gray-900/70 backdrop-blur-md border border-orange-500/20 rounded-2xl overflow-hidden hover:border-orange-500/50 transition-all duration-300 group">
              <div className="relative aspect-[5/6] overflow-hidden">
                <Image
                  src="/images/s11promini.jpeg"
                  alt="Smartwatch S11 Pro Mini 42mm"
                  fill
                  className={`object-cover transition-opacity duration-1000 ease-in-out ${showWristImage ? "opacity-0" : "opacity-100"}`}
                />
                <Image
                  src="/images/pulsos11promini.jpg"
                  alt="S11 Pro Mini no pulso"
                  fill
                  className={`object-cover transition-opacity duration-1000 ease-in-out ${showWristImage ? "opacity-100" : "opacity-0"}`}
                />
              </div>
              <div className="p-4 md:p-5">
                <div className="flex items-center gap-2 mb-2">
                  <span className="bg-orange-500 text-white text-xs font-bold px-2 py-0.5 rounded-md">42mm</span>
                  <span className="text-orange-400 text-xs font-semibold">MINIMALISTA</span>
                </div>
                <h3 className="text-lg md:text-xl font-bold text-white mb-1">S11 Pro Mini</h3>
                <p className="text-gray-400 text-sm leading-relaxed">
                  Tela borda infinita com design minimalista. Ideal para pulsos femininos medio e fino.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Info: Mesmo Sistema */}
        <div
          className={`w-full max-w-md md:max-w-4xl transition-all duration-1000 mb-8 md:mb-12 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"}`}
        >
          
        </div>

        {/* Ver Precos no Instagram */}
        

        {/* Pronto para encontrar seu Smartwatch Ideal? */}
        <div
          className={`w-full max-w-md md:max-w-3xl transition-all duration-1000 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"}`}
        >
          <div className="bg-gray-900/60 backdrop-blur-md border border-gray-700/50 rounded-2xl md:rounded-3xl p-6 md:p-12 shadow-xl">
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-white mb-4 md:mb-6 tracking-tight text-center">
              Pronto para garantir seu
              <span className="text-orange-400"> Smartwatch Ideal?</span>
            </h2>
            <p className="text-gray-300 mb-6 md:mb-8 text-base md:text-lg lg:text-xl font-light text-center">
              Selecione o modelo desejado e converse com nossa equipe pelo WhatsApp
            </p>

            <div className="space-y-3 mb-6 md:mb-8">
              {models.map((model) => (
                <button
                  key={model.id}
                  type="button"
                  onClick={() => setSelectedModel(model.id)}
                  className={`w-full flex items-center gap-3 md:gap-4 p-4 md:p-5 rounded-xl border transition-all duration-300 text-left cursor-pointer ${
                    selectedModel === model.id
                      ? "border-orange-500 bg-orange-500/10"
                      : "border-gray-700/50 bg-gray-800/40 hover:border-gray-600 hover:bg-gray-800/60"
                  }`}
                >
                  <div
                    className={`w-5 h-5 md:w-6 md:h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all duration-300 ${
                      selectedModel === model.id ? "border-orange-500 bg-orange-500" : "border-gray-500"
                    }`}
                  >
                    {selectedModel === model.id && (
                      <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </div>
                  <span
                    className={`text-base md:text-lg font-medium transition-colors duration-300 ${
                      selectedModel === model.id ? "text-orange-400" : "text-gray-300"
                    }`}
                  >
                    {model.label}
                  </span>
                </button>
              ))}
            </div>

            <div className="space-y-4 md:space-y-5 text-center">
              <Button
                size="lg"
                onClick={handleWhatsAppClick}
                disabled={!selectedModel}
                className={`font-semibold px-8 md:px-10 py-5 md:py-6 rounded-xl md:rounded-2xl text-sm md:text-lg lg:text-xl transition-all duration-300 w-full flex items-center justify-center gap-3 whitespace-nowrap min-h-[60px] md:min-h-[70px] ${
                  selectedModel
                    ? "bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white shadow-2xl shadow-green-500/20 hover:scale-105 hover:shadow-green-500/30 cursor-pointer"
                    : "bg-gray-700/50 text-gray-500 cursor-not-allowed shadow-none"
                }`}
              >
                <Image
                  src="/images/wpp2.jpg"
                  alt="WhatsApp"
                  width={28}
                  height={28}
                  className={`w-5 h-5 md:w-7 md:h-7 rounded-sm flex-shrink-0 transition-opacity duration-300 ${selectedModel ? "opacity-100" : "opacity-40"}`}
                />
                <span className="truncate">
                  {selectedModel ? "Iniciar Atendimento" : "Selecione um modelo acima"}
                </span>
              </Button>
              <p className="text-gray-400 text-sm md:text-base">Atendimento de seg. a sab. das 8h as 20h</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

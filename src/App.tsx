import React, { useState, useRef, useCallback } from 'react'
import { Upload, Download, Image as ImageIcon, Zap, Shield } from 'lucide-react'

function App() {
  const [originalImage, setOriginalImage] = useState<string | null>(null)
  const [processedImage, setProcessedImage] = useState<string | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const handleImageUpload = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (e) => {
        const result = e.target?.result as string
        setOriginalImage(result)
        setProcessedImage(null)
      }
      reader.readAsDataURL(file)
    }
  }, [])

  const processImage = useCallback(() => {
    if (!originalImage || !canvasRef.current) return

    setIsProcessing(true)
    
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const img = new Image()
    
    img.onload = () => {
      canvas.width = img.width
      canvas.height = img.height
      
      ctx?.drawImage(img, 0, 0)
      
      const imageData = ctx?.getImageData(0, 0, canvas.width, canvas.height)
      if (!imageData) return
      
      const data = imageData.data
      
      // Define our target colors
      const heroGreen = { r: 1, g: 169, b: 35 }    // #01A923
      const bravePink = { r: 228, g: 76, b: 153 }  // #E44C99
      
      // Complete color removal with smooth blending and enhanced brightness
      for (let i = 0; i < data.length; i += 4) {
        const r = data[i]
        const g = data[i + 1]
        const b = data[i + 2]
        const a = data[i + 3]
        
        // Skip transparent pixels
        if (a === 0) continue
        
        // Convert to grayscale first (complete color removal)
        const gray = Math.round(0.299 * r + 0.587 * g + 0.114 * b)
        
        // Normalize grayscale value to 0-1 range
        let intensity = gray / 255
        
        // BRIGHTNESS ENHANCEMENT: Apply gamma correction and boost
        intensity = Math.pow(intensity, 0.6) // Stronger gamma correction for more brightness
        intensity = Math.min(1, intensity * 1.5) // Increased brightness boost to 50%
        
        // BALANCED COLOR DISTRIBUTION: Adjust thresholds for better green visibility
        let greenWeight, pinkWeight
        
        if (intensity < 0.45) {
          // More Hero Green range for better visibility
          greenWeight = 1
          pinkWeight = 0
        } else if (intensity > 0.75) {
          // Pure Brave Pink for lightest areas
          greenWeight = 0
          pinkWeight = 1
        } else {
          // Smooth transition zone (0.45 to 0.75)
          const transitionRange = 0.75 - 0.45
          const transitionPosition = (intensity - 0.45) / transitionRange
          
          // Smooth S-curve for natural blending
          const smoothTransition = transitionPosition * transitionPosition * (3 - 2 * transitionPosition)
          
          greenWeight = 1 - smoothTransition
          pinkWeight = smoothTransition
        }
        
        // Blend the colors smoothly
        const blendedR = (heroGreen.r * greenWeight) + (bravePink.r * pinkWeight)
        const blendedG = (heroGreen.g * greenWeight) + (bravePink.g * pinkWeight)
        const blendedB = (heroGreen.b * greenWeight) + (bravePink.b * pinkWeight)
        
        // ENHANCED INTENSITY APPLICATION: Boost green areas more
        let finalIntensity = intensity
        if (greenWeight > 0.5) {
          // Boost green areas for better visibility
          finalIntensity = Math.min(1, intensity * 1.2)
        }
        
        // Apply enhanced intensity to maintain lighting with brightness boost
        const finalR = Math.round(blendedR * finalIntensity)
        const finalG = Math.round(blendedG * finalIntensity)
        const finalB = Math.round(blendedB * finalIntensity)
        
        // Set the new color values
        data[i] = finalR
        data[i + 1] = finalG
        data[i + 2] = finalB
        // Keep original alpha
      }
      
      ctx?.putImageData(imageData, 0, 0)
      
      const processedDataUrl = canvas.toDataURL('image/png')
      setProcessedImage(processedDataUrl)
      setIsProcessing(false)
    }
    
    img.src = originalImage
  }, [originalImage])

  const downloadImage = useCallback(() => {
    if (!processedImage) {
      console.error('No processed image available for download')
      return
    }
    
    try {
      // Create a temporary link element
      const link = document.createElement('a')
      
      // Set the download filename with timestamp to avoid conflicts
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-')
      link.download = `brave-pink-hero-green-${timestamp}.png`
      
      // Set the href to the processed image data URL
      link.href = processedImage
      
      // Add to DOM temporarily (required for Firefox)
      document.body.appendChild(link)
      
      // Trigger the download
      link.click()
      
      // Clean up - remove the link from DOM
      document.body.removeChild(link)
      
      console.log('Download initiated successfully')
    } catch (error) {
      console.error('Download failed:', error)
      
      // Fallback: Open image in new tab if download fails
      try {
        const newWindow = window.open()
        if (newWindow) {
          newWindow.document.write(`<img src="${processedImage}" alt="Filtered Image" style="max-width: 100%; height: auto;" />`)
          newWindow.document.title = 'Brave Pink Hero Green - Right-click to save'
        }
      } catch (fallbackError) {
        console.error('Fallback also failed:', fallbackError)
        alert('Download failed. Please try again or right-click the image to save.')
      }
    }
  }, [processedImage])

  const triggerFileInput = () => {
    fileInputRef.current?.click()
  }

  return (
    <div className="min-h-screen bg-neo-white font-mono relative overflow-hidden">
      {/* Mobile-First Resistance Movement Elements - Mixed Colors */}
      
      {/* #WargaJagaWarga - Top left, pink text on green background */}
      <div className="absolute top-20 left-4 z-10">
        <div className="bg-hero-green text-brave-pink px-3 py-2 border-4 border-neo-black shadow-brutal font-bold text-sm md:text-base transform -rotate-6 hover:rotate-0 transition-transform duration-300">
          #WargaJagaWarga
        </div>
      </div>
      
      {/* 17 + 8 - Top right, green text on pink background */}
      <div className="absolute top-32 right-4 z-10">
        <div className="bg-brave-pink text-hero-green px-3 py-2 border-4 border-neo-black shadow-brutal font-bold text-lg md:text-xl transform rotate-8 hover:-rotate-3 transition-transform duration-300">
          17 + 8
        </div>
      </div>
      
      {/* 1312 - Bottom left, green text on pink background */}
      <div className="absolute bottom-32 left-4 z-10">
        <div className="bg-brave-pink text-hero-green px-4 py-3 border-4 border-neo-black shadow-brutal font-bold text-xl md:text-2xl transform rotate-12 hover:rotate-6 transition-transform duration-300">
          1312
        </div>
      </div>

      {/* Additional mobile-visible elements */}
      
      {/* #WargaJagaWarga - Middle right, green text on pink background */}
      <div className="absolute top-1/2 right-2 z-10 transform -translate-y-1/2">
        <div className="bg-brave-pink text-hero-green px-2 py-1 border-3 border-neo-black shadow-brutal-sm font-bold text-xs md:text-sm transform -rotate-90 hover:-rotate-45 transition-transform duration-300">
          #WargaJagaWarga
        </div>
      </div>

      {/* 1312 - Bottom right, pink text on green background */}
      <div className="absolute bottom-20 right-4 z-10">
        <div className="bg-hero-green text-brave-pink px-3 py-2 border-4 border-neo-black shadow-brutal font-bold text-base md:text-lg transform -rotate-12 hover:rotate-0 transition-transform duration-300">
          1312
        </div>
      </div>

      {/* 17 + 8 - Middle left, pink text on green background */}
      <div className="absolute top-1/3 left-2 z-10">
        <div className="bg-hero-green text-brave-pink px-2 py-1 border-3 border-neo-black shadow-brutal-sm font-bold text-sm md:text-base transform rotate-45 hover:rotate-15 transition-transform duration-300">
          17 + 8
        </div>
      </div>

      {/* Desktop additional elements - only visible on larger screens */}
      <div className="hidden md:block">
        {/* #WargaJagaWarga - Top center, green text on pink background */}
        <div className="absolute top-24 left-1/2 transform -translate-x-1/2 z-10">
          <div className="bg-brave-pink text-hero-green px-4 py-2 border-4 border-neo-black shadow-brutal font-bold text-lg transform rotate-3 hover:-rotate-3 transition-transform duration-300">
            #WargaJagaWarga
          </div>
        </div>

        {/* 17 + 8 - Bottom center, pink text on green background */}
        <div className="absolute bottom-24 left-1/2 transform -translate-x-1/2 z-10">
          <div className="bg-hero-green text-brave-pink px-3 py-2 border-4 border-neo-black shadow-brutal font-bold text-base transform -rotate-8 hover:rotate-0 transition-transform duration-300">
            17 + 8
          </div>
        </div>

        {/* 1312 - Middle left, green text on pink background */}
        <div className="absolute top-1/2 left-8 transform -translate-y-1/2 z-10">
          <div className="bg-brave-pink text-hero-green px-3 py-2 border-4 border-neo-black shadow-brutal font-bold text-lg transform rotate-15 hover:rotate-30 transition-transform duration-300">
            1312
          </div>
        </div>
      </div>

      {/* Header */}
      <header className="bg-neo-black text-neo-white p-6 border-b-4 border-neo-black relative z-20">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-4xl font-bold tracking-tight">
                BRAVE PINK HERO GREEN GENERATOR
              </h1>
              <p className="text-sm md:text-base mt-2 text-gray-300">
                Built in power with ChatAndBuild
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto p-4 md:p-6 relative z-20">
        {/* Privacy Notice */}
        <div className="bg-hero-green text-neo-white p-4 mb-8 border-4 border-neo-black shadow-brutal">
          <div className="flex items-start gap-3">
            <Shield className="w-6 h-6 mt-1 flex-shrink-0" />
            <div>
              <h3 className="font-bold text-lg mb-2">100% PEMROSESAN LOKAL</h3>
              <p className="text-sm leading-relaxed">
                Semua pemrosesan gambar dilakukan langsung di browsermu (lokal). Tidak ada data atau foto yang dikirim ke server mana pun. Privasimu sepenuhnya terlindungi.
              </p>
            </div>
          </div>
        </div>

        {/* Upload Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-6">
            <div className="bg-neo-magenta text-neo-white p-6 border-4 border-neo-black shadow-brutal">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Upload className="w-6 h-6" />
                UPLOAD IMAGE
              </h2>
              
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
              
              <button
                onClick={triggerFileInput}
                className="w-full bg-neo-white text-neo-black p-4 border-4 border-neo-black shadow-brutal-sm hover:shadow-none hover:translate-x-1 hover:translate-y-1 transition-all font-bold text-lg"
              >
                SELECT IMAGE FILE
              </button>
              
              <p className="text-sm mt-3 opacity-90">
                Supports: JPG, PNG, GIF, WebP
              </p>
            </div>

            {originalImage && (
              <div className="bg-neo-cyan text-neo-black p-6 border-4 border-neo-black shadow-brutal">
                <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <ImageIcon className="w-6 h-6" />
                  ORIGINAL IMAGE
                </h3>
                <div className="border-4 border-neo-black shadow-brutal-sm">
                  <img
                    src={originalImage}
                    alt="Original"
                    className="w-full h-auto max-h-64 object-contain bg-neo-white"
                  />
                </div>
                
                <button
                  onClick={processImage}
                  disabled={isProcessing}
                  className="w-full mt-4 bg-hero-green text-neo-white p-4 border-4 border-neo-black shadow-brutal-sm hover:shadow-none hover:translate-x-1 hover:translate-y-1 transition-all font-bold text-lg disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isProcessing ? (
                    <span className="flex items-center justify-center gap-2">
                      <Zap className="w-5 h-5 animate-pulse" />
                      PROCESSING...
                    </span>
                  ) : (
                    <span className="flex items-center justify-center gap-2">
                      <Zap className="w-5 h-5" />
                      APPLY FILTER
                    </span>
                  )}
                </button>
              </div>
            )}
          </div>

          {/* Result Section */}
          <div className="space-y-6">
            {processedImage ? (
              <div className="bg-brave-pink text-neo-white p-6 border-4 border-neo-black shadow-brutal">
                <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <Zap className="w-6 h-6" />
                  FILTERED RESULT
                </h3>
                <div className="border-4 border-neo-black shadow-brutal-sm">
                  <img
                    src={processedImage}
                    alt="Processed"
                    className="w-full h-auto max-h-64 object-contain bg-neo-white"
                  />
                </div>
                
                <button
                  onClick={downloadImage}
                  className="w-full mt-4 bg-neo-white text-neo-black p-4 border-4 border-neo-black shadow-brutal-sm hover:shadow-none hover:translate-x-1 hover:translate-y-1 transition-all font-bold text-lg"
                >
                  <span className="flex items-center justify-center gap-2">
                    <Download className="w-5 h-5" />
                    DOWNLOAD IMAGE
                  </span>
                </button>
                </div>
            ) : (
              <div className="bg-gray-200 text-neo-black p-6 border-4 border-neo-black shadow-brutal">
                <h3 className="text-xl font-bold mb-4">PREVIEW AREA</h3>
                <div className="border-4 border-neo-black bg-neo-white h-64 flex items-center justify-center">
                  <div className="text-center text-gray-500">
                    <ImageIcon className="w-16 h-16 mx-auto mb-4" />
                    <p className="font-bold">Your filtered image will appear here</p>
                  </div>
                </div>
              </div>
            )}

            {/* Color Info */}
            <div className="bg-neo-white text-neo-black p-6 border-4 border-neo-black shadow-brutal">
              <h3 className="text-xl font-bold mb-4">FILTER COLORS</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-4">
                  <div className="w-8 h-8 bg-brave-pink border-2 border-neo-black"></div>
                  <div>
                    <p className="font-bold">BRAVE PINK</p>
                    <p className="text-sm text-gray-600">#E44C99</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-8 h-8 bg-hero-green border-2 border-neo-black"></div>
                  <div>
                    <p className="font-bold">HERO GREEN</p>
                    <p className="text-sm text-gray-600">#01A923</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Hidden Canvas */}
        <canvas ref={canvasRef} className="hidden" />
      </main>

      {/* Footer */}
      <footer className="bg-neo-black text-neo-white p-6 mt-12 border-t-4 border-neo-black relative z-20">
        <div className="max-w-6xl mx-auto text-center">
          <p className="text-sm text-gray-300">
            Built with ChatAndBuild • All processing done locally for your privacy
          </p>
        </div>
      </footer>
    </div>
  )
}

export default App

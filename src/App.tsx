import React, { useState, useRef, useCallback } from 'react'
import { Upload, Download, Image as ImageIcon, Zap, Shield, Hash } from 'lucide-react'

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
      
      // Proper duotone filter - maps shadows to green, highlights to pink
      for (let i = 0; i < data.length; i += 4) {
        const r = data[i]
        const g = data[i + 1]
        const b = data[i + 2]
        const a = data[i + 3]
        
        // Skip transparent pixels
        if (a === 0) continue
        
        // Calculate luminance using standard formula
        const luminance = 0.299 * r + 0.587 * g + 0.114 * b
        
        // Normalize luminance to 0-1 range
        const normalizedLuminance = luminance / 255
        
        // Apply S-curve for better contrast
        const contrast = normalizedLuminance < 0.5 
          ? 2 * normalizedLuminance * normalizedLuminance
          : 1 - 2 * (1 - normalizedLuminance) * (1 - normalizedLuminance)
        
        // Define shadow and highlight colors
        const shadowColor = { r: 0x01, g: 0xA9, b: 0x23 }  // Hero Green #01A923
        const highlightColor = { r: 0xE4, g: 0x4C, b: 0x99 }  // Brave Pink #E44C99
        
        // Interpolate between shadow and highlight colors
        const newR = Math.round(shadowColor.r + (highlightColor.r - shadowColor.r) * contrast)
        const newG = Math.round(shadowColor.g + (highlightColor.g - shadowColor.g) * contrast)
        const newB = Math.round(shadowColor.b + (highlightColor.b - shadowColor.b) * contrast)
        
        // Apply the new colors
        data[i] = newR     // R
        data[i + 1] = newG // G
        data[i + 2] = newB // B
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
    if (!processedImage) return
    
    const link = document.createElement('a')
    link.download = 'brave-pink-hero-green-filtered.png'
    link.href = processedImage
    link.click()
  }, [processedImage])

  const triggerFileInput = () => {
    fileInputRef.current?.click()
  }

  return (
    <div className="min-h-screen bg-neo-white font-mono">
      {/* Header */}
      <header className="bg-neo-black text-neo-white p-6 border-b-4 border-neo-black">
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
            <div className="flex items-center gap-2 text-neo-cyan">
              <Hash className="w-5 h-5" />
              <span className="font-bold text-sm md:text-base">IndonesiaBebenah</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto p-4 md:p-6">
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
      <footer className="bg-neo-black text-neo-white p-6 mt-12 border-t-4 border-neo-black">
        <div className="max-w-6xl mx-auto text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Hash className="w-5 h-5 text-neo-cyan" />
            <span className="font-bold text-neo-cyan">IndonesiaBebenah</span>
          </div>
          <p className="text-sm text-gray-300">
            Built with ChatAndBuild • All processing done locally for your privacy
          </p>
        </div>
      </footer>
    </div>
  )
}

export default App

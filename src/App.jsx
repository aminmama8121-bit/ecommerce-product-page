import { useState, useEffect, useRef, useCallback, createContext, useContext } from 'react'

// ============================================
// NIKE AIR MAX PRO 2025 - PREMIUM PRODUCT PAGE
// With Shopping Cart Sidebar
// ============================================

// ============================================
// CART CONTEXT & HOOK
// ============================================
const CartContext = createContext()

const useCart = () => {
  const context = useContext(CartContext)
  if (!context) throw new Error('useCart must be used within CartProvider')
  return context
}

const CartProvider = ({ children }) => {
  const [isOpen, setIsOpen] = useState(false)
  const [items, setItems] = useState([])
  const [toast, setToast] = useState(null)
  const [cartBounce, setCartBounce] = useState(false)

  // Load cart from localStorage on mount
  useEffect(() => {
    const savedCart = localStorage.getItem('nike-cart')
    if (savedCart) {
      try {
        setItems(JSON.parse(savedCart))
      } catch (e) {
        console.error('Failed to parse cart:', e)
      }
    }
  }, [])

  // Save cart to localStorage on change
  useEffect(() => {
    localStorage.setItem('nike-cart', JSON.stringify(items))
  }, [items])

  // Close cart on ESC key
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') setIsOpen(false)
    }
    window.addEventListener('keydown', handleEsc)
    return () => window.removeEventListener('keydown', handleEsc)
  }, [])

  // Prevent body scroll when cart is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => { document.body.style.overflow = '' }
  }, [isOpen])

  const showToast = (message) => {
    setToast(message)
    setTimeout(() => setToast(null), 3000)
  }

  const addItem = (product) => {
    setItems(prev => {
      const existingIndex = prev.findIndex(
        item => item.name === product.name &&
                item.size === product.size &&
                item.color === product.color
      )

      if (existingIndex > -1) {
        const updated = [...prev]
        updated[existingIndex].quantity += product.quantity
        return updated
      }

      return [...prev, { ...product, id: Date.now() }]
    })

    // Trigger animations
    setCartBounce(true)
    setTimeout(() => setCartBounce(false), 600)
    showToast(`${product.name} added to cart!`)
  }

  const removeItem = (id) => {
    setItems(prev => prev.filter(item => item.id !== id))
  }

  const updateQuantity = (id, quantity) => {
    if (quantity < 1) return
    setItems(prev => prev.map(item =>
      item.id === id ? { ...item, quantity } : item
    ))
  }

  const clearCart = () => {
    setItems([])
  }

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0)
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const shipping = subtotal >= 100 ? 0 : 9.99
  const total = subtotal + shipping

  return (
    <CartContext.Provider value={{
      isOpen,
      items,
      itemCount,
      subtotal,
      shipping,
      total,
      toast,
      cartBounce,
      openCart: () => setIsOpen(true),
      closeCart: () => setIsOpen(false),
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
    }}>
      {children}
    </CartContext.Provider>
  )
}

// ============================================
// TOAST NOTIFICATION COMPONENT
// ============================================
const Toast = () => {
  const { toast } = useCart()

  if (!toast) return null

  return (
    <div className="fixed bottom-24 lg:bottom-8 left-1/2 -translate-x-1/2 z-[60] animate-slide-up">
      <div className="flex items-center gap-3 px-5 py-3 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl shadow-2xl">
        <svg className="w-5 h-5 text-emerald-400 dark:text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
        <span className="font-medium">{toast}</span>
      </div>
    </div>
  )
}

// ============================================
// CART SIDEBAR COMPONENT
// ============================================
const CartSidebar = () => {
  const {
    isOpen,
    closeCart,
    items,
    itemCount,
    subtotal,
    shipping,
    total,
    removeItem,
    updateQuantity,
    clearCart
  } = useCart()

  const [removingId, setRemovingId] = useState(null)

  const handleRemove = (id) => {
    setRemovingId(id)
    setTimeout(() => {
      removeItem(id)
      setRemovingId(null)
    }, 300)
  }

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 bg-black/50 backdrop-blur-sm z-40 transition-opacity duration-300 ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={closeCart}
      />

      {/* Sidebar */}
      <div className={`
        fixed top-0 right-0 h-full w-full md:w-[420px]
        bg-white dark:bg-slate-900
        shadow-2xl
        transform transition-transform duration-300 ease-out
        ${isOpen ? 'translate-x-0' : 'translate-x-full'}
        z-50
        flex flex-col
      `}>
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Shopping Cart</h2>
            <span className="px-2.5 py-1 text-sm font-semibold bg-violet-100 dark:bg-violet-900/30 text-violet-600 dark:text-violet-400 rounded-full">
              {itemCount} {itemCount === 1 ? 'item' : 'items'}
            </span>
          </div>
          <button
            onClick={closeCart}
            className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <svg className="w-6 h-6 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Cart Content */}
        {items.length === 0 ? (
          // Empty State
          <div className="flex-1 flex flex-col items-center justify-center p-8">
            <div className="w-24 h-24 mb-6 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
              <svg className="w-12 h-12 text-slate-300 dark:text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">Your cart is empty</h3>
            <p className="text-slate-500 dark:text-slate-400 mb-8 text-center">
              Looks like you haven't added<br />anything to your cart yet
            </p>
            <button
              onClick={closeCart}
              className="px-8 py-3 bg-violet-600 hover:bg-violet-700 text-white font-semibold rounded-xl transition-colors"
            >
              Continue Shopping
            </button>
          </div>
        ) : (
          <>
            {/* Items List */}
            <div className="flex-1 overflow-y-auto px-6 py-4">
              <div className="space-y-4">
                {items.map((item, index) => (
                  <div
                    key={item.id}
                    className={`flex gap-4 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl transition-all duration-300 ${
                      removingId === item.id ? 'opacity-0 translate-x-8' : 'opacity-100'
                    }`}
                    style={{ animationDelay: `${index * 50}ms` }}
                  >
                    {/* Product Image */}
                    <div className="w-20 h-20 rounded-xl overflow-hidden bg-slate-200 dark:bg-slate-700 flex-shrink-0">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    {/* Product Details */}
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-slate-900 dark:text-white truncate">
                        {item.name}
                      </h4>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-sm text-slate-500 dark:text-slate-400">{item.size}</span>
                        <span className="text-slate-300 dark:text-slate-600">•</span>
                        <div className="flex items-center gap-1.5">
                          <span
                            className="w-3 h-3 rounded-full border border-slate-300 dark:border-slate-600"
                            style={{ backgroundColor: item.colorHex }}
                          />
                          <span className="text-sm text-slate-500 dark:text-slate-400">{item.color}</span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between mt-3">
                        <span className="font-bold text-slate-900 dark:text-white">
                          ${(item.price * item.quantity).toFixed(2)}
                        </span>

                        {/* Quantity Controls */}
                        <div className="flex items-center gap-1 bg-white dark:bg-slate-700 rounded-lg border border-slate-200 dark:border-slate-600">
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            disabled={item.quantity <= 1}
                            className="w-8 h-8 flex items-center justify-center text-slate-500 hover:text-violet-600 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                          >
                            −
                          </button>
                          <span className="w-8 text-center font-semibold text-slate-900 dark:text-white">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="w-8 h-8 flex items-center justify-center text-slate-500 hover:text-violet-600 transition-colors"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Remove Button */}
                    <button
                      onClick={() => handleRemove(item.id)}
                      className="self-start p-2 text-slate-400 hover:text-red-500 transition-colors"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                ))}
              </div>

              {/* Clear Cart */}
              {items.length > 0 && (
                <button
                  onClick={clearCart}
                  className="w-full mt-4 py-2 text-sm text-slate-500 hover:text-red-500 transition-colors"
                >
                  Clear Cart
                </button>
              )}
            </div>

            {/* Cart Summary */}
            <div className="border-t border-slate-200 dark:border-slate-700 px-6 py-6 bg-slate-50 dark:bg-slate-800/50">
              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-slate-600 dark:text-slate-400">
                  <span>Subtotal</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-slate-600 dark:text-slate-400">
                  <span>Shipping</span>
                  <span className={shipping === 0 ? 'text-emerald-600 dark:text-emerald-400 font-medium' : ''}>
                    {shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`}
                  </span>
                </div>
                {shipping > 0 && (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Add ${(100 - subtotal).toFixed(2)} more for free shipping
                  </p>
                )}
                <div className="flex justify-between pt-3 border-t border-slate-200 dark:border-slate-700">
                  <span className="text-lg font-bold text-slate-900 dark:text-white">Total</span>
                  <span className="text-lg font-bold text-slate-900 dark:text-white">${total.toFixed(2)}</span>
                </div>
              </div>

              <button className="w-full py-4 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white font-semibold rounded-xl transition-all shadow-lg shadow-violet-500/25 hover:shadow-violet-500/40">
                Checkout
              </button>

              <button
                onClick={closeCart}
                className="w-full mt-3 py-3 text-slate-600 dark:text-slate-400 hover:text-violet-600 dark:hover:text-violet-400 font-medium transition-colors"
              >
                Continue Shopping
              </button>
            </div>
          </>
        )}
      </div>
    </>
  )
}

// ============================================
// PRODUCT DATA
// ============================================
const productData = {
  name: 'Nike Air Max Pro',
  year: '2025',
  tagline: 'Engineered for Tomorrow',
  price: 249.99,
  originalPrice: 349.99,
  discount: 30,
  rating: 4.8,
  reviewCount: 2847,
  colors: [
    { id: 'obsidian', name: 'Obsidian Black', hex: '#1e293b' },
    { id: 'cosmic', name: 'Cosmic Purple', hex: '#7c3aed' },
    { id: 'aurora', name: 'Aurora Pink', hex: '#ec4899' },
    { id: 'arctic', name: 'Arctic White', hex: '#f8fafc' },
    { id: 'solar', name: 'Solar Gold', hex: '#f59e0b' },
  ],
  sizes: [
    { id: 'us6', label: 'US 6', available: true },
    { id: 'us7', label: 'US 7', available: true },
    { id: 'us8', label: 'US 8', available: true },
    { id: 'us9', label: 'US 9', available: false },
    { id: 'us10', label: 'US 10', available: true },
    { id: 'us11', label: 'US 11', available: true },
    { id: 'us12', label: 'US 12', available: true },
    { id: 'us13', label: 'US 13', available: false },
  ],
  images: [
    'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80',
    'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=800&q=80',
    'https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=800&q=80',
    'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=800&q=80',
  ],
  features: [
    { icon: '🌬️', title: 'Air Max Technology', desc: 'Revolutionary visible air unit provides maximum cushioning' },
    { icon: '🪶', title: 'Flyknit Upper', desc: 'Breathable, lightweight construction that moves with you' },
    { icon: '♻️', title: 'Sustainable Design', desc: 'Made with 50% recycled materials by weight' },
    { icon: '⚡', title: 'React Foam', desc: 'Responsive cushioning for all-day comfort' },
  ],
}

const reviewsData = [
  {
    id: 1,
    name: 'Alex Morgan',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&q=80',
    rating: 5,
    date: '2 days ago',
    verified: true,
    comment: 'Absolutely incredible shoes! The comfort level is unmatched and the design turns heads everywhere I go.',
    helpful: 234,
  },
  {
    id: 2,
    name: 'Sarah Chen',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&q=80',
    rating: 5,
    date: '1 week ago',
    verified: true,
    comment: 'Best purchase I\'ve made this year. The Air Max technology really delivers on comfort.',
    helpful: 189,
  },
  {
    id: 3,
    name: 'Marcus Johnson',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&q=80',
    rating: 4,
    date: '2 weeks ago',
    verified: true,
    comment: 'Great shoes, fits perfectly. Only wish they had more color options!',
    helpful: 142,
  },
]

// ============================================
// CONFETTI COMPONENT
// ============================================
const Confetti = ({ active }) => {
  const [particles, setParticles] = useState([])

  useEffect(() => {
    if (active) {
      const colors = ['#7c3aed', '#a855f7', '#ec4899', '#10b981', '#fbbf24']
      const newParticles = Array.from({ length: 20 }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        color: colors[Math.floor(Math.random() * colors.length)],
        delay: Math.random() * 0.2,
        size: Math.random() * 6 + 4,
      }))
      setParticles(newParticles)
      setTimeout(() => setParticles([]), 800)
    }
  }, [active])

  if (!particles.length) return null

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {particles.map((p) => (
        <div
          key={p.id}
          className="absolute bottom-0 rounded-full"
          style={{
            left: `${p.x}%`,
            width: p.size,
            height: p.size,
            backgroundColor: p.color,
            animation: `confetti 0.8s ease-out forwards`,
            animationDelay: `${p.delay}s`,
          }}
        />
      ))}
    </div>
  )
}

// ============================================
// STAR RATING COMPONENT
// ============================================
const StarRating = ({ rating, size = 18 }) => {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <svg
          key={star}
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill={star <= rating ? '#fbbf24' : '#e2e8f0'}
          className="transition-colors duration-300"
        >
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
        </svg>
      ))}
    </div>
  )
}

// ============================================
// PRODUCT PAGE COMPONENT
// ============================================
const ProductPage = () => {
  const { openCart, addItem, itemCount, cartBounce } = useCart()

  // State
  const [darkMode, setDarkMode] = useState(false)
  const [selectedColor, setSelectedColor] = useState(productData.colors[0])
  const [selectedSize, setSelectedSize] = useState(null)
  const [quantity, setQuantity] = useState(1)
  const [selectedImage, setSelectedImage] = useState(0)
  const [activeTab, setActiveTab] = useState('description')
  const [isWishlisted, setIsWishlisted] = useState(false)
  const [isAddingToCart, setIsAddingToCart] = useState(false)
  const [cartSuccess, setCartSuccess] = useState(false)
  const [showConfetti, setShowConfetti] = useState(false)
  const [imageHover, setImageHover] = useState(false)

  const imageRef = useRef(null)

  // Add to Cart Handler
  const handleAddToCart = async () => {
    if (!selectedSize) {
      alert('Please select a size')
      return
    }

    setIsAddingToCart(true)

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 800))

    // Add item to cart
    addItem({
      name: productData.name,
      price: productData.price,
      size: selectedSize.label,
      color: selectedColor.name,
      colorHex: selectedColor.hex,
      quantity: quantity,
      image: productData.images[0],
    })

    setIsAddingToCart(false)
    setCartSuccess(true)
    setShowConfetti(true)

    setTimeout(() => {
      setCartSuccess(false)
    }, 2000)
  }

  // Scroll Reveal Effect
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible')
          }
        })
      },
      { threshold: 0.1 }
    )

    document.querySelectorAll('.reveal').forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [])

  // Dark mode class
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode)
  }, [darkMode])

  return (
    <div className={`min-h-screen premium-bg transition-colors duration-500 ${darkMode ? 'dark' : ''}`}>
      {/* Navigation Bar */}
      <nav className="sticky top-0 z-30 glass-card border-b border-slate-200/50 dark:border-slate-700/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-slate-900 dark:bg-white flex items-center justify-center">
                <span className="text-white dark:text-slate-900 font-bold text-lg">N</span>
              </div>
              <span className="font-bold text-xl text-slate-900 dark:text-white tracking-tight">NIKE</span>
            </div>

            {/* Nav Links */}
            <div className="hidden md:flex items-center gap-8">
              {['New', 'Men', 'Women', 'Kids', 'Sale'].map((item) => (
                <a
                  key={item}
                  href="#"
                  className="text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white font-medium transition-colors text-sm"
                >
                  {item}
                </a>
              ))}
            </div>

            {/* Right Section */}
            <div className="flex items-center gap-3">
              {/* Search */}
              <button className="p-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                <svg className="w-5 h-5 text-slate-600 dark:text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </button>

              {/* Cart Button */}
              <button
                onClick={openCart}
                className={`relative p-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-all ${
                  cartBounce ? 'animate-bounce-once' : ''
                }`}
              >
                <svg className="w-5 h-5 text-slate-600 dark:text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
                {itemCount > 0 && (
                  <span className={`absolute -top-0.5 -right-0.5 w-5 h-5 bg-violet-600 rounded-full text-white text-xs font-bold flex items-center justify-center transition-transform ${
                    cartBounce ? 'scale-125' : 'scale-100'
                  }`}>
                    {itemCount > 9 ? '9+' : itemCount}
                  </span>
                )}
              </button>

              {/* Dark Mode Toggle */}
              <button
                onClick={() => setDarkMode(!darkMode)}
                className="dark-toggle"
                aria-label="Toggle dark mode"
              >
                <div className="dark-toggle-knob">
                  {darkMode ? (
                    <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M21.752 15.002A9.718 9.718 0 0118 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 003 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 009.002-5.998z" />
                    </svg>
                  ) : (
                    <svg className="w-3 h-3 text-amber-500" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2.25a.75.75 0 01.75.75v2.25a.75.75 0 01-1.5 0V3a.75.75 0 01.75-.75zM7.5 12a4.5 4.5 0 119 0 4.5 4.5 0 01-9 0z" />
                    </svg>
                  )}
                </div>
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Breadcrumb */}
        <nav className="mb-8 reveal">
          <ol className="flex items-center gap-2 text-sm">
            {['Home', 'Shoes', 'Running', 'Air Max Pro 2025'].map((item, i, arr) => (
              <li key={item} className="flex items-center gap-2">
                <a
                  href="#"
                  className={`${
                    i === arr.length - 1
                      ? 'text-slate-900 dark:text-white font-medium'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                  } transition-colors`}
                >
                  {item}
                </a>
                {i < arr.length - 1 && (
                  <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                )}
              </li>
            ))}
          </ol>
        </nav>

        {/* Product Section */}
        <div className="grid lg:grid-cols-2 gap-16 mb-20">
          {/* Image Gallery */}
          <div className="reveal">
            {/* Main Image */}
            <div
              ref={imageRef}
              className="relative aspect-square rounded-3xl overflow-hidden image-container mb-6 cursor-pointer"
              onMouseEnter={() => setImageHover(true)}
              onMouseLeave={() => setImageHover(false)}
            >
              {/* Badges - Top Left */}
              <div className="absolute top-5 left-5 z-10 flex flex-col gap-2">
                <span className="badge-discount">
                  {productData.discount}% OFF
                </span>
              </div>

              {/* Badge - Top Right */}
              <div className="absolute top-5 right-5 z-10">
                <span className="badge-shipping">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                  </svg>
                  Free Shipping
                </span>
              </div>

              {/* Main Image */}
              <img
                src={productData.images[selectedImage]}
                alt={`${productData.name} - View ${selectedImage + 1}`}
                className={`w-full h-full object-cover transition-transform duration-500 ${
                  imageHover ? 'scale-105' : 'scale-100'
                }`}
              />
            </div>

            {/* Thumbnails */}
            <div className="flex gap-3 justify-center">
              {productData.images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedImage(i)}
                  className={`thumbnail ${selectedImage === i ? 'selected' : ''}`}
                >
                  <img src={img} alt={`Thumbnail ${i + 1}`} />
                </button>
              ))}
            </div>
          </div>

          {/* Product Info */}
          <div className="reveal lg:pl-4" style={{ animationDelay: '0.1s' }}>
            {/* Title Section */}
            <div className="mb-8">
              <div className="flex items-center gap-3 mb-4">
                <span className="badge-stock">In Stock</span>
                <span className="text-sm text-slate-500 dark:text-slate-400">SKU: NKE-AMP-2025</span>
              </div>

              <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-3 text-slate-900 dark:text-white">
                {productData.name}
              </h1>
              <p className="text-lg text-slate-500 dark:text-slate-400">
                {productData.year} Edition • {productData.tagline}
              </p>
            </div>

            {/* Rating */}
            <div className="flex items-center gap-4 mb-8">
              <StarRating rating={Math.floor(productData.rating)} />
              <span className="text-lg font-semibold text-slate-900 dark:text-white">
                {productData.rating}
              </span>
              <span className="text-slate-500 dark:text-slate-400">
                ({productData.reviewCount.toLocaleString()} reviews)
              </span>
            </div>

            {/* Price */}
            <div className="flex items-baseline gap-4 mb-10">
              <span className="price-current">
                ${productData.price.toFixed(2)}
              </span>
              <span className="text-xl text-slate-400 line-through">
                ${productData.originalPrice.toFixed(2)}
              </span>
              <span className="px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 text-sm font-semibold">
                Save ${(productData.originalPrice - productData.price).toFixed(2)}
              </span>
            </div>

            {/* Color Selection */}
            <div className="mb-8">
              <div className="flex items-center justify-between mb-4">
                <span className="font-semibold text-slate-900 dark:text-white">
                  Color
                </span>
                <span className="text-slate-600 dark:text-slate-400 font-medium">
                  {selectedColor.name}
                </span>
              </div>
              <div className="flex gap-4">
                {productData.colors.map((color) => (
                  <button
                    key={color.id}
                    onClick={() => setSelectedColor(color)}
                    className={`color-swatch ${selectedColor.id === color.id ? 'selected' : ''}`}
                    style={{ backgroundColor: color.hex }}
                    title={color.name}
                  >
                    {selectedColor.id === color.id && (
                      <svg className="absolute inset-0 m-auto w-5 h-5 text-white drop-shadow-md" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Size Selection */}
            <div className="mb-8">
              <div className="flex items-center justify-between mb-4">
                <span className="font-semibold text-slate-900 dark:text-white">
                  Size
                </span>
                <a href="#" className="text-violet-600 dark:text-violet-400 font-medium text-sm hover:underline">
                  Size Guide
                </a>
              </div>
              <div className="grid grid-cols-4 gap-3">
                {productData.sizes.map((size) => (
                  <button
                    key={size.id}
                    onClick={() => size.available && setSelectedSize(size)}
                    disabled={!size.available}
                    className={`size-btn ${selectedSize?.id === size.id ? 'selected' : ''}`}
                  >
                    {size.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity */}
            <div className="mb-10">
              <span className="font-semibold text-slate-900 dark:text-white mb-4 block">
                Quantity
              </span>
              <div className="quantity-selector">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="quantity-btn"
                >
                  −
                </button>
                <span className="w-16 text-center text-lg font-semibold text-slate-900 dark:text-white">
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity(Math.min(10, quantity + 1))}
                  className="quantity-btn"
                >
                  +
                </button>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4 mb-10">
              <button
                onClick={handleAddToCart}
                disabled={isAddingToCart}
                className={`btn-premium flex-1 flex items-center justify-center gap-3 relative ${
                  cartSuccess ? 'success' : ''
                }`}
              >
                <Confetti active={showConfetti} />

                {isAddingToCart ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Adding...</span>
                  </>
                ) : cartSuccess ? (
                  <>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                    </svg>
                    <span>Added to Cart!</span>
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                    </svg>
                    <span>Add to Cart</span>
                  </>
                )}
              </button>

              <button
                onClick={() => setIsWishlisted(!isWishlisted)}
                className={`wishlist-btn ${isWishlisted ? 'active' : ''}`}
              >
                <svg
                  className={`w-6 h-6 transition-all duration-300 ${
                    isWishlisted ? 'text-white' : 'text-slate-400'
                  }`}
                  fill={isWishlisted ? 'currentColor' : 'none'}
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                  />
                </svg>
              </button>
            </div>

            {/* Trust Badges */}
            <div className="grid grid-cols-3 gap-4">
              {[
                { icon: '🚚', title: 'Free Shipping', desc: 'On orders over $100' },
                { icon: '↩️', title: 'Easy Returns', desc: '30-day return policy' },
                { icon: '🔒', title: 'Secure Payment', desc: '256-bit encryption' },
              ].map((badge) => (
                <div key={badge.title} className="trust-badge">
                  <span className="text-2xl mb-2 block">{badge.icon}</span>
                  <p className="font-semibold text-sm text-slate-900 dark:text-white">{badge.title}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{badge.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Tabs Section */}
        <div className="reveal mb-20">
          <div className="tabs-container mb-8">
            {['description', 'features', 'reviews'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`tab-btn ${activeTab === tab ? 'active' : ''}`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 border border-slate-100 dark:border-slate-700">
            {activeTab === 'description' && (
              <div>
                <h3 className="text-2xl font-bold mb-4 text-slate-900 dark:text-white">
                  Engineered for the Future
                </h3>
                <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
                  The Nike Air Max Pro 2025 represents the pinnacle of sneaker innovation.
                  Featuring our most advanced Air Max unit yet, combined with sustainable
                  Flyknit construction and React foam technology, these shoes deliver
                  unparalleled comfort, style, and performance.
                </p>
                <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                  Every detail has been meticulously crafted to provide the ultimate wearing
                  experience. From the breathable upper that adapts to your foot's movement,
                  to the responsive cushioning that absorbs impact with every step – the
                  Air Max Pro 2025 is built for those who demand excellence.
                </p>
              </div>
            )}

            {activeTab === 'features' && (
              <div className="grid md:grid-cols-2 gap-6">
                {productData.features.map((feature) => (
                  <div
                    key={feature.title}
                    className="flex gap-4 p-5 rounded-xl bg-slate-50 dark:bg-slate-700/50 border border-slate-100 dark:border-slate-600"
                  >
                    <span className="text-3xl">{feature.icon}</span>
                    <div>
                      <h4 className="font-bold text-lg mb-1 text-slate-900 dark:text-white">{feature.title}</h4>
                      <p className="text-slate-600 dark:text-slate-400 text-sm">{feature.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'reviews' && (
              <div>
                {/* Reviews Summary */}
                <div className="flex flex-col md:flex-row gap-8 mb-8 pb-8 border-b border-slate-200 dark:border-slate-700">
                  <div className="text-center md:text-left">
                    <div className="text-5xl font-bold text-slate-900 dark:text-white mb-2">
                      {productData.rating}
                    </div>
                    <StarRating rating={Math.floor(productData.rating)} size={20} />
                    <p className="text-slate-500 dark:text-slate-400 mt-2 text-sm">
                      Based on {productData.reviewCount.toLocaleString()} reviews
                    </p>
                  </div>
                  <div className="flex-1 space-y-3">
                    {[5, 4, 3, 2, 1].map((stars) => {
                      const percent = stars === 5 ? 75 : stars === 4 ? 18 : stars === 3 ? 5 : 2
                      return (
                        <div key={stars} className="flex items-center gap-3">
                          <span className="text-sm font-medium w-8 text-slate-600 dark:text-slate-400">{stars}★</span>
                          <div className="flex-1 h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-violet-600 rounded-full transition-all duration-700"
                              style={{ width: `${percent}%` }}
                            />
                          </div>
                          <span className="text-sm text-slate-500 dark:text-slate-400 w-12">{percent}%</span>
                        </div>
                      )
                    })}
                  </div>
                </div>

                {/* Reviews Grid */}
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {reviewsData.map((review) => (
                    <div key={review.id} className="review-card">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="avatar-ring">
                          <img src={review.avatar} alt={review.name} />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-slate-900 dark:text-white">{review.name}</span>
                            {review.verified && (
                              <span className="px-2 py-0.5 text-xs font-medium bg-violet-100 dark:bg-violet-900/30 text-violet-600 dark:text-violet-400 rounded-full">
                                Verified
                              </span>
                            )}
                          </div>
                          <span className="text-sm text-slate-500 dark:text-slate-400">{review.date}</span>
                        </div>
                      </div>
                      <StarRating rating={review.rating} size={14} />
                      <p className="mt-3 text-slate-600 dark:text-slate-300 text-sm leading-relaxed">{review.comment}</p>
                      <div className="mt-4 flex items-center gap-2">
                        <button className="text-sm text-slate-500 dark:text-slate-400 hover:text-violet-600 dark:hover:text-violet-400 transition-colors flex items-center gap-1">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5" />
                          </svg>
                          Helpful ({review.helpful})
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Load More */}
                <div className="text-center mt-8">
                  <button className="px-8 py-3 rounded-xl border-2 border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 font-semibold hover:border-violet-500 hover:text-violet-600 dark:hover:border-violet-500 dark:hover:text-violet-400 transition-all">
                    Load More Reviews
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Features Highlight */}
        <div className="reveal mb-20">
          <h2 className="text-3xl font-bold text-center mb-12 text-slate-900 dark:text-white">
            Why Choose <span className="gradient-text-purple">Air Max Pro 2025</span>
          </h2>
          <div className="grid md:grid-cols-4 gap-6">
            {productData.features.map((feature) => (
              <div key={feature.title} className="feature-card text-center">
                <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-violet-50 dark:bg-violet-900/20 flex items-center justify-center">
                  <span className="text-2xl">{feature.icon}</span>
                </div>
                <h3 className="font-bold text-lg mb-2 text-slate-900 dark:text-white">{feature.title}</h3>
                <p className="text-slate-600 dark:text-slate-400 text-sm">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Newsletter CTA */}
        <div className="reveal mb-20">
          <div className="newsletter-cta p-12 text-center relative">
            <div className="relative z-10">
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                Get 15% Off Your First Order
              </h2>
              <p className="text-white/80 mb-8 max-w-xl mx-auto">
                Subscribe to our newsletter and be the first to know about new releases,
                exclusive offers, and styling tips.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
                <input
                  type="email"
                  placeholder="Enter your email"
                  className="flex-1 px-5 py-4 rounded-xl bg-white/20 backdrop-blur-xl border border-white/30 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/50"
                />
                <button className="px-8 py-4 rounded-xl bg-white text-violet-600 font-semibold hover:bg-white/90 transition-colors shadow-lg">
                  Subscribe
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-slate-900 dark:bg-white flex items-center justify-center">
                  <span className="text-white dark:text-slate-900 font-bold text-lg">N</span>
                </div>
                <span className="font-bold text-xl text-slate-900 dark:text-white">NIKE</span>
              </div>
              <p className="text-slate-600 dark:text-slate-400 text-sm">
                Engineered for excellence. Designed for tomorrow.
              </p>
            </div>
            {[
              { title: 'Shop', links: ['New Releases', 'Men', 'Women', 'Kids', 'Sale'] },
              { title: 'Help', links: ['Order Status', 'Shipping', 'Returns', 'Contact Us'] },
              { title: 'About', links: ['Company', 'Sustainability', 'Careers', 'News'] },
            ].map((section) => (
              <div key={section.title}>
                <h4 className="font-bold text-slate-900 dark:text-white mb-4">{section.title}</h4>
                <ul className="space-y-2">
                  {section.links.map((link) => (
                    <li key={link}>
                      <a href="#" className="text-slate-600 dark:text-slate-400 hover:text-violet-600 dark:hover:text-violet-400 transition-colors text-sm">
                        {link}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="border-t border-slate-200 dark:border-slate-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-slate-500 dark:text-slate-400 text-sm">
              © 2025 Nike. All rights reserved.
            </p>
            <div className="flex gap-4">
              {['Twitter', 'Instagram', 'Facebook', 'YouTube'].map((social) => (
                <a
                  key={social}
                  href="#"
                  className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-violet-100 dark:hover:bg-violet-900/30 hover:text-violet-600 dark:hover:text-violet-400 transition-all"
                >
                  <span className="sr-only">{social}</span>
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2C6.477 2 2 6.477 2 12c0 5.523 4.477 10 10 10s10-4.477 10-10c0-5.523-4.477-10-10-10z" />
                  </svg>
                </a>
              ))}
            </div>
          </div>
        </div>
      </footer>

      {/* Mobile Sticky Action Bar */}
      <div className="fixed bottom-0 left-0 right-0 lg:hidden glass-card border-t border-slate-200 dark:border-slate-700 p-4 z-30">
        <div className="flex items-center gap-4">
          <div>
            <p className="text-sm text-slate-500 dark:text-slate-400">Total</p>
            <p className="text-xl font-bold text-slate-900 dark:text-white">
              ${(productData.price * quantity).toFixed(2)}
            </p>
          </div>
          <button
            onClick={handleAddToCart}
            disabled={isAddingToCart}
            className="btn-premium flex-1 py-4"
          >
            {isAddingToCart ? 'Adding...' : cartSuccess ? 'Added!' : 'Add to Cart'}
          </button>
        </div>
      </div>

      {/* Cart Sidebar */}
      <CartSidebar />

      {/* Toast Notification */}
      <Toast />
    </div>
  )
}

// ============================================
// MAIN APP COMPONENT
// ============================================
export default function App() {
  return (
    <CartProvider>
      <ProductPage />
    </CartProvider>
  )
}

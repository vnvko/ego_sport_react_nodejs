import { useState, useEffect } from 'react'

const WISHLIST_KEY = 'wishlist_items'

export const useWishlist = () => {
  const [wishlist, setWishlist] = useState([])

  useEffect(() => {
    loadWishlist()
  }, [])

  const loadWishlist = () => {
    try {
      const stored = localStorage.getItem(WISHLIST_KEY)
      if (stored) {
        setWishlist(JSON.parse(stored))
      }
    } catch (error) {
      console.error('Error loading wishlist:', error)
    }
  }

  const saveWishlist = (items) => {
    try {
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(items))
      setWishlist(items)
    } catch (error) {
      console.error('Error saving wishlist:', error)
    }
  }

  const addToWishlist = (product) => {
    const currentWishlist = [...wishlist]
    const exists = currentWishlist.find(item => item.id === product.id)
    
    if (!exists) {
      currentWishlist.push({
        id: product.id,
        name: product.name,
        price: product.price,
        images: product.images,
        brand: product.brand,
      })
      saveWishlist(currentWishlist)
      return true
    }
    return false
  }

  const removeFromWishlist = (productId) => {
    const currentWishlist = wishlist.filter(item => item.id !== productId)
    saveWishlist(currentWishlist)
  }

  const isInWishlist = (productId) => {
    return wishlist.some(item => item.id === productId)
  }

  const toggleWishlist = (product) => {
    if (isInWishlist(product.id)) {
      removeFromWishlist(product.id)
      return false
    } else {
      addToWishlist(product)
      return true
    }
  }

  const clearWishlist = () => {
    saveWishlist([])
  }

  return {
    wishlist,
    addToWishlist,
    removeFromWishlist,
    isInWishlist,
    toggleWishlist,
    clearWishlist,
    count: wishlist.length,
  }
}

